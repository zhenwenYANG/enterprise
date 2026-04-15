import { Navigate } from 'react-router'
import { useAuth } from '@/app/contexts/AuthContext'
import { LoginPageNew } from './LoginPageNew'

export function Login() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-zinc-300 border-t-[var(--color-primary)] rounded-full animate-spin" />
      </div>
    )
  }

  if (user) {
    return <Navigate to="/" replace />
  }

  return <LoginPageNew />
}
