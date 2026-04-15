import { RouterProvider } from 'react-router'
import { ThemeProvider } from 'next-themes'
import { AuthProvider } from '@/app/contexts/AuthContext'
import { Toaster } from '@/app/components/ui/sonner'
import { router } from '@/app/routes'

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <AuthProvider>
        <RouterProvider router={router} />
        <Toaster position="top-right" richColors closeButton />
      </AuthProvider>
    </ThemeProvider>
  )
}
