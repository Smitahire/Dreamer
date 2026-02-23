import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'
import Login from '../pages/Login'
import Dashboard from '../pages/Dashboard'
import Posts from '../pages/Posts'
import PostEditor from '../pages/PostEditor'
import ReviewMode from '../pages/ReviewMode'
import Analytics from '../pages/Analytics'
import Layout from './components/Layout'
import { Toaster } from './components/ui/sonner'

function App() {
	const [user, setUser] = useState(null)
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		const token = localStorage.getItem('token')
		const userData = localStorage.getItem('user')
		if (token && userData) {
			setUser(JSON.parse(userData))
		}
		setLoading(false)
	}, [])

	const handleLogin = (token, userData) => {
		localStorage.setItem('token', token)
		localStorage.setItem('user', JSON.stringify(userData))
		setUser(userData)
	}

	const handleLogout = () => {
		localStorage.removeItem('token')
		localStorage.removeItem('user')
		setUser(null)
	}

	if (loading) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				Loading...
			</div>
		)
	}

	return (
		<div className="App">
			<BrowserRouter>
				<Routes>
					<Route
						path="/login"
						element={
							!user ? (
								<Login onLogin={handleLogin} />
							) : (
								<Navigate to="/" />
							)
						}
					/>
					<Route
						path="/"
						element={
							user ? (
								<Layout user={user} onLogout={handleLogout} />
							) : (
								<Navigate to="/login" />
							)
						}
					>
						<Route index element={<Dashboard />} />
						<Route path="posts" element={<Posts />} />
						<Route path="posts/new" element={<PostEditor />} />
						<Route
							path="posts/:postId/edit"
							element={<PostEditor />}
						/>
						<Route
							path="posts/:postId/review"
							element={<ReviewMode />}
						/>
						<Route path="analytics" element={<Analytics />} />
					</Route>
				</Routes>
			</BrowserRouter>
			<Toaster />
		</div>
	)
}

export default App
