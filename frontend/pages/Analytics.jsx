import { useState, useEffect } from 'react'
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '../src/components/ui/card'
import { TrendingUp, Users, Calendar, Vote } from 'lucide-react'
import {
	LineChart,
	Line,
	BarChart,
	Bar,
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

const Analytics = () => {
	const [heatmapData, setHeatmapData] = useState(null)
	const [voteMetrics, setVoteMetrics] = useState(null)
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		loadAnalytics()
	}, [])

	const loadAnalytics = async () => {
		try {
			const [heatmapRes, votesRes] = await Promise.all([
				api.get('/analytics/heatmap'),
				api.get('/metrics/votes'),
			])
			setHeatmapData(heatmapRes.data)
			setVoteMetrics(votesRes.data)
		} catch (error) {
			toast.error('Failed to load analytics')
		} finally {
			setLoading(false)
		}
	}

	if (loading) {
		return (
			<div className="flex justify-center items-center min-h-96">
				Loading analytics...
			</div>
		)
	}

	const heatmapChartData = Object.entries(heatmapData?.heatmap || {}).map(
		([date, count]) => ({
			date: new Date(date).toLocaleDateString('en-US', {
				month: 'short',
				day: 'numeric',
			}),
			posts: count,
		})
	)

	const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

	return (
		<div className="space-y-8" data-testid="analytics-page">
			<div>
				<h1 className="text-4xl font-bold text-gray-900 mb-2">
					Analytics Dashboard
				</h1>
				<p className="text-gray-600">
					Track engagement, sentiment, and voter metrics
				</p>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<Card className="card-hover" data-testid="post-heatmap-card">
					<CardHeader>
						<CardTitle className="flex items-center">
							<Calendar className="w-5 h-5 mr-2" />
							Post Activity Heatmap (90 Days)
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="h-64">
							<ResponsiveContainer width="100%" height="100%">
								<BarChart data={heatmapChartData}>
									<CartesianGrid
										strokeDasharray="3 3"
										stroke="#e5e7eb"
									/>
									<XAxis
										dataKey="date"
										tick={{ fontSize: 12 }}
										stroke="#6b7280"
									/>
									<YAxis
										tick={{ fontSize: 12 }}
										stroke="#6b7280"
									/>
									<Tooltip
										contentStyle={{
											backgroundColor: 'white',
											border: '1px solid #e5e7eb',
											borderRadius: '8px',
										}}
									/>
									<Bar
										dataKey="posts"
										fill="#3b82f6"
										radius={[4, 4, 0, 0]}
									/>
								</BarChart>
							</ResponsiveContainer>
						</div>
					</CardContent>
				</Card>

				<Card
					className="card-hover"
					data-testid="engagement-trends-card"
				>
					<CardHeader>
						<CardTitle className="flex items-center">
							<TrendingUp className="w-5 h-5 mr-2" />
							Engagement Trends
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="h-64">
							{voteMetrics?.campaigns?.[0] && (
								<ResponsiveContainer width="100%" height="100%">
									<LineChart
										data={
											voteMetrics.campaigns[0].trend_data
										}
									>
										<CartesianGrid
											strokeDasharray="3 3"
											stroke="#e5e7eb"
										/>
										<XAxis
											dataKey="date"
											tick={{ fontSize: 12 }}
											stroke="#6b7280"
										/>
										<YAxis
											tick={{ fontSize: 12 }}
											stroke="#6b7280"
										/>
										<Tooltip
											contentStyle={{
												backgroundColor: 'white',
												border: '1px solid #e5e7eb',
												borderRadius: '8px',
											}}
										/>
										<Line
											type="monotone"
											dataKey="votes"
											stroke="#10b981"
											strokeWidth={2}
											dot={{ fill: '#10b981' }}
										/>
									</LineChart>
								</ResponsiveContainer>
							)}
						</div>
					</CardContent>
				</Card>
			</div>

			{voteMetrics?.campaigns?.map((campaign, index) => (
				<Card
					key={campaign.id}
					className="card-hover"
					data-testid={`campaign-card-${campaign.id}`}
				>
					<CardHeader>
						<div className="flex justify-between items-center">
							<CardTitle className="flex items-center">
								<Vote className="w-5 h-5 mr-2" />
								{campaign.name}
							</CardTitle>
							<div className="text-right">
								<p className="text-sm text-gray-600">
									Total Votes
								</p>
								<p
									className="text-2xl font-bold text-gray-900"
									data-testid={`campaign-total-votes-${campaign.id}`}
								>
									{campaign.total_votes.toLocaleString()}
								</p>
							</div>
						</div>
					</CardHeader>
					<CardContent>
						<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
							<div className="space-y-4">
								<h3 className="text-sm font-semibold text-gray-700">
									Vote Distribution
								</h3>
								{campaign.options.map((option, idx) => (
									<div
										key={idx}
										className="space-y-2"
										data-testid={`campaign-option-${idx}`}
									>
										<div className="flex justify-between items-center">
											<span className="text-sm font-medium text-gray-900">
												{option.name}
											</span>
											<div className="text-right">
												<span className="text-sm font-bold text-gray-900">
													{option.votes.toLocaleString()}
												</span>
												<span className="text-sm text-gray-600 ml-2">
													({option.percentage}%)
												</span>
											</div>
										</div>
										<div className="w-full bg-gray-200 rounded-full h-2">
											<div
												className="h-2 rounded-full"
												style={{
													width: `${option.percentage}%`,
													backgroundColor:
														COLORS[
														idx % COLORS.length
														],
												}}
											></div>
										</div>
									</div>
								))}
							</div>
							<div className="h-64">
								<ResponsiveContainer width="100%" height="100%">
									<PieChart>
										<Pie
											data={campaign.options}
											cx="50%"
											cy="50%"
											labelLine={false}
											label={({ name, percentage }) =>
												`${name}: ${percentage}%`
											}
											outerRadius={80}
											fill="#8884d8"
											dataKey="votes"
										>
											{campaign.options.map(
												(entry, idx) => (
													<Cell
														key={`cell-${idx}`}
														fill={
															COLORS[
															idx %
															COLORS.length
															]
														}
													/>
												)
											)}
										</Pie>
										<Tooltip />
									</PieChart>
								</ResponsiveContainer>
							</div>
						</div>
					</CardContent>
				</Card>
			))}

			<Card className="card-hover" data-testid="sentiment-insights-card">
				<CardHeader>
					<CardTitle className="flex items-center">
						<Users className="w-5 h-5 mr-2" />
						Sentiment Insights
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						<div className="p-4 bg-green-50 rounded-lg">
							<div className="text-sm font-medium text-green-700 mb-1">
								Positive Sentiment
							</div>
							<div className="text-3xl font-bold text-green-900">
								68%
							</div>
							<div className="text-xs text-green-600 mt-1">
								Joy, Trust, Optimism
							</div>
						</div>
						<div className="p-4 bg-gray-100 rounded-lg">
							<div className="text-sm font-medium text-gray-700 mb-1">
								Neutral Sentiment
							</div>
							<div className="text-3xl font-bold text-gray-900">
								24%
							</div>
							<div className="text-xs text-gray-600 mt-1">
								Informative, Factual
							</div>
						</div>
						<div className="p-4 bg-red-50 rounded-lg">
							<div className="text-sm font-medium text-red-700 mb-1">
								Negative Sentiment
							</div>
							<div className="text-3xl font-bold text-red-900">
								8%
							</div>
							<div className="text-xs text-red-600 mt-1">
								Anger, Confusion
							</div>
						</div>
					</div>
					<div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
						<h4 className="text-sm font-semibold text-amber-900 mb-2">
							Brand Risk Alert
						</h4>
						<p className="text-sm text-amber-800">
							Negative sentiment is currently{' '}
							<strong>below threshold</strong> (8% vs 20% limit).
							Continue monitoring audience reactions to maintain
							brand health.
						</p>
					</div>
				</CardContent>
			</Card>
		</div>
	)
}

export default Analytics
