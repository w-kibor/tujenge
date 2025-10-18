import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Progress } from './ui/progress'
import { Users, TrendingUp, Clock, ArrowRight } from 'lucide-react'
import { ChamaDetail } from './ChamaDetail'
import { projectId } from '../utils/supabase/info'

interface Chama {
  id: string
  name: string
  description: string
  targetAmount: number
  totalBalance: number
  memberCount: number
  contributionFrequency: string
  createdAt: string
}

interface ChamaListProps {
  accessToken: string
  onRefresh: () => void
}

export function ChamaList({ accessToken, onRefresh }: ChamaListProps) {
  const [chamas, setChamas] = useState<Chama[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedChama, setSelectedChama] = useState<string | null>(null)

  const loadChamas = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-ad286400/chama/list`,
        {
          headers: { 'Authorization': `Bearer ${accessToken}` },
        }
      )

      const data = await response.json()
      if (data.success) {
        setChamas(data.chamas)
      }
    } catch (error) {
      console.error('Error loading chamas:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadChamas()
  }, [accessToken])

  if (selectedChama) {
    return (
      <ChamaDetail
        chamaId={selectedChama}
        accessToken={accessToken}
        onBack={() => {
          setSelectedChama(null)
          loadChamas()
          onRefresh()
        }}
      />
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">Loading chamas...</div>
      </div>
    )
  }

  if (chamas.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Users className="w-12 h-12 text-gray-400 mb-4" />
          <h3 className="text-gray-600 mb-2">No chamas yet</h3>
          <p className="text-gray-500 text-center text-sm">
            Create your first chama to start saving with your group
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {chamas.map((chama) => {
        const progress = chama.targetAmount > 0 
          ? (chama.totalBalance / chama.targetAmount) * 100 
          : 0

        return (
          <Card key={chama.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setSelectedChama(chama.id)}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="mb-2">{chama.name}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {chama.description}
                  </CardDescription>
                </div>
                <Badge variant="outline" className="ml-2">
                  {chama.contributionFrequency}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Progress to target</span>
                    <span className="text-sm">{progress.toFixed(0)}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                  <div>
                    <div className="text-xs text-gray-600 mb-1">Total Balance</div>
                    <div className="text-green-600">
                      KSh {chama.totalBalance.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600 mb-1">Members</div>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {chama.memberCount}
                    </div>
                  </div>
                </div>

                <Button variant="outline" className="w-full gap-2" onClick={() => setSelectedChama(chama.id)}>
                  View Details
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
