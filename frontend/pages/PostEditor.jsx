import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '../src/components/ui/card'
import { Button } from '../src/components/ui/button'
import { Input } from '../src/components/ui/input'
import { Label } from '../src/components/ui/label'
import { Textarea } from '../src/components/ui/textarea'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '../src/components/ui/select'
import { ArrowLeft, Save, Sparkles } from 'lucide-react'
import api from '../src/utils/api'
import { toast } from 'sonner'

const PostEditor = () => {
	const navigate = useNavigate()
	const { postId } = useParams()
	const [loading, setLoading] = useState(false)
	const [analyzing, setAnalyzing] = useState(false)
	const [formData, setFormData] = useState({
		title: '',
		content: '',
		platform: 'Multi-Platform',
	})
	const [sentiment, setSentiment] = useState(null)

	useEffect(() => {
		if (postId) {
			loadPost()
		}
	}, [postId])

	const loadPost = async () => {
		try {
			const response = await api.get(`/posts/${postId}`)
			setFormData({
				title: response.data.title,
				content: response.data.content,
				platform: response.data.platform,
			})
		} catch (error) {
			toast.error('Failed to load post')
		}
	}

	const handleAnalyzeSentiment = async () => {
		if (!formData.content) {
			toast.error('Please add content before analyzing')
			return
		}

		setAnalyzing(true)
		try {
			const response = await api.post('/analytics/sentiment', {
				text: formData.content,
			})
			setSentiment(response.data)
			toast.success('Sentiment analyzed successfully!')
		} catch (error) {
			toast.error(
				error.response?.data?.detail || 'Failed to analyze sentiment'
			)
		} finally {
			setAnalyzing(false)
		}
	}

	const handleSubmit = async (e) => {
		e.preventDefault()
		setLoading(true)

		try {
			if (postId) {
				await api.patch(`/posts/${postId}`, formData)
				toast.success('Post updated successfully!')
			} else {
				await api.post('/posts', formData)
				toast.success('Post created successfully!')
			}
			navigate('/posts')
		} catch (error) {
			toast.error('Failed to save post')
		} finally {
			setLoading(false)
		}
	}

	const getRiskColor = (risk) => {
		const colors = {
			Low: 'text-green-600 bg-green-50',
			Medium: 'text-amber-600 bg-amber-50',
			High: 'text-red-600 bg-red-50',
		}
		return colors[risk] || 'text-gray-600 bg-gray-50'
	}

	return (
		<div className="space-y-6" data-testid="post-editor">
			<div className="flex items-center space-x-4">
				<Button
					variant="outline"
					onClick={() => navigate('/posts')}
					data-testid="back-button"
				>
					<ArrowLeft className="w-4 h-4 mr-2" />
					Back
				</Button>
				<h1 className="text-4xl font-bold text-gray-900">
					{postId ? 'Edit Post' : 'Create New Post'}
				</h1>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				<div className="lg:col-span-2">
					<Card>
						<CardHeader>
							<CardTitle>Post Details</CardTitle>
						</CardHeader>
						<CardContent>
							<form onSubmit={handleSubmit} className="space-y-4">
								<div className="space-y-2">
									<Label htmlFor="title">Title</Label>
									<Input
										id="title"
										value={formData.title}
										onChange={(e) =>
											setFormData({
												...formData,
												title: e.target.value,
											})
										}
										placeholder="Enter post title"
										required
										data-testid="post-title-input"
									/>
								</div>
								<div className="space-y-2">
									<Label htmlFor="platform">Platform</Label>
									<Select
										value={formData.platform}
										onValueChange={(value) =>
											setFormData({
												...formData,
												platform: value,
											})
										}
									>
										<SelectTrigger data-testid="platform-select">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="Multi-Platform">
												Multi-Platform
											</SelectItem>
											<SelectItem value="Twitter">
												Twitter
											</SelectItem>
											<SelectItem value="LinkedIn">
												LinkedIn
											</SelectItem>
											<SelectItem value="Facebook">
												Facebook
											</SelectItem>
											<SelectItem value="Instagram">
												Instagram
											</SelectItem>
										</SelectContent>
									</Select>
								</div>
								<div className="space-y-2">
									<Label htmlFor="content">Content</Label>
									<Textarea
										id="content"
										value={formData.content}
										onChange={(e) =>
											setFormData({
												...formData,
												content: e.target.value,
											})
										}
										placeholder="Write your post content here..."
										rows={12}
										required
										data-testid="post-content-textarea"
									/>
								</div>
								<div className="flex space-x-3">
									<Button
										type="submit"
										disabled={loading}
										className="btn-hover-lift"
										data-testid="save-post-button"
									>
										<Save className="w-4 h-4 mr-2" />
										{loading ? 'Saving...' : 'Save Post'}
									</Button>
									<Button
										type="button"
										variant="outline"
										onClick={handleAnalyzeSentiment}
										disabled={analyzing}
										className="btn-hover-lift"
										data-testid="analyze-sentiment-button"
									>
										<Sparkles className="w-4 h-4 mr-2" />
										{analyzing
											? 'Analyzing...'
											: 'Analyze Sentiment'}
									</Button>
								</div>
							</form>
						</CardContent>
					</Card>
				</div>

				<div className="lg:col-span-1">
					<Card data-testid="sentiment-analysis-card">
						<CardHeader>
							<CardTitle>AI Sentiment Analysis</CardTitle>
						</CardHeader>
						<CardContent>
							{sentiment ? (
								<div className="space-y-4">
									<div>
										<div className="flex justify-between items-center mb-2">
											<span className="text-sm font-medium text-gray-600">
												Sentiment Score
											</span>
											<span
												className="text-lg font-bold text-gray-900"
												data-testid="sentiment-score"
											>
												{sentiment.sentiment_score.toFixed(
													2
												)}
											</span>
										</div>
										<div className="w-full bg-gray-200 rounded-full h-2">
											<div
												className="bg-blue-600 h-2 rounded-full"
												style={{
													width: `${
														((sentiment.sentiment_score +
															1) /
															2) *
														100
													}%`,
												}}
											></div>
										</div>
										<div className="flex justify-between text-xs text-gray-500 mt-1">
											<span>Negative</span>
											<span>Positive</span>
										</div>
									</div>

									<div className="space-y-2">
										<div className="flex justify-between">
											<span className="text-sm font-medium text-gray-600">
												Emotion
											</span>
											<span
												className="text-sm font-semibold text-gray-900"
												data-testid="sentiment-emotion"
											>
												{sentiment.emotion_label}
											</span>
										</div>
										<div className="flex justify-between">
											<span className="text-sm font-medium text-gray-600">
												Tone
											</span>
											<span
												className="text-sm font-semibold text-gray-900"
												data-testid="sentiment-tone"
											>
												{sentiment.tone}
											</span>
										</div>
										<div className="flex justify-between">
											<span className="text-sm font-medium text-gray-600">
												Risk Level
											</span>
											<span
												className={`text-sm font-semibold px-2 py-1 rounded ${getRiskColor(
													sentiment.risk_level
												)}`}
												data-testid="sentiment-risk"
											>
												{sentiment.risk_level}
											</span>
										</div>
									</div>

									{sentiment.suggestions &&
										sentiment.suggestions.length > 0 && (
											<div>
												<h4 className="text-sm font-medium text-gray-900 mb-2">
													Suggestions
												</h4>
												<ul
													className="space-y-1"
													data-testid="sentiment-suggestions"
												>
													{sentiment.suggestions.map(
														(suggestion, index) => (
															<li
																key={index}
																className="text-sm text-gray-600 flex items-start"
															>
																<span className="mr-2">
																	•
																</span>
																<span>
																	{suggestion}
																</span>
															</li>
														)
													)}
												</ul>
											</div>
										)}
								</div>
							) : (
								<div className="text-center py-8">
									<Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-3" />
									<p className="text-sm text-gray-500">
										Click "Analyze Sentiment" to get
										AI-powered insights
									</p>
								</div>
							)}
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	)
}

export default PostEditor
