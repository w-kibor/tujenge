import { useState, useEffect } from 'react'
import { AuthPage } from './components/AuthPage'
import { Dashboard } from './components/Dashboard'
import { supabase } from './utils/supabase/client'
import { Toaster } from './components/ui/sonner'

export default function App() {
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for existing session
    const checkSession = async () => {
      try {
        const { data } = await supabase.auth.getSession()
        if (data.session?.access_token) {
          setAccessToken(data.session.access_token)
        }
      } catch (error) {
        console.error('Error checking session:', error)
      } finally {
        setLoading(false)
      }
    }

    checkSession()
  }, [])

  const handleAuthSuccess = (token: string) => {
    setAccessToken(token)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setAccessToken(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-600">Loading...</div>
      </div>
    )
  }

  return (
    <>
      {accessToken ? (
        <Dashboard accessToken={accessToken} onLogout={handleLogout} />
      ) : (
        <AuthPage onAuthSuccess={handleAuthSuccess} />
      )}
      <Toaster />
    </>
  )
}