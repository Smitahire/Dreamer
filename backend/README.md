# Content Workflow Backend (Node.js / Express, MVC)

This is a Node.js + Express conversion of the original 
an **MVC (Model-View-Controller)** layout, 
so it follows the common Node convention of `models / controllers / routes`.

Uses native **ES Modules** (`import`/`export`) throughout — `package.json` has `"type": "module"`.

## Project structure

```
backend-node/
├── server.js                  # App entry point 
├── config/
│   └── db.js                  # Mongoose/MongoDB connection setup
├── models/                    # Mongoose schemas 
│   ├── User.js
│   ├── Post.js
│   ├── PostVersion.js
│   ├── Comment.js
│   └── SentimentLog.js
├── controllers/                # Route handler logic 
│   ├── authController.js
│   ├── postController.js
│   ├── commentController.js
│   └── analyticsController.js
├── routes/                     # Express routers 
│   ├── authRoutes.js
│   ├── postRoutes.js
│   ├── commentRoutes.js
│   └── analyticsRoutes.js
├── middleware/
│   └── auth.js                 # JWT auth middleware 
├── utils/
│   └── authUtils.js            # Password hashing + JWT helpers
├── package.json
└── .env.example
```

## Setup

```bash
cd backend-node
npm install
cp .env.example .env
# fill in MONGO_URL, DB_NAME, JWT_SECRET, GEMINI_API_KEY, etc.
npm start        # or: npm run dev (nodemon, auto-restart)
```

The server listens on `PORT` (default `8000`) and exposes the same `/api/...` routes 

## Route mapping (FastAPI → Express)

| Method | Path                              | Controller function          |
|--------|------------------------------------|-------------------------------|
| POST   | /api/auth/register                 | authController.register       |
| POST   | /api/auth/login                    | authController.login          |
| GET    | /api/users/me                      | authController.getMe          |
| POST   | /api/posts                         | postController.createPost     |
| GET    | /api/posts                         | postController.getPosts       |
| GET    | /api/posts/:postId                 | postController.getPost        |
| PATCH  | /api/posts/:postId                 | postController.updatePost     |
| PATCH  | /api/posts/:postId/status          | postController.updatePostStatus |
| GET    | /api/posts/:postId/versions        | postController.getPostVersions |
| POST   | /api/posts/:postId/comments        | commentController.createComment |
| GET    | /api/posts/:postId/comments        | commentController.getComments |
| PATCH  | /api/comments/:commentId/resolve   | commentController.resolveComment |
| GET    | /api/analytics/dashboard           | analyticsController.getDashboardAnalytics |
| GET    | /api/analytics/heatmap             | analyticsController.getHeatmapData |
| POST   | /api/analytics/sentiment           | analyticsController.analyzeSentiment |
| GET    | /api/metrics/votes                 | analyticsController.getVoteMetrics |

