import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '../src/components/ui/card'
import { Button } from '../src/components/ui/button'
import { Textarea } from '../src/components/ui/textarea'
import { Badge } from '../src/components/ui/badge'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '../src/components/ui/select'
import { ArrowLeft, MessageSquare, CheckCircle, GitCompare } from 'lucide-react'
import api from '../src/utils/api'
import { toast } from 'sonner'
import { format } from 'date-fns'

const ReviewMode = () => {
	const navigate = useNavigate()
	const { postId } = useParams()
	const [post, setPost] = useState(null)
	const [comments, setComments] = useState([])
	const [versions, setVersions] = useState([])
	const [selectedText, setSelectedText] = useState('')
	const [commentText, setCommentText] = useState('')
	const [showVersions, setShowVersions] = useState(false)
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		if (postId) {
			loadPostData()
		}
	}, [postId])

	const loadPostData = async () => {
		try {
			const [postRes, commentsRes, versionsRes] = await Promise.all([
				api.get(`/posts/${postId}`),
				api.get(`/posts/${postId}/comments`),
				api.get(`/posts/${postId}/versions`),
			])
			setPost(postRes.data)
			setComments(commentsRes.data)
			setVersions(versionsRes.data)
		} catch (error) {
			toast.error('Failed to load post data')
		} finally {
			setLoading(false)
		}
	}

	const handleTextSelection = () => {
		const selection = window.getSelection()
		const text = selection.toString()
		if (text) {
			setSelectedText(text)
		}
	}

	const handleAddComment = async () => {
		if (!selectedText || !commentText) {
			toast.error('Please select text and add a comment')
			return
		}

		try {
			await api.post(`/posts/${postId}/comments`, {
				highlighted_text: selectedText,
				comment_body: commentText,
			})
			toast.success('Comment added successfully!')
			setSelectedText('')
			setCommentText('')
			loadPostData()
		} catch (error) {
			toast.error('Failed to add comment')
		}
	}

	const handleStatusChange = async (newStatus) => {
		try {
			await api.patch(`/posts/${postId}/status`, { status: newStatus })
			toast.success(`Post status updated to ${newStatus}`)
			setPost({ ...post, status: newStatus })
		} catch (error) {
			toast.error('Failed to update status')
		}
	}

	const handleResolveComment = async (commentId) => {
		try {
			await api.patch(`/comments/${commentId}/resolve`)
			toast.success('Comment resolved')
			loadPostData()
		} catch (error) {
			toast.error('Failed to resolve comment')
		}
	}

	const getDiff = () => {
		if (versions.length < 2) return null
		const current = versions[0]
		const previous = versions[1]

		const currentWords = current.content.split(' ')
		const previousWords = previous.content.split(' ')

		const added = currentWords.filter(
			(word) => !previousWords.includes(word)
		)
		const removed = previousWords.filter(
			(word) => !currentWords.includes(word)
		)

		return {
			added,
			removed,
			current: current.content,
			previous: previous.content,
		}
	}

	if (loading) {
		return (
			<div className="flex justify-center items-center min-h-96">
				Loading...
			</div>
		)
	}

	const diff = getDiff()

	return (
		<div className="space-y-6" data-testid="review-mode">
			<div className="flex justify-between items-center">
				<div className="flex items-center space-x-4">
					<Button
						variant="outline"
						onClick={() => navigate('/posts')}
						data-testid="back-to-posts"
					>
						<ArrowLeft className="w-4 h-4 mr-2" />
						Back
					</Button>
					<div>
						<h1
							className="text-4xl font-bold text-gray-900"
							data-testid="post-title"
						>
							{post?.title}
						</h1>
						<div className="flex items-center space-x-3 mt-2">
							<Badge
								className={
									post?.status === 'Draft'
										? 'status-draft'
										: post?.status === 'Under Review'
										? 'status-review'
										: 'status-approved'
								}
								data-testid="post-status-badge"
							>
								{post?.status}
							</Badge>
							<span className="text-sm text-gray-600">
								Version {post?.version}
							</span>
						</div>
					</div>
				</div>
				<div className="flex items-center space-x-3">
					<Button
						variant="outline"
						onClick={() => setShowVersions(!showVersions)}
						data-testid="toggle-versions-button"
						className="btn-hover-lift"
					>
						<GitCompare className="w-4 h-4 mr-2" />
						{showVersions ? 'Hide' : 'Show'} Version Diff
					</Button>
					<Select
						onValueChange={handleStatusChange}
						value={post?.status}
					>
						<SelectTrigger
							className="w-48"
							data-testid="status-change-select"
						>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="Draft">Draft</SelectItem>
							<SelectItem value="Under Review">
								Under Review
							</SelectItem>
							<SelectItem value="Approved">Approved</SelectItem>
							<SelectItem value="Ready for Scheduling">
								Ready for Scheduling
							</SelectItem>
							<SelectItem value="Published">Published</SelectItem>
						</SelectContent>
					</Select>
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				<div className="lg:col-span-2 space-y-6">
					<Card data-testid="post-content-card">
						<CardHeader>
							<CardTitle>Post Content</CardTitle>
						</CardHeader>
						<CardContent>
							<div
								className="prose max-w-none p-4 bg-gray-50 rounded-lg select-text"
								onMouseUp={handleTextSelection}
								data-testid="post-content-text"
							>
								<p className="whitespace-pre-wrap text-gray-900 leading-relaxed">
									{post?.content}
								</p>
							</div>
							{selectedText && (
								<div
									className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg"
									data-testid="selected-text-annotation"
								>
									<p className="text-sm font-medium text-amber-900 mb-2">
										Selected text:
									</p>
									<p className="text-sm text-amber-800 mb-3 italic">
										"{selectedText}"
									</p>
									<Textarea
										placeholder="Add your comment..."
										value={commentText}
										onChange={(e) =>
											setCommentText(e.target.value)
										}
										rows={3}
										className="mb-2"
										data-testid="comment-textarea"
									/>
									<Button
										onClick={handleAddComment}
										size="sm"
										className="btn-hover-lift"
										data-testid="add-comment-button"
									>
										<MessageSquare className="w-4 h-4 mr-2" />
										Add Comment
									</Button>
								</div>
							)}
						</CardContent>
					</Card>

					{showVersions && diff && (
						<Card data-testid="version-diff-card">
							<CardHeader>
								<CardTitle>Version Comparison</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								<div>
									<h4 className="text-sm font-semibold text-green-700 mb-2">
										Added (Version {versions[0].version})
									</h4>
									<div className="p-3 bg-green-50 rounded-lg">
										{diff.added.length > 0 ? (
											<p className="text-sm text-green-800">
												{diff.added.join(' ')}
											</p>
										) : (
											<p className="text-sm text-gray-500">
												No additions
											</p>
										)}
									</div>
								</div>
								<div>
									<h4 className="text-sm font-semibold text-red-700 mb-2">
										Removed (Version {versions[1].version})
									</h4>
									<div className="p-3 bg-red-50 rounded-lg">
										{diff.removed.length > 0 ? (
											<p className="text-sm text-red-800 line-through">
												{diff.removed.join(' ')}
											</p>
										) : (
											<p className="text-sm text-gray-500">
												No removals
											</p>
										)}
									</div>
								</div>
							</CardContent>
						</Card>
					)}
				</div>

				<div className="lg:col-span-1">
					<Card data-testid="comments-card">
						<CardHeader>
							<CardTitle>Comments & Annotations</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								{comments.length === 0 ? (
									<p
										className="text-sm text-gray-500 text-center py-4"
										data-testid="no-comments-message"
									>
										No comments yet. Select text to add
										annotations.
									</p>
								) : (
									comments.map((comment) => (
										<div
											key={comment.id}
											className={`p-3 rounded-lg border ${
												comment.resolved
													? 'bg-gray-50 border-gray-200'
													: 'bg-amber-50 border-amber-200'
											}`}
											data-testid={`comment-${comment.id}`}
										>
											<div className="flex justify-between items-start mb-2">
												<div>
													<p className="text-sm font-semibold text-gray-900">
														{comment.user_name}
													</p>
													<p className="text-xs text-gray-500">
														{format(
															new Date(
																comment.created_at
															),
															'MMM d, h:mm a'
														)}
													</p>
												</div>
												{!comment.resolved && (
													<Button
														variant="ghost"
														size="sm"
														onClick={() =>
															handleResolveComment(
																comment.id
															)
														}
														data-testid={`resolve-comment-${comment.id}`}
													>
														<CheckCircle className="w-4 h-4" />
													</Button>
												)}
											</div>
											<p className="text-xs text-gray-600 italic mb-2">
												"{comment.highlighted_text}"
											</p>
											<p className="text-sm text-gray-800">
												{comment.comment_body}
											</p>
										</div>
									))
								)}
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	)
}

export default ReviewMode
