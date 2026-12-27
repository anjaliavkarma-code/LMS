import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import './index.css'
import { api } from './lib/api'
import { AuthProvider, useAuth } from './lib/auth'
import AuthPage from './pages/AuthPage'
import Courses from './pages/Courses'
import CoursePage from './pages/CoursePage'
import StudentDashboard from './pages/StudentDashboard'
import InstructorDashboard from './pages/InstructorDashboard'
import CourseEditor from './pages/CourseEditor'

function App() {
  const user = useAuth()
  if (!user) return <main className="px-4"><AuthPage /></main>

  const instructor = user.role === 'instructor'
  const link = ({ isActive }) => (isActive ? 'font-semibold text-indigo-700' : 'text-slate-600')

  return (
    <>
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3 text-sm">
          <Link to="/dashboard" className="text-lg font-bold text-indigo-700">LearnHub</Link>
          <NavLink to="/dashboard" className={link}>Dashboard</NavLink>
          <NavLink to="/courses" className={link}>Courses</NavLink>
          <span className="ml-auto text-slate-500">{user.name} ({user.role})</span>
          <button className="btn-light" onClick={() => api.logout()}>Log out</button>
        </div>
      </nav>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/dashboard" element={instructor ? <InstructorDashboard /> : <StudentDashboard />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:id" element={<CoursePage />} />
          {instructor && <Route path="/instructor/new" element={<CourseEditor />} />}
          {instructor && <Route path="/instructor/edit/:id" element={<CourseEditor />} />}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
