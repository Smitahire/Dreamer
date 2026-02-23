from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
from contextlib import asynccontextmanager
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import google.genai as genai

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Config
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

# Gemini API Key
GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY', '')

security = HTTPBearer()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: nothing special needed
    yield
    # Shutdown: close database connection
    client.close()

app = FastAPI(lifespan=lifespan)
api_router = APIRouter(prefix="/api")

# ============= Models =============

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: str = "Creator"  # Creator, Editor, Marketer

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: str
    role: str
    created_at: str

class TokenResponse(BaseModel):
    token: str
    user: User

class PostCreate(BaseModel):
    title: str
    content: str
    platform: str = "Multi-Platform"
    campaign_id: Optional[str] = None

class PostUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    platform: Optional[str] = None

class Post(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    content: str
    platform: str
    campaign_id: Optional[str]
    status: str  # Draft, Under Review, Approved, Ready for Scheduling, Published
    created_by: str
    created_at: str
    updated_at: str
    version: int

class CommentCreate(BaseModel):
    highlighted_text: str
    comment_body: str
    line_start: Optional[int] = None
    line_end: Optional[int] = None

class Comment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    post_id: str
    user_id: str
    user_name: str
    highlighted_text: str
    comment_body: str
    line_start: Optional[int]
    line_end: Optional[int]
    created_at: str
    resolved: bool = False

class StatusUpdate(BaseModel):
    status: str

class SentimentAnalysisRequest(BaseModel):
    text: str

class SentimentAnalysisResponse(BaseModel):
    sentiment_score: float
    emotion_label: str
    tone: str
    suggestions: List[str]
    risk_level: str

# ============= Auth Utilities =============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str) -> str:
    expiration = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    payload = {
        "user_id": user_id,
        "exp": expiration
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> Dict:
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("user_id")
        
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")

# ============= Auth Routes =============

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    hashed_pw = hash_password(user_data.password)
    
    user_doc = {
        "id": user_id,
        "email": user_data.email,
        "password": hashed_pw,
        "name": user_data.name,
        "role": user_data.role,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    
    token = create_token(user_id)
    user_response = User(
        id=user_id,
        email=user_data.email,
        name=user_data.name,
        role=user_data.role,
        created_at=user_doc["created_at"]
    )
    
    return TokenResponse(token=token, user=user_response)

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"])
    user_response = User(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        role=user["role"],
        created_at=user["created_at"]
    )
    
    return TokenResponse(token=token, user=user_response)

@api_router.get("/users/me", response_model=User)
async def get_me(current_user: Dict = Depends(get_current_user)):
    return User(**current_user)

# ============= Posts Routes =============

@api_router.post("/posts", response_model=Post)
async def create_post(post_data: PostCreate, current_user: Dict = Depends(get_current_user)):
    post_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    post_doc = {
        "id": post_id,
        "title": post_data.title,
        "content": post_data.content,
        "platform": post_data.platform,
        "campaign_id": post_data.campaign_id,
        "status": "Draft",
        "created_by": current_user["id"],
        "created_at": now,
        "updated_at": now,
        "version": 1
    }
    
    await db.posts.insert_one(post_doc)
    
    # Save version
    version_doc = {
        "id": str(uuid.uuid4()),
        "post_id": post_id,
        "version": 1,
        "content": post_data.content,
        "title": post_data.title,
        "created_at": now,
        "created_by": current_user["id"]
    }
    await db.post_versions.insert_one(version_doc)
    
    return Post(**{k: v for k, v in post_doc.items() if k != '_id'})

@api_router.get("/posts", response_model=List[Post])
async def get_posts(status: Optional[str] = None, current_user: Dict = Depends(get_current_user)):
    query = {}
    if status:
        query["status"] = status
    
    posts = await db.posts.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    return [Post(**post) for post in posts]

@api_router.get("/posts/{post_id}", response_model=Post)
async def get_post(post_id: str, current_user: Dict = Depends(get_current_user)):
    post = await db.posts.find_one({"id": post_id}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return Post(**post)

@api_router.patch("/posts/{post_id}", response_model=Post)
async def update_post(post_id: str, update_data: PostUpdate, current_user: Dict = Depends(get_current_user)):
    post = await db.posts.find_one({"id": post_id}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    
    if update_dict:
        update_dict["updated_at"] = datetime.now(timezone.utc).isoformat()
        update_dict["version"] = post["version"] + 1
        
        await db.posts.update_one({"id": post_id}, {"$set": update_dict})
        
        # Save new version if content changed
        if "content" in update_dict or "title" in update_dict:
            version_doc = {
                "id": str(uuid.uuid4()),
                "post_id": post_id,
                "version": update_dict["version"],
                "content": update_dict.get("content", post["content"]),
                "title": update_dict.get("title", post["title"]),
                "created_at": update_dict["updated_at"],
                "created_by": current_user["id"]
            }
            await db.post_versions.insert_one(version_doc)
        
        post.update(update_dict)
    
    return Post(**post)

@api_router.patch("/posts/{post_id}/status", response_model=Post)
async def update_post_status(post_id: str, status_update: StatusUpdate, current_user: Dict = Depends(get_current_user)):
    post = await db.posts.find_one({"id": post_id}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    valid_statuses = ["Draft", "Under Review", "Approved", "Ready for Scheduling", "Published"]
    if status_update.status not in valid_statuses:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    update_dict = {
        "status": status_update.status,
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.posts.update_one({"id": post_id}, {"$set": update_dict})
    post.update(update_dict)
    
    return Post(**post)

@api_router.get("/posts/{post_id}/versions")
async def get_post_versions(post_id: str, current_user: Dict = Depends(get_current_user)):
    versions = await db.post_versions.find({"post_id": post_id}, {"_id": 0}).sort("version", -1).to_list(100)
    return versions

# ============= Comments Routes =============

@api_router.post("/posts/{post_id}/comments", response_model=Comment)
async def create_comment(post_id: str, comment_data: CommentCreate, current_user: Dict = Depends(get_current_user)):
    post = await db.posts.find_one({"id": post_id}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    comment_id = str(uuid.uuid4())
    comment_doc = {
        "id": comment_id,
        "post_id": post_id,
        "user_id": current_user["id"],
        "user_name": current_user["name"],
        "highlighted_text": comment_data.highlighted_text,
        "comment_body": comment_data.comment_body,
        "line_start": comment_data.line_start,
        "line_end": comment_data.line_end,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "resolved": False
    }
    
    await db.comments.insert_one(comment_doc)
    return Comment(**{k: v for k, v in comment_doc.items() if k != '_id'})

@api_router.get("/posts/{post_id}/comments", response_model=List[Comment])
async def get_comments(post_id: str, current_user: Dict = Depends(get_current_user)):
    comments = await db.comments.find({"post_id": post_id}, {"_id": 0}).sort("created_at", 1).to_list(100)
    return [Comment(**comment) for comment in comments]

@api_router.patch("/comments/{comment_id}/resolve")
async def resolve_comment(comment_id: str, current_user: Dict = Depends(get_current_user)):
    result = await db.comments.update_one({"id": comment_id}, {"$set": {"resolved": True}})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Comment not found")
    return {"success": True}

# ============= Analytics Routes =============

@api_router.get("/analytics/dashboard")
async def get_dashboard_analytics(current_user: Dict = Depends(get_current_user)):
    # Get counts by status
    total_posts = await db.posts.count_documents({})
    drafts = await db.posts.count_documents({"status": "Draft"})
    under_review = await db.posts.count_documents({"status": "Under Review"})
    approved = await db.posts.count_documents({"status": "Approved"})
    published = await db.posts.count_documents({"status": "Published"})
    
    # Recent activity (last 30 days)
    thirty_days_ago = (datetime.now(timezone.utc) - timedelta(days=30)).isoformat()
    recent_posts = await db.posts.find(
        {"created_at": {"$gte": thirty_days_ago}},
        {"_id": 0, "created_at": 1, "status": 1}
    ).to_list(1000)
    
    # Mock engagement metrics
    engagement_data = {
        "total_votes": 15234,
        "participation_rate": 42.5,
        "avg_sentiment": 0.72,
        "demographic_breakdown": [
            {"location": "Pune", "percentage": 40, "votes": 6094},
            {"location": "Bangalore", "percentage": 30, "votes": 4570},
            {"location": "Mumbai", "percentage": 20, "votes": 3047},
            {"location": "Delhi", "percentage": 10, "votes": 1523}
        ]
    }
    
    return {
        "total_posts": total_posts,
        "drafts": drafts,
        "under_review": under_review,
        "approved": approved,
        "published": published,
        "recent_activity": recent_posts,
        "engagement": engagement_data
    }

@api_router.get("/analytics/heatmap")
async def get_heatmap_data(current_user: Dict = Depends(get_current_user)):
    # Get posts from last 90 days
    ninety_days_ago = (datetime.now(timezone.utc) - timedelta(days=90)).isoformat()
    posts = await db.posts.find(
        {"created_at": {"$gte": ninety_days_ago}},
        {"_id": 0, "created_at": 1}
    ).to_list(1000)
    
    # Group by date
    date_counts = {}
    for post in posts:
        date = post["created_at"][:10]  # Get YYYY-MM-DD
        date_counts[date] = date_counts.get(date, 0) + 1
    
    return {"heatmap": date_counts}

@api_router.post("/analytics/sentiment", response_model=SentimentAnalysisResponse)
async def analyze_sentiment(request: SentimentAnalysisRequest, current_user: Dict = Depends(get_current_user)):
    if not GEMINI_API_KEY:
        raise HTTPException(status_code=500, detail="Gemini API key not configured")
    
    try:
        # Configure and use Gemini API
        genai.configure(api_key=GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-pro')
        
        prompt = f"""You are a sentiment analysis expert. Analyze the given text and provide: 1) sentiment score (-1.0 to 1.0), 2) emotion label (Joy/Anger/Sadness/Fear/Trust/Neutral), 3) tone (Urgent/Professional/Casual/Friendly), 4) suggestions for improvement, 5) risk level (Low/Medium/High). Respond in JSON format.

Analyze this post content:

{request.text}

Provide analysis in this exact JSON format: {{"sentiment_score": 0.5, "emotion_label": "Joy", "tone": "Professional", "suggestions": ["tip1", "tip2"], "risk_level": "Low"}}"""
        
        response = model.generate_content(prompt)
        response_text = response.text
        
        # Parse response
        import json
        # Extract JSON from response
        response_text = response_text.strip()
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0].strip()
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0].strip()
        
        result = json.loads(response_text)
        
        # Save to database
        sentiment_doc = {
            "id": str(uuid.uuid4()),
            "text_sample": request.text[:200],
            "sentiment_score": result["sentiment_score"],
            "emotion_label": result["emotion_label"],
            "tone": result["tone"],
            "risk_level": result["risk_level"],
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.sentiment_logs.insert_one(sentiment_doc)
        
        return SentimentAnalysisResponse(**result)
        
    except Exception as e:
        logging.error(f"Sentiment analysis error: {str(e)}")
        # Return default analysis on error
        return SentimentAnalysisResponse(
            sentiment_score=0.0,
            emotion_label="Neutral",
            tone="Professional",
            suggestions=["Could not analyze sentiment at this time"],
            risk_level="Low"
        )

@api_router.get("/metrics/votes")
async def get_vote_metrics(current_user: Dict = Depends(get_current_user)):
    # Mock campaign vote data
    campaigns = [
        {
            "id": "camp-1",
            "name": "New Logo Vote",
            "total_votes": 5234,
            "options": [
                {"name": "Option A", "votes": 2345, "percentage": 44.8},
                {"name": "Option B", "votes": 1867, "percentage": 35.7},
                {"name": "Option C", "votes": 1022, "percentage": 19.5}
            ],
            "trend_data": [
                {"date": "2025-01-01", "votes": 234},
                {"date": "2025-01-02", "votes": 456},
                {"date": "2025-01-03", "votes": 789},
                {"date": "2025-01-04", "votes": 1234},
                {"date": "2025-01-05", "votes": 1567},
                {"date": "2025-01-06", "votes": 1890},
                {"date": "2025-01-07", "votes": 2123}
            ]
        },
        {
            "id": "camp-2",
            "name": "Product Flavor Choice",
            "total_votes": 3890,
            "options": [
                {"name": "Chocolate", "votes": 1556, "percentage": 40.0},
                {"name": "Vanilla", "votes": 1167, "percentage": 30.0},
                {"name": "Strawberry", "votes": 1167, "percentage": 30.0}
            ],
            "trend_data": [
                {"date": "2025-01-01", "votes": 189},
                {"date": "2025-01-02", "votes": 378},
                {"date": "2025-01-03", "votes": 645},
                {"date": "2025-01-04", "votes": 934},
                {"date": "2025-01-05", "votes": 1245},
                {"date": "2025-01-06", "votes": 1578},
                {"date": "2025-01-07", "votes": 1890}
            ]
        }
    ]
    
    return {"campaigns": campaigns}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Database shutdown is now handled in the lifespan context manager above