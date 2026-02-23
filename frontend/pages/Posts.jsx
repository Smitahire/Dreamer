import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent } from '../src/components/ui/card'
import { Button } from '../src/components/ui/button'
import { Badge } from '../src/components/ui/badge'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '../src/components/ui/select'
import { Plus, Edit, Eye } from 'lucide-react'
import api from '../src/utils/api'
import { toast } from 'sonner'
import { format } from 'date-fns'

const Posts = () => {
	const [posts, setPosts] = useState([])
	const [filteredPosts, setFilteredPosts] = useState([])
	const [filter, setFilter] = useState('all')
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		loadPosts()
	}, [])

	useEffect(() => {
		if (filter === 'all') {
			setFilteredPosts(posts)
		} else {
			setFilteredPosts(posts.filter((post) => post.status === filter))
		}
	}, [filter, posts])

	const loadPosts = async () => {
		try {
			const response = await api.get('/posts')
			setPosts(response.data)
			setFilteredPosts(response.data)
		} catch (error) {
			toast.error('Failed to load posts')
		} finally {
			setLoading(false)
		}
	}

	const getStatusBadgeClass = (status) => {
		const statusMap = {
			Draft: 'status-draft',
			'Under Review': 'status-review',
			Approved: 'status-approved',
			'Ready for Scheduling': 'status-approved',
			Published: 'status-published',
		}
		return statusMap[status] || 'bg-gray-100 text-gray-800'
	}

	if (loading) {
		return (
			<div className="flex justify-center items-center min-h-96">
				Loading posts...
			</div>
		)
	}

	return (
		<div className="space-y-6" data-testid="posts-page">
			<div className="flex justify-between items-center">
				<div>
					<h1 className="text-4xl font-bold text-gray-900 mb-2">
						Posts
					</h1>
					<p className="text-gray-600">
						Manage your content drafts and published posts
					</p>
				</div>
				<Link to="/posts/new">
					<Button
						className="btn-hover-lift"
						data-testid="create-new-post-button"
					>
						<Plus className="w-4 h-4 mr-2" />
						New Post
					</Button>
				</Link>
			</div>

			<div className="flex items-center space-x-4">
				<span className="text-sm font-medium text-gray-700">
					Filter by status:
				</span>
				<Select value={filter} onValueChange={setFilter}>
					<SelectTrigger className="w-48" data-testid="filter-select">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="all">All Posts</SelectItem>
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
				<span className="text-sm text-gray-600">
					{filteredPosts.length} posts
				</span>
			</div>

			<div className="grid grid-cols-1 gap-4">
				{filteredPosts.length === 0 ? (
					<Card>
						<CardContent className="py-12 text-center">
							<p
								className="text-gray-500"
								data-testid="no-posts-message"
							>
								No posts found. Create your first post to get
								started!
							</p>
						</CardContent>
					</Card>
				) : (
					filteredPosts.map((post) => (
						<Card
							key={post.id}
							className="card-hover"
							data-testid={`post-card-${post.id}`}
						>
							<CardContent className="py-6">
								<div className="flex justify-between items-start">
									<div className="flex-1">
										<div className="flex items-center space-x-3 mb-2">
											<h3
												className="text-xl font-semibold text-gray-900"
												data-testid={`post-title-${post.id}`}
											>
												{post.title}
											</h3>
											<Badge
												className={getStatusBadgeClass(
													post.status
												)}
												data-testid={`post-status-${post.id}`}
											>
												{post.status}
											</Badge>
										</div>
										<p
											className="text-gray-600 mb-3 line-clamp-2"
											data-testid={`post-content-${post.id}`}
										>
											{post.content}
										</p>
										<div className="flex items-center space-x-4 text-sm text-gray-500">
											<span>
												Platform: {post.platform}
											</span>
											<span>•</span>
											<span>Version {post.version}</span>
											<span>•</span>
											<span>
												{format(
													new Date(post.created_at),
													'MMM d, yyyy'
												)}
											</span>
										</div>
									</div>
									<div className="flex space-x-2 ml-4">
										<Link to={`/posts/${post.id}/review`}>
											<Button
												variant="outline"
												size="sm"
												className="btn-hover-lift"
												data-testid={`review-post-${post.id}`}
											>
												<Eye className="w-4 h-4 mr-1" />
												Review
											</Button>
										</Link>
										<Link to={`/posts/${post.id}/edit`}>
											<Button
												variant="outline"
												size="sm"
												className="btn-hover-lift"
												data-testid={`edit-post-${post.id}`}
											>
												<Edit className="w-4 h-4 mr-1" />
												Edit
											</Button>
										</Link>
									</div>
								</div>
							</CardContent>
						</Card>
					))
				)}
			</div>
		</div>
	)
}

export default Posts
