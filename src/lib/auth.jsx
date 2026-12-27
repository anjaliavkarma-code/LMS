import { createContext, useContext, useEffect, useState } from 'react'
import { api } from './api'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined) // undefined = still loading

  useEffect(() => api.onAuthChange(setUser), [])

  if (user === undefined) return <p className="p-8 text-center text-slate-500">Loading…</p>
  return <AuthContext.Provider value={user}>{children}</AuthContext.Provider>
}
