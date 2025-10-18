import { useState } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { ImageWithFallback } from './figma/ImageWithFallback'
import { Wallet, TrendingUp, Users, Shield, Sparkles, ArrowRight } from 'lucide-react'
import { projectId, publicAnonKey } from '../utils/supabase/info'
import { supabase } from '../utils/supabase/client'

interface AuthPageProps {
  onAuthSuccess: (accessToken: string) => void
}

export function AuthPage({ onAuthSuccess }: AuthPageProps) {
  const [showAuth, setShowAuth] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-ad286400/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({ email, password, name }),
      })

      const data = await response.json()

      if (data.success) {
        const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (signInError) throw signInError
        if (authData.session) {
          onAuthSuccess(authData.session.access_token)
        }
      } else {
        setError(data.error || 'Signup failed')
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during signup')
      console.error('Signup error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (signInError) throw signInError
      if (data.session) {
        onAuthSuccess(data.session.access_token)
      }
    } catch (err: any) {
      setError(err.message || 'Invalid credentials')
      console.error('Login error:', err)
    } finally {
      setLoading(false)
    }
  }

  if (!showAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
        {/* Welcome/Onboarding Screen */}
        <div className="container mx-auto px-4 py-8">
          {/* Logo & Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#1E3A8A] to-[#3B82F6] rounded-3xl mb-4 shadow-lg">
              <div className="flex gap-1">
                <div className="w-2 h-8 bg-white rounded-full"></div>
                <div className="w-2 h-8 bg-[#F59E0B] rounded-full"></div>
                <div className="w-2 h-8 bg-[#10B981] rounded-full"></div>
              </div>
            </div>
            <h1 className="text-4xl font-semibold text-[#1E3A8A] mb-2">Tujenge</h1>
            <p className="text-lg text-gray-600">Building your future — together</p>
          </div>

          {/* Hero Section */}
          <div className="max-w-6xl mx-auto mb-12">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-6">
                <div className="inline-block">
                  <span className="inline-flex items-center gap-2 px-4 py-2 bg-[#FCD34D]/20 text-[#F59E0B] rounded-full border border-[#F59E0B]/20">
                    <Sparkles className="w-4 h-4" />
                    Powered by PayHero
                  </span>
                </div>
                <h2 className="text-4xl lg:text-5xl font-semibold text-gray-900 leading-tight">
                  Let's build wealth together — one goal at a time
                </h2>
                <p className="text-xl text-gray-600">
                  Empowering individuals and groups to save, grow, and thrive. Join thousands of Kenyans building their financial future.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <Button 
                    onClick={() => setShowAuth(true)}
                    size="lg"
                    className="bg-[#1E3A8A] hover:bg-[#1e3a8a]/90 text-white px-8 py-6 text-lg rounded-xl shadow-lg"
                  >
                    Get Started
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                  <Button 
                    onClick={() => setShowAuth(true)}
                    size="lg"
                    variant="outline"
                    className="border-2 border-[#1E3A8A] text-[#1E3A8A] px-8 py-6 text-lg rounded-xl hover:bg-[#1E3A8A]/5"
                  >
                    Sign In
                  </Button>
                </div>
              </div>

              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-[#1E3A8A]/10 to-[#F59E0B]/10 rounded-3xl transform rotate-3"></div>
                <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                  <ImageWithFallback
                    src="https://images.unsplash.com/photo-1717185358516-3c34e86c19b3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYXBweSUyMGFmcmljYW4lMjBwZW9wbGUlMjBjb21tdW5pdHklMjBjZWxlYnJhdGlvbnxlbnwxfHx8fDE3NjA3Nzc3Njh8MA&ixlib=rb-4.1.0&q=80&w=1080"
                    alt="Happy community celebrating together"
                    className="w-full h-[400px] object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="max-w-6xl mx-auto mb-12">
            <h3 className="text-center text-2xl font-semibold text-gray-900 mb-8">
              Why Tujenge?
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="border-2 hover:border-[#1E3A8A]/30 transition-all hover:shadow-lg">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 bg-[#1E3A8A]/10 rounded-xl flex items-center justify-center mb-4">
                    <Wallet className="w-6 h-6 text-[#1E3A8A]" />
                  </div>
                  <h4 className="text-lg font-semibold mb-2">Auto-Deduction Savings</h4>
                  <p className="text-gray-600">
                    Set it and forget it. Automatically save from M-Pesa, card, or bank account.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-2 hover:border-[#F59E0B]/30 transition-all hover:shadow-lg">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 bg-[#F59E0B]/10 rounded-xl flex items-center justify-center mb-4">
                    <Users className="w-6 h-6 text-[#F59E0B]" />
                  </div>
                  <h4 className="text-lg font-semibold mb-2">Savings Circles</h4>
                  <p className="text-gray-600">
                    Create or join chamas. Save together, track contributions, and reach group goals.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-2 hover:border-[#10B981]/30 transition-all hover:shadow-lg">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 bg-[#10B981]/10 rounded-xl flex items-center justify-center mb-4">
                    <TrendingUp className="w-6 h-6 text-[#10B981]" />
                  </div>
                  <h4 className="text-lg font-semibold mb-2">Track Your Growth</h4>
                  <p className="text-gray-600">
                    Beautiful insights and progress tracking for both personal and group savings.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Trust Badge */}
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-6 py-3 bg-white rounded-full shadow-md border border-gray-200">
              <Shield className="w-5 h-5 text-[#10B981]" />
              <span className="text-gray-700">Secure & trusted by 10,000+ Kenyans</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-orange-50 p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#1E3A8A] to-[#3B82F6] rounded-2xl mb-4 shadow-lg">
            <div className="flex gap-1">
              <div className="w-1.5 h-6 bg-white rounded-full"></div>
              <div className="w-1.5 h-6 bg-[#F59E0B] rounded-full"></div>
              <div className="w-1.5 h-6 bg-[#10B981] rounded-full"></div>
            </div>
          </div>
          <h1 className="text-3xl font-semibold text-[#1E3A8A] mb-2">Tujenge</h1>
          <p className="text-gray-600">Building your future — together</p>
        </div>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-gray-100">
            <TabsTrigger value="login">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Create Account</TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <Card className="border-2">
              <CardHeader>
                <CardTitle>Welcome Back</CardTitle>
                <CardDescription>Sign in to continue building your wealth</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="border-2"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="border-2"
                      required
                    />
                  </div>
                  {error && (
                    <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg p-3">
                      {error}
                    </div>
                  )}
                  <Button 
                    type="submit" 
                    className="w-full bg-[#1E3A8A] hover:bg-[#1e3a8a]/90" 
                    disabled={loading}
                  >
                    {loading ? 'Signing in...' : 'Sign In'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="signup">
            <Card className="border-2">
              <CardHeader>
                <CardTitle>Create Your Account</CardTitle>
                <CardDescription>Join thousands of Kenyans building wealth together</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSignup} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-name">Full Name</Label>
                    <Input
                      id="signup-name"
                      type="text"
                      placeholder="John Kamau"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="border-2"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="border-2"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <Input
                      id="signup-password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="border-2"
                      required
                    />
                  </div>
                  {error && (
                    <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg p-3">
                      {error}
                    </div>
                  )}
                  <Button 
                    type="submit" 
                    className="w-full bg-[#1E3A8A] hover:bg-[#1e3a8a]/90" 
                    disabled={loading}
                  >
                    {loading ? 'Creating account...' : 'Create Account'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="text-center mt-6">
          <Button
            variant="ghost"
            onClick={() => setShowAuth(false)}
            className="text-gray-600"
          >
            ← Back to home
          </Button>
        </div>
      </div>
    </div>
  )
}
