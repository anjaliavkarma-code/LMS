import { useState } from 'react'
import { api, isDemo } from '../lib/api'

export default function AuthPage() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const signup = mode === 'register'
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const run = async (action) => {
    setError('')
    setBusy(true)
    try {
      await action()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto mt-10 max-w-sm space-y-4">
      <form className="card space-y-3"
        onSubmit={(e) => { e.preventDefault(); run(() => (signup ? api.register(form) : api.login(form))) }}>
        <h1 className="text-xl font-bold">{signup ? 'Create account' : 'Log in'}</h1>
        {signup && <input className="input" placeholder="Full name" value={form.name} onChange={set('name')} required />}
        <input className="input" type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
        {!isDemo && (
          <input className="input" type="password" placeholder="Password (6+ characters)" minLength={6}
            value={form.password} onChange={set('password')} required />
        )}
        {signup && (
          <select className="input" value={form.role} onChange={set('role')} aria-label="Role">
            <option value="student">I am a student</option>
            <option value="instructor">I am an instructor</option>
          </select>
        )}
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button className="btn w-full" disabled={busy}>{signup ? 'Sign up' : 'Log in'}</button>
        <button type="button" className="w-full text-sm text-indigo-700"
          onClick={() => { setMode(signup ? 'login' : 'register'); setError('') }}>
          {signup ? 'Have an account? Log in' : 'New here? Create an account'}
        </button>
      </form>

      {isDemo && (
        <div className="card space-y-2 text-sm">
          <p className="text-slate-600">Demo mode: data stays in this browser and passwords are off.</p>
          <div className="flex gap-2">
            <button className="btn-light flex-1" onClick={() => run(() => api.login({ email: 'student@demo.com' }))}>Try as student</button>
            <button className="btn-light flex-1" onClick={() => run(() => api.login({ email: 'instructor@demo.com' }))}>Try as instructor</button>
          </div>
        </div>
      )}
    </div>
  )
}
