import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../src/components/ui/button'
import { Input } from '../src/components/ui/input'
import { Label } from '../src/components/ui/label'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '../src/components/ui/card'
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from '../src/components/ui/tabs'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '../src/components/ui/select'
import axios from 'axios'
import { toast } from 'sonner'
import { Sparkles, Lock, Mail, User, Briefcase } from 'lucide-react'

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000') + '/api'

const Login = ({ onLogin }) => {
	const navigate = useNavigate()
	const [loading, setLoading] = useState(false)

	const handleLogin = async (e) => {
		e.preventDefault()
		setLoading(true)
		const formData = new FormData(e.target)
		const email = formData.get('email')
		const password = formData.get('password')

		try {
			const response = await axios.post(`${API_URL}/auth/login`, {
				email,
				password,
			})
			onLogin(response.data.token, response.data.user)
			toast.success('Login successful!')
			navigate('/')
		} catch (error) {
			toast.error(error.response?.data?.detail || 'Login failed')
		} finally {
			setLoading(false)
		}
	}

	const handleRegister = async (e) => {
		e.preventDefault()
		setLoading(true)
		const formData = new FormData(e.target)
		const email = formData.get('email')
		const password = formData.get('password')
		const name = formData.get('name')
		const role = formData.get('role')

		try {
			const response = await axios.post(`${API_URL}/auth/register`, {
				email,
				password,
				name,
				role,
			})
			onLogin(response.data.token, response.data.user)
			toast.success('Registration successful!')
			navigate('/')
		} catch (error) {
			toast.error(error.response?.data?.detail || 'Registration failed')
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className="min-h-screen flex items-center justify-center px-4 py-12 gradient-bg relative overflow-hidden">
			{/* Animated Background Elements */}
			<div className="absolute inset-0 overflow-hidden pointer-events-none">
				<div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
				<div className="absolute top-1/3 right-1/4 w-96 h-96 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
				<div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
			</div>

			{/* Card Container with Max Width */}
			<div className="w-full max-w-md relative z-10">
				<Card className="glass-strong shadow-2xl border-0">
					<CardHeader className="text-center space-y-2 pb-6">
						<div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mb-2 float-animation">
							<Sparkles className="w-8 h-8 text-white" />
						</div>
						<CardTitle className="text-4xl font-bold gradient-text">
							Smart Review System
						</CardTitle>
						<CardDescription className="text-base text-gray-600">
							Collaborative content approval platform
						</CardDescription>
					</CardHeader>
					<CardContent>
						<Tabs defaultValue="login" className="w-full">
							<TabsList className="grid w-full grid-cols-2 bg-gray-100/50 p-1">
								<TabsTrigger
									value="login"
									className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-600 data-[state=active]:text-white transition-all duration-300"
									data-testid="login-tab"
								>
									Login
								</TabsTrigger>
								<TabsTrigger
									value="register"
									className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-600 data-[state=active]:text-white transition-all duration-300"
									data-testid="register-tab"
								>
									Register
								</TabsTrigger>
							</TabsList>

							<TabsContent value="login" className="mt-6">
								<form onSubmit={handleLogin} className="space-y-5">
									<div className="space-y-2">
										<Label htmlFor="login-email" className="text-sm font-semibold text-gray-700">
											Email
										</Label>
										<div className="relative">
											<Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
											<Input
												id="login-email"
												name="email"
												type="email"
												placeholder="your@email.com"
												required
												className="pl-11 h-12 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20 transition-all"
												data-testid="login-email-input"
											/>
										</div>
									</div>
									<div className="space-y-2">
										<Label htmlFor="login-password" className="text-sm font-semibold text-gray-700">
											Password
										</Label>
										<div className="relative">
											<Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
											<Input
												id="login-password"
												name="password"
												type="password"
												placeholder="••••••••"
												required
												className="pl-11 h-12 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20 transition-all"
												data-testid="login-password-input"
											/>
										</div>
									</div>
									<Button
										type="submit"
										className="w-full h-12 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold shadow-lg hover:shadow-xl btn-hover-lift text-base"
										disabled={loading}
										data-testid="login-submit-button"
									>
										{loading ? (
											<span className="flex items-center gap-2">
												<div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
												Logging in...
											</span>
										) : (
											'Sign In'
										)}
									</Button>
								</form>
							</TabsContent>

							<TabsContent value="register" className="mt-6">
								<form onSubmit={handleRegister} className="space-y-4">
									<div className="space-y-2">
										<Label htmlFor="register-name" className="text-sm font-semibold text-gray-700">Name</Label>
										<div className="relative">
											<User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
											<Input
												id="register-name"
												name="name"
												type="text"
												placeholder="John Doe"
												required
												className="pl-11 h-12 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20 transition-all"
												data-testid="register-name-input"
											/>
										</div>
									</div>
									<div className="space-y-2">
										<Label htmlFor="register-email" className="text-sm font-semibold text-gray-700">
											Email
										</Label>
										<div className="relative">
											<Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
											<Input
												id="register-email"
												name="email"
												type="email"
												placeholder="your@email.com"
												required
												className="pl-11 h-12 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20 transition-all"
												data-testid="register-email-input"
											/>
										</div>
									</div>
									<div className="space-y-2">
										<Label htmlFor="register-password" className="text-sm font-semibold text-gray-700">
											Password
										</Label>
										<div className="relative">
											<Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
											<Input
												id="register-password"
												name="password"
												type="password"
												placeholder="••••••••"
												required
												className="pl-11 h-12 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20 transition-all"
												data-testid="register-password-input"
											/>
										</div>
									</div>
									<div className="space-y-2">
										<Label htmlFor="register-role" className="text-sm font-semibold text-gray-700">Role</Label>
										<div className="relative">
											<Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 z-10" />
											<Select
												name="role"
												defaultValue="Creator"
												required
											>
												<SelectTrigger className="pl-11 h-12 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20" data-testid="register-role-select">
													<SelectValue placeholder="Select role" />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value="Creator" data-testid="role-creator">
														Creator
													</SelectItem>
													<SelectItem value="Editor" data-testid="role-editor">
														Editor
													</SelectItem>
													<SelectItem value="Marketer" data-testid="role-marketer">
														Marketer
													</SelectItem>
												</SelectContent>
											</Select>
										</div>
									</div>
									<Button
										type="submit"
										className="w-full h-12 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold shadow-lg hover:shadow-xl btn-hover-lift text-base"
										disabled={loading}
										data-testid="register-submit-button"
									>
										{loading ? (
											<span className="flex items-center gap-2">
												<div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
												Creating account...
											</span>
										) : (
											'Create Account'
										)}
									</Button>
								</form>
							</TabsContent>
						</Tabs>
					</CardContent>
				</Card>
			</div>

			<style jsx>{`
				@keyframes blob {
					0%, 100% { transform: translate(0px, 0px) scale(1); }
					33% { transform: translate(30px, -50px) scale(1.1); }
					66% { transform: translate(-20px, 20px) scale(0.9); }
				}
				.animate-blob {
					animation: blob 7s infinite;
				}
				.animation-delay-2000 {
					animation-delay: 2s;
				}
				.animation-delay-4000 {
					animation-delay: 4s;
				}
			`}</style>
		</div>
	)
}

export default Login
