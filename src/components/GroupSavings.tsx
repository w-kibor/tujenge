import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Progress } from './ui/progress'
import { Users, Plus, MapPin, Calendar, MessageCircle, TrendingUp } from 'lucide-react'
import { ChamaDetail } from './ChamaDetail'
import { CreateChamaDialog } from './CreateChamaDialog'
import { projectId } from '../utils/supabase/info'

interface Group {
  id: string
  name: string
  description: string
  targetAmount: number
  totalBalance: number
  memberCount: number
  contributionFrequency: string
}

interface GroupSavingsProps {
  accessToken: string
}

export function GroupSavings({ accessToken }: GroupSavingsProps) {
  const [groups, setGroups] = useState<Group[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)

  const loadGroups = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-ad286400/chama/list`,
        {
          headers: { 'Authorization': `Bearer ${accessToken}` },
        }
      )

      const data = await response.json()
      if (data.success) {
        setGroups(data.chamas)
      }
    } catch (error) {
      console.error('Error loading groups:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadGroups()
  }, [accessToken])

  if (selectedGroup) {
    return (
      <ChamaDetail
        chamaId={selectedGroup}
        accessToken={accessToken}
        onBack={() => {
          setSelectedGroup(null)
          loadGroups()
        }}
      />
    )
  }

  if (loading) {
    return <div className="flex items-center justify-center py-12">Loading groups...</div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">My Groups</h2>
          <p className="text-gray-600 mt-1">Savings circles, chamas, and group goals</p>
        </div>
        <Button
          onClick={() => setShowCreateDialog(true)}
          className="bg-[#F59E0B] hover:bg-[#f59e0b]/90 gap-2"
        >
          <Plus className="w-4 h-4" />
          New Group
        </Button>
      </div>

      {/* Groups Grid */}
      {groups.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map((group) => {
            const progress = group.targetAmount > 0
              ? (group.totalBalance / group.targetAmount) * 100
              : 0

            return (
              <Card
                key={group.id}
                className="border-2 hover:shadow-lg transition-all cursor-pointer"
                onClick={() => setSelectedGroup(group.id)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#F59E0B] to-[#FCD34D] rounded-xl flex items-center justify-center">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <Badge variant="outline" className="border-[#F59E0B] text-[#F59E0B]">
                      {group.contributionFrequency}
                    </Badge>
                  </div>
                  <CardTitle>{group.name}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {group.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Progress */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600">Group Progress</span>
                        <span className="text-sm font-semibold text-[#F59E0B]">
                          {progress.toFixed(0)}%
                        </span>
                      </div>
                      <Progress value={progress} className="h-3" />
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Total Saved</p>
                        <p className="font-semibold text-[#F59E0B]">
                          KSh {group.totalBalance.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Members</p>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4 text-gray-600" />
                          <span className="font-semibold">{group.memberCount}</span>
                        </div>
                      </div>
                    </div>

                    {/* Mock meeting info */}
                    <div className="flex items-center gap-2 text-sm text-gray-600 pt-2 border-t">
                      <MessageCircle className="w-4 h-4" />
                      <span>Next meeting: Sunday 4PM</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        /* Empty State */
        <Card className="border-2">
          <CardContent className="py-12">
            <div className="max-w-md mx-auto text-center">
              <div className="w-20 h-20 bg-[#F59E0B]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-10 h-10 text-[#F59E0B]" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Start Your First Group</h3>
              <p className="text-gray-600 mb-6">
                Create a savings circle with friends, family, or colleagues. Save together, achieve more.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  onClick={() => setShowCreateDialog(true)}
                  className="bg-[#F59E0B] hover:bg-[#f59e0b]/90 gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Create Group
                </Button>
                <Button variant="outline" className="border-2">
                  Join Existing Group
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Info Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-2 bg-gradient-to-br from-[#F59E0B]/5 to-[#FCD34D]/5 border-[#F59E0B]/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[#F59E0B] rounded-xl flex items-center justify-center flex-shrink-0">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h4 className="font-semibold mb-2">How Group Savings Work</h4>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>• Create or join a savings circle</li>
                  <li>• Set group goals and contribution amounts</li>
                  <li>• Members contribute via PayHero</li>
                  <li>• Track everyone's progress in real-time</li>
                  <li>• Vote on withdrawals and loans</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 bg-gradient-to-br from-[#10B981]/5 to-[#34D399]/5 border-[#10B981]/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[#10B981] rounded-xl flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h4 className="font-semibold mb-2">Benefits of Group Saving</h4>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>• Reach goals faster together</li>
                  <li>• Accountability and motivation</li>
                  <li>• Transparent contribution tracking</li>
                  <li>• Democratic decision-making</li>
                  <li>• Build community trust</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create Group Dialog */}
      {showCreateDialog && (
        <CreateChamaDialog
          accessToken={accessToken}
          onClose={() => setShowCreateDialog(false)}
          onSuccess={() => {
            setShowCreateDialog(false)
            loadGroups()
          }}
        />
      )}
    </div>
  )
}
