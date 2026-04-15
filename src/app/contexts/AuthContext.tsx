import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type UserInfo = {
  id: number
  username: string
  display_name: string
  email: string
  is_admin: number
}

type AuthContextValue = {
  user: UserInfo | null
  loading: boolean
  signIn: (username: string, password: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

const STORAGE_USER = 'auth_user'
const STORAGE_TOKEN = 'auth_token'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem(STORAGE_USER)
    const storedToken = localStorage.getItem(STORAGE_TOKEN)
    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser) as UserInfo)
      } catch {
        localStorage.removeItem(STORAGE_USER)
        localStorage.removeItem(STORAGE_TOKEN)
      }
    }
    setLoading(false)
  }, [])

  const signIn = useCallback(async (username: string, password: string) => {
    const u = username.trim()
    const p = password.trim()
    if (!u || !p) {
      return { error: '请输入用户名和密码' }
    }

    const userInfo: UserInfo = {
      id: 1,
      username: u,
      display_name: u,
      email: '',
      is_admin: 1,
    }
    setUser(userInfo)
    localStorage.setItem(STORAGE_USER, JSON.stringify(userInfo))
    localStorage.setItem(STORAGE_TOKEN, `mock_${Date.now()}`)
    return { error: null }
  }, [])

  const signOut = useCallback(async () => {
    setUser(null)
    localStorage.removeItem(STORAGE_USER)
    localStorage.removeItem(STORAGE_TOKEN)
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      signIn,
      signOut,
    }),
    [user, loading, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
