import { createContext, useContext, useState, useEffect } from 'react'
import api from '../utils/api'

export type UserRole = 'student' | 'warden' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  avatar?: string
  roomNumber?: string
  hostelName?: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if there is an active session
    const savedUser = localStorage.getItem('hub_user')
    const savedToken = localStorage.getItem('hub_token')
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser))
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      const response = await api.post('/auth/login', { email, password })
      const data = response.data

      const loggedUser: User = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
        avatar: data.user.avatar || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150`,
        roomNumber: data.user.profile?.roomNumber || undefined,
        hostelName: data.user.profile?.hostelName || undefined
      }

      setUser(loggedUser)
      localStorage.setItem('hub_token', data.accessToken)
      localStorage.setItem('hub_user', JSON.stringify(loggedUser))
    } catch (error: any) {
      setUser(null)
      localStorage.removeItem('hub_token')
      localStorage.removeItem('hub_user')
      throw new Error(error.response?.data?.message || 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    // Call backend logout endpoint to clear httpOnly cookie
    api.post('/auth/logout').catch(() => {})
    setUser(null)
    localStorage.removeItem('hub_token')
    localStorage.removeItem('hub_user')
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: !!user,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
