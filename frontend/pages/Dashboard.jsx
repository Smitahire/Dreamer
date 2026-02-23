import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '../src/components/ui/card'
import { FileText, Clock, CheckCircle, Send, TrendingUp, Sparkles, Plus } from 'lucide-react'
import {
	LineChart,
	Line,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
	PieChart,
	Pie,
	Cell,
} from 'recharts'
import api from '../src/utils/api'
import { toast } from 'sonner'

const Dashboard = () => {
	const [analytics, setAnalytics] = useState(null)
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		loadAnalytics()
	}, [])

	const loadAnalytics = async () => {
		try {
			const response = await api.get('/analytics/dashboard')
			setAnalytics(response.data)
		} catch (error) {
			toast.error('Failed to load analytics')
		} finally {
			setLoading(false)
		}
	}

	if (loading) {
		return (
			<div className="flex flex-col justify-center items-center min-h-[60vh] gap-4">
				<div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
				<p className="text-gray-600 font-medium">Loading your dashboard...</p>
			</div>
		)
	}

	const statusData = [
		{ name: 'Drafts', value: analytics?.drafts || 0, color: '#8b5cf6' },
		{
			name: 'Under Review',
			value: analytics?.under_review || 0,
			color: '#f59e0b',
		},
		{ name: 'Approved', value: analytics?.approved || 0, color: '#10b981' },
		{
			name: 'Published',
			value: analytics?.published || 0,
			color: '#3b82f6',
		},
	]

	const statCards = [
		{
			title: 'Total Posts',
			value: analytics?.total_posts || 0,
			icon: FileText,
			gradient: 'from-blue-500 to-cyan-500',
			color: 'text-blue-600',
			bg: 'bg-gradient-to-br from-blue-50 to-cyan-50',
			iconBg: 'bg-gradient-to-br from-blue-500 to-cyan-500',
		},
		{
			title: 'Under Review',
			value: analytics?.under_review || 0,
			icon: Clock,
			gradient: 'from-amber-500 to-orange-500',
			color: 'text-amber-600',
			bg: 'bg-gradient-to-br from-amber-50 to-orange-50',
			iconBg: 'bg-gradient-to-br from-amber-500 to-orange-500',
		},
		{
			title: 'Approved',
			value: analytics?.approved || 0,
			icon: CheckCircle,
			gradient: 'from-green-500 to-emerald-500',
			color: 'text-green-600',
			bg: 'bg-gradient-to-br from-green-50 to-emerald-50',
			iconBg: 'bg-gradient-to-br from-green-500 to-emerald-500',
		},
		{
			title: 'Published',
			value: analytics?.published || 0,
			icon: Send,
			gradient: 'from-purple-500 to-pink-500',
			color: 'text-purple-600',
			bg: 'bg-gradient-to-br from-purple-50 to-pink-50',
			iconBg: 'bg-gradient-to-br from-purple-500 to-pink-500',
		},
	]

	return (
		<div className="space-y-8 pb-8" data-testid="dashboard">
			{/* Header */}
			<div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
				<div>
					<h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
						Dashboard
					</h1>
					<p className="text-gray-600 text-lg">
						Overview of your content approval workflow
					</p>
				</div>
				<Link to="/posts/new">
					<button
						className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:shadow-2xl btn-hover-lift flex items-center gap-2"
						data-testid="create-post-button"
					>
						<Plus className="w-5 h-5" />
						Create New Post
					</button>
				</Link>
			</div>

			{/* Stat Cards */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
				{statCards.map((stat, index) => {
					const Icon = stat.icon
					return (
						<Card
							key={index}
							className={`card-hover border-0 ${stat.bg} overflow-hidden relative`}
							data-testid={`stat-card-${stat.title
								.toLowerCase()
								.replace(/\s+/g, '-')}`}
						>
							<CardContent className="pt-6 relative z-10">
								<div className="flex items-center justify-between">
									<div className="space-y-2">
										<p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
											{stat.title}
										</p>
										<p className="text-4xl font-bold text-gray-900">
											{stat.value}
										</p>
									</div>
									<div className={`${stat.iconBg} p-4 rounded-2xl shadow-lg float-animation`}>
										<Icon className="w-8 h-8 text-white" />
									</div>
								</div>
							</CardContent>
							<div className="absolute bottom-0 right-0 w-24 h-24 bg-white/20 rounded-tl-full"></div>
						</Card>
					)
				})}
			</div>

			{/* Charts Section */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* Status Distribution */}
				<Card className="card-hover border-0 shadow-xl bg-gradient-to-br from-white to-purple-50" data-testid="status-distribution-card">
					<CardHeader>
						<CardTitle className="flex items-center gap-2 text-2xl">
							<Sparkles className="w-6 h-6 text-purple-600" />
							Status Distribution
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="h-64">
							<ResponsiveContainer width="100%" height="100%">
								<PieChart>
									<Pie
										data={statusData}
										cx="50%"
										cy="50%"
										labelLine={false}
										label={({ name, percent }) =>
											`${name}: ${(percent * 100).toFixed(
												0
											)}%`
										}
										outerRadius={80}
										fill="#8884d8"
										dataKey="value"
									>
										{statusData.map((entry, index) => (
											<Cell
												key={`cell-${index}`}
												fill={entry.color}
											/>
										))}
									</Pie>
									<Tooltip />
								</PieChart>
							</ResponsiveContainer>
						</div>
					</CardContent>
				</Card>

				{/* Engagement Metrics */}
				<Card className="card-hover border-0 shadow-xl bg-gradient-to-br from-white to-pink-50" data-testid="engagement-metrics-card">
					<CardHeader>
						<CardTitle className="flex items-center gap-2 text-2xl">
							<TrendingUp className="w-6 h-6 text-pink-600" />
							Engagement Metrics
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-6">
							{/* Total Votes */}
							<div>
								<div className="flex justify-between items-center mb-3">
									<span className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
										Total Votes
									</span>
									<span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
										{analytics?.engagement?.total_votes?.toLocaleString()}
									</span>
								</div>
								<div className="relative w-full h-3 bg-gray-100 rounded-full overflow-hidden">
									<div
										className="absolute h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-1000 ease-out"
										style={{ width: '85%' }}
									></div>
								</div>
							</div>

							{/* Participation Rate */}
							<div>
								<div className="flex justify-between items-center mb-3">
									<span className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
										Participation Rate
									</span>
									<span className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
										{analytics?.engagement?.participation_rate}%
									</span>
								</div>
								<div className="relative w-full h-3 bg-gray-100 rounded-full overflow-hidden">
									<div
										className="absolute h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full transition-all duration-1000 ease-out"
										style={{
											width: `${analytics?.engagement?.participation_rate}%`,
										}}
									></div>
								</div>
							</div>

							{/* Average Sentiment */}
							<div>
								<div className="flex justify-between items-center mb-3">
									<span className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
										Avg. Sentiment
									</span>
									<span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
										{analytics?.engagement?.avg_sentiment?.toFixed(2)}
									</span>
								</div>
								<div className="relative w-full h-3 bg-gray-100 rounded-full overflow-hidden">
									<div
										className="absolute h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full transition-all duration-1000 ease-out"
										style={{
											width: `${(analytics?.engagement?.avg_sentiment || 0) * 100
												}%`,
										}}
									></div>
								</div>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Demographics */}
			<Card className="card-hover border-0 shadow-xl bg-gradient-to-br from-white to-blue-50" data-testid="demographic-breakdown-card">
				<CardHeader>
					<CardTitle className="text-2xl">Demographic Breakdown</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
						{analytics?.engagement?.demographic_breakdown?.map(
							(demo, index) => (
								<div
									key={index}
									className="p-6 bg-gradient-to-br from-white to-gray-50 rounded-2xl border border-gray-100 shadow-md hover:shadow-xl transition-all duration-300 hover:scale-105"
									data-testid={`demographic-${demo.location.toLowerCase()}`}
								>
									<div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
										{demo.location}
									</div>
									<div className="text-sm text-gray-600 font-semibold mb-3">
										{demo.percentage}% of voters
									</div>
									<div className="text-2xl font-bold text-gray-900">
										{demo.votes.toLocaleString()}
										<span className="text-sm text-gray-500 font-normal ml-1">votes</span>
									</div>
								</div>
							)
						)}
					</div>
				</CardContent>
			</Card>
		</div>
	)
}

export default Dashboard
