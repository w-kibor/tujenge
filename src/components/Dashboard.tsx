import { useState, useEffect } from 'react'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Wallet, Users, Plus, TrendingUp, LogOut, Settings, Menu, X, PiggyBank, Target, Calendar, Bell, TestTube } from 'lucide-react'
import { PersonalSavings } from './PersonalSavings'
import { GroupSavings } from './GroupSavings'
import { TransactionsPage } from './TransactionsPage'
import { ProfileSettings } from './ProfileSettings'
import { PayHeroTest } from './PayHeroTest'
import { projectId } from '../utils/supabase/info'

interface DashboardProps {
  accessToken: string
  onLogout: () => void
}

export function Dashboard({ accessToken, onLogout }: DashboardProps) {
  const [activeView, setActiveView] = useState<'home' | 'personal' | 'groups' | 'transactions' | 'profile' | 'test'>('home')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [stats, setStats] = useState({
    totalPersonalSavings: 0,
    totalGroupSavings: 0,
    personalGoals: 0,
    groups: 0,
    nextDeduction: null as string | null,
  })

  const loadDashboardStats = async () => {
    try {
      const [chamasRes, tripsRes] = await Promise.all([
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-ad286400/chama/list`, {
          headers: { 'Authorization': `Bearer ${accessToken}` },
        }),
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-ad286400/trip/list`, {
          headers: { 'Authorization': `Bearer ${accessToken}` },
        }),
      ])

      const chamasData = await chamasRes.json()
      const tripsData = await tripsRes.json()

      if (chamasData.success) {
        const totalGroupSavings = chamasData.chamas.reduce((sum, c) => sum + (c.totalBalance || 0), 0)
        setStats(prev => ({
          ...prev,
          totalGroupSavings,
          groups: chamasData.chamas.length,
        }))
      }
    } catch (error) {
      console.error('Error loading dashboard stats:', error)
    }
  }

  useEffect(() => {
    loadDashboardStats()
  }, [accessToken])

  const renderContent = () => {
    switch (activeView) {
      case 'personal':
        return <PersonalSavings accessToken={accessToken} />
      case 'groups':
        return <GroupSavings accessToken={accessToken} />
      case 'transactions':
        return <TransactionsPage accessToken={accessToken} />
      case 'profile':
        return <ProfileSettings accessToken={accessToken} onLogout={onLogout} />
      case 'test':
        return <PayHeroTest />
      default:
        return renderHome()
    }
  }

  const renderHome = () => (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-br from-[#1E3A8A] to-[#3B82F6] rounded-2xl p-6 md:p-8 text-white pattern-circles">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-blue-100 mb-1">Welcome back!</p>
            <h2 className="text-2xl md:text-3xl font-semibold">Let's keep building 🚀</h2>
          </div>
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
            <Bell className="w-5 h-5" />
          </Button>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <p className="text-blue-100 text-sm mb-1">Total Savings</p>
            <p className="text-2xl font-semibold">
              KSh {(stats.totalPersonalSavings + stats.totalGroupSavings).toLocaleString()}
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <p className="text-blue-100 text-sm mb-1">Active Goals</p>
            <p className="text-2xl font-semibold">
              {stats.personalGoals + stats.groups}
            </p>
          </div>
        </div>

        {stats.nextDeduction && (
          <div className="mt-4 flex items-center gap-2 text-sm text-blue-100">
            <Calendar className="w-4 h-4" />
            <span>Next auto-deduction: {stats.nextDeduction}</span>
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card className="border-2 hover:border-[#1E3A8A]/30 transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-[#1E3A8A]/10 rounded-lg flex items-center justify-center">
                <PiggyBank className="w-5 h-5 text-[#1E3A8A]" />
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-1">Personal Savings</p>
            <p className="text-xl font-semibold text-[#1E3A8A]">
              KSh {stats.totalPersonalSavings.toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-[#F59E0B]/30 transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-[#F59E0B]/10 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-[#F59E0B]" />
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-1">Group Savings</p>
            <p className="text-xl font-semibold text-[#F59E0B]">
              KSh {stats.totalGroupSavings.toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-[#10B981]/30 transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-[#10B981]/10 rounded-lg flex items-center justify-center">
                <Target className="w-5 h-5 text-[#10B981]" />
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-1">Personal Goals</p>
            <p className="text-xl font-semibold text-[#10B981]">
              {stats.personalGoals}
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-[#3B82F6]/30 transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-[#3B82F6]/10 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-[#3B82F6]" />
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-1">My Groups</p>
            <p className="text-xl font-semibold text-[#3B82F6]">
              {stats.groups}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Sections */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Personal Savings Section */}
        <Card className="border-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-[#1E3A8A]" />
                  My Savings
                </CardTitle>
                <CardDescription>Your personal financial goals</CardDescription>
              </div>
              <Button 
                onClick={() => setActiveView('personal')}
                variant="ghost"
                size="sm"
                className="text-[#1E3A8A]"
              >
                View All →
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center py-8 text-gray-500">
                <PiggyBank className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p className="mb-4">Start your savings journey</p>
                <Button 
                  onClick={() => setActiveView('personal')}
                  className="bg-[#1E3A8A] hover:bg-[#1e3a8a]/90"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Savings Goal
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Group Savings Section */}
        <Card className="border-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#F59E0B]" />
                  My Groups
                </CardTitle>
                <CardDescription>Shared savings circles & chamas</CardDescription>
              </div>
              <Button 
                onClick={() => setActiveView('groups')}
                variant="ghost"
                size="sm"
                className="text-[#F59E0B]"
              >
                View All →
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p className="mb-4">No groups yet</p>
                <Button 
                  onClick={() => setActiveView('groups')}
                  className="bg-[#F59E0B] hover:bg-[#f59e0b]/90"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create or Join Group
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#10B981]" />
            Recent Transactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <p>No transactions yet</p>
            <Button 
              onClick={() => setActiveView('transactions')}
              variant="ghost"
              className="mt-2"
            >
              View Transaction History
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-[#1E3A8A] to-[#3B82F6] rounded-xl flex items-center justify-center">
                <div className="flex gap-0.5">
                  <div className="w-1 h-4 bg-white rounded-full"></div>
                  <div className="w-1 h-4 bg-[#F59E0B] rounded-full"></div>
                  <div className="w-1 h-4 bg-[#10B981] rounded-full"></div>
                </div>
              </div>
              <div>
                <h1 className="font-semibold text-[#1E3A8A]">Tujenge</h1>
                <p className="text-xs text-gray-600 hidden sm:block">Building together</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              <Button
                variant={activeView === 'home' ? 'secondary' : 'ghost'}
                onClick={() => setActiveView('home')}
                className="gap-2"
              >
                <TrendingUp className="w-4 h-4" />
                Dashboard
              </Button>
              <Button
                variant={activeView === 'personal' ? 'secondary' : 'ghost'}
                onClick={() => setActiveView('personal')}
                className="gap-2"
              >
                <Wallet className="w-4 h-4" />
                My Savings
              </Button>
              <Button
                variant={activeView === 'groups' ? 'secondary' : 'ghost'}
                onClick={() => setActiveView('groups')}
                className="gap-2"
              >
                <Users className="w-4 h-4" />
                Groups
              </Button>
              <Button
                variant={activeView === 'transactions' ? 'secondary' : 'ghost'}
                onClick={() => setActiveView('transactions')}
                className="gap-2"
              >
                <TrendingUp className="w-4 h-4" />
                Transactions
              </Button>
              <Button
                variant={activeView === 'profile' ? 'secondary' : 'ghost'}
                onClick={() => setActiveView('profile')}
                className="gap-2"
              >
                <Settings className="w-4 h-4" />
                Settings
              </Button>
              <Button
                variant={activeView === 'test' ? 'secondary' : 'ghost'}
                onClick={() => setActiveView('test')}
                className="gap-2"
              >
                <TestTube className="w-4 h-4" />
                Test PayHero
              </Button>
            </nav>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <nav className="md:hidden py-4 border-t">
              <div className="flex flex-col gap-2">
                <Button
                  variant={activeView === 'home' ? 'secondary' : 'ghost'}
                  onClick={() => { setActiveView('home'); setMobileMenuOpen(false); }}
                  className="justify-start gap-2"
                >
                  <TrendingUp className="w-4 h-4" />
                  Dashboard
                </Button>
                <Button
                  variant={activeView === 'personal' ? 'secondary' : 'ghost'}
                  onClick={() => { setActiveView('personal'); setMobileMenuOpen(false); }}
                  className="justify-start gap-2"
                >
                  <Wallet className="w-4 h-4" />
                  My Savings
                </Button>
                <Button
                  variant={activeView === 'groups' ? 'secondary' : 'ghost'}
                  onClick={() => { setActiveView('groups'); setMobileMenuOpen(false); }}
                  className="justify-start gap-2"
                >
                  <Users className="w-4 h-4" />
                  Groups
                </Button>
                <Button
                  variant={activeView === 'transactions' ? 'secondary' : 'ghost'}
                  onClick={() => { setActiveView('transactions'); setMobileMenuOpen(false); }}
                  className="justify-start gap-2"
                >
                  <TrendingUp className="w-4 h-4" />
                  Transactions
                </Button>
                <Button
                  variant={activeView === 'profile' ? 'secondary' : 'ghost'}
                  onClick={() => { setActiveView('profile'); setMobileMenuOpen(false); }}
                  className="justify-start gap-2"
                >
                  <Settings className="w-4 h-4" />
                  Settings
                </Button>
                <Button
                  variant={activeView === 'test' ? 'secondary' : 'ghost'}
                  onClick={() => { setActiveView('test'); setMobileMenuOpen(false); }}
                  className="justify-start gap-2"
                >
                  <TestTube className="w-4 h-4" />
                  Test PayHero
                </Button>
              </div>
            </nav>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {renderContent()}
      </main>
    </div>
  )
}