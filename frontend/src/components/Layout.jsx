import { Outlet, Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, FileText, BarChart3, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'

const Layout = ({ user, onLogout }) => {
	const location = useLocation()

	const navItems = [
		{ path: '/', label: 'Dashboard', icon: LayoutDashboard },
		{ path: '/posts', label: 'Posts', icon: FileText },
		{ path: '/analytics', label: 'Analytics', icon: BarChart3 },
	]

	return (
		<div className="min-h-screen bg-gray-50">
			<nav className="bg-white border-b border-gray-200">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
					<div className="flex justify-between h-16">
						<div className="flex items-center">
							<h1 className="text-2xl font-bold text-gray-900">
								Smart Review
							</h1>
							<div className="hidden sm:ml-8 sm:flex sm:space-x-4">
								{navItems.map((item) => {
									const Icon = item.icon
									const isActive =
										location.pathname === item.path ||
										(item.path === '/posts' &&
											location.pathname.startsWith(
												'/posts'
											))
									return (
										<Link
											key={item.path}
											to={item.path}
											data-testid={`nav-${item.label.toLowerCase()}`}
											className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
												isActive
													? 'bg-gray-100 text-gray-900'
													: 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
											}`}
										>
											<Icon className="w-4 h-4 mr-2" />
											{item.label}
										</Link>
									)
								})}
							</div>
						</div>
						<div className="flex items-center space-x-4">
							<div className="flex flex-col items-end">
								<span
									className="text-sm font-medium text-gray-900"
									data-testid="user-name"
								>
									{user.name}
								</span>
								<span
									className="text-xs text-gray-500"
									data-testid="user-role"
								>
									{user.role}
								</span>
							</div>
							<Button
								variant="outline"
								size="sm"
								onClick={onLogout}
								data-testid="logout-button"
								className="btn-hover-lift"
							>
								<LogOut className="w-4 h-4 mr-2" />
								Logout
							</Button>
						</div>
					</div>
				</div>
			</nav>
			<main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
				<Outlet />
			</main>
		</div>
	)
}

export default Layout
