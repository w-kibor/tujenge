import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Badge } from './ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog'
import { Progress } from './ui/progress'
import { ArrowLeft, Plus, TrendingUp, Vote, Shield, Calendar, DollarSign, CheckCircle2, XCircle } from 'lucide-react'
import { SubscriptionManager } from './SubscriptionManager'
import { PaymentButton } from './PaymentButton'
import { PaymentStatus } from './PaymentStatus'
import { projectId } from '../utils/supabase/info'

interface ChamaDetailProps {
  chamaId: string
  accessToken: string
  onBack: () => void
}

export function ChamaDetail({ chamaId, accessToken, onBack }: ChamaDetailProps) {
  const [chama, setChama] = useState<any>(null)
  const [contributions, setContributions] = useState<any[]>([])
  const [votes, setVotes] = useState<any[]>([])
  const [analytics, setAnalytics] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  
  const [showContributeDialog, setShowContributeDialog] = useState(false)
  const [showVoteDialog, setShowVoteDialog] = useState(false)
  const [showSubscriptionDialog, setShowSubscriptionDialog] = useState(false)
  const [recentPaymentId, setRecentPaymentId] = useState<string | null>(null)

  const [contributeAmount, setContributeAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('mpesa')
  
  const [voteType, setVoteType] = useState('withdrawal')
  const [voteAmount, setVoteAmount] = useState('')
  const [voteReason, setVoteReason] = useState('')

  const loadChamaData = async () => {
    try {
      const [detailsRes, analyticsRes] = await Promise.all([
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-ad286400/chama/${chamaId}`, {
          headers: { 'Authorization': `Bearer ${accessToken}` },
        }),
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-ad286400/analytics/chama/${chamaId}`, {
          headers: { 'Authorization': `Bearer ${accessToken}` },
        }),
      ])

      const detailsData = await detailsRes.json()
      const analyticsData = await analyticsRes.json()

      if (detailsData.success) {
        setChama(detailsData.chama)
        setContributions(detailsData.contributions || [])
        setVotes(detailsData.votes || [])
      }

      if (analyticsData.success) {
        setAnalytics(analyticsData.analytics)
      }
    } catch (error) {
      console.error('Error loading chama data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadChamaData()
  }, [chamaId, accessToken])

  const handlePaymentSuccess = async (paymentId: string) => {
    setRecentPaymentId(paymentId)
    setShowContributeDialog(false)
    setContributeAmount('')
    
    // Reload chama data to reflect the new contribution
    await loadChamaData()
  }

  const handleCreateVote = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-ad286400/chama/${chamaId}/vote`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            type: voteType,
            amount: voteAmount,
            reason: voteReason,
          }),
        }
      )

      const data = await response.json()
      if (data.success) {
        setShowVoteDialog(false)
        setVoteAmount('')
        setVoteReason('')
        loadChamaData()
      }
    } catch (error) {
      console.error('Error creating vote:', error)
    }
  }

  const handleCastVote = async (voteId: string, approve: boolean) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-ad286400/chama/${chamaId}/vote/${voteId}/cast`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ approve }),
        }
      )

      const data = await response.json()
      if (data.success) {
        loadChamaData()
      }
    } catch (error) {
      console.error('Error casting vote:', error)
    }
  }

  if (loading || !chama) {
    return <div className="flex items-center justify-center py-12">Loading...</div>
  }

  const progress = chama.targetAmount > 0 ? (chama.totalBalance / chama.targetAmount) * 100 : 0

  return (
    <div>
      <Button variant="ghost" onClick={onBack} className="mb-4 gap-2">
        <ArrowLeft className="w-4 h-4" />
        Back to Chamas
      </Button>

      {/* Header */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="mb-2">{chama.name}</CardTitle>
              <CardDescription>{chama.description}</CardDescription>
            </div>
            {analytics && (
              <div className="flex items-center gap-2 bg-green-50 px-3 py-2 rounded-lg">
                <Shield className="w-5 h-5 text-green-600" />
                <div>
                  <div className="text-xs text-gray-600">Trust Score</div>
                  <div className="text-green-600">{analytics.avgTrustScore.toFixed(0)}%</div>
                </div>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm">Progress to Target</span>
                <span className="text-sm">{progress.toFixed(0)}%</span>
              </div>
              <Progress value={progress} className="h-3" />
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t">
              <div>
                <div className="text-xs text-gray-600 mb-1">Total Balance</div>
                <div className="text-green-600">KSh {chama.totalBalance.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-xs text-gray-600 mb-1">Target Amount</div>
                <div>KSh {chama.targetAmount.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-xs text-gray-600 mb-1">Members</div>
                <div>{chama.memberCount}</div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={() => setShowContributeDialog(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                Contribute
              </Button>
              <Button variant="outline" onClick={() => setShowVoteDialog(true)} className="gap-2">
                <Vote className="w-4 h-4" />
                New Vote
              </Button>
              <Button variant="outline" onClick={() => setShowSubscriptionDialog(true)} className="gap-2">
                <Calendar className="w-4 h-4" />
                Auto-Pay
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="contributions">
        <TabsList>
          <TabsTrigger value="contributions">Contributions</TabsTrigger>
          <TabsTrigger value="votes">Votes & Withdrawals</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="contributions">
          <Card>
            <CardHeader>
              <CardTitle>Member Contributions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {contributions.map((contrib) => (
                  <div key={contrib.userId} className="border-b pb-4 last:border-0">
                    <div className="flex items-center justify-between mb-2">
                      <span>Member</span>
                      <span className="text-green-600">
                        KSh {contrib.totalContributed.toLocaleString()}
                      </span>
                    </div>
                    <div className="space-y-2 mt-2 pl-4">
                      {contrib.contributions.map((c) => (
                        <div key={c.id} className="flex items-center justify-between text-sm text-gray-600">
                          <span>{new Date(c.timestamp).toLocaleDateString()}</span>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{c.paymentMethod}</Badge>
                            <span>KSh {c.amount.toLocaleString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="votes">
          <div className="space-y-4">
            {votes.map((vote) => (
              <Card key={vote.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="capitalize">{vote.type} Request</CardTitle>
                      <CardDescription>Amount: KSh {vote.amount.toLocaleString()}</CardDescription>
                    </div>
                    <Badge variant={
                      vote.status === 'approved' ? 'default' :
                      vote.status === 'rejected' ? 'destructive' :
                      'secondary'
                    }>
                      {vote.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm mb-4">{vote.reason}</p>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                    <span>Votes: {Object.keys(vote.votes).length}</span>
                    <span>•</span>
                    <span>Approvals: {Object.values(vote.votes).filter(v => v).length}</span>
                  </div>
                  {vote.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        onClick={() => handleCastVote(vote.id, true)}
                        className="gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Approve
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleCastVote(vote.id, false)}
                        className="gap-2"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
            {votes.length === 0 && (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Vote className="w-12 h-12 text-gray-400 mb-4" />
                  <p className="text-gray-600">No votes yet</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Group Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              {analytics && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="text-sm text-gray-600 mb-1">Average Trust Score</div>
                      <div className="text-green-600">{analytics.avgTrustScore.toFixed(0)}%</div>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="text-sm text-gray-600 mb-1">Contribution Rate</div>
                      <div className="text-blue-600">{analytics.contributionRate.toFixed(1)} per member</div>
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-4">Monthly Growth</h4>
                    <div className="space-y-2">
                      {Object.entries(analytics.monthlyGrowth).map(([month, amount]: [string, any]) => (
                        <div key={month} className="flex items-center justify-between">
                          <span className="text-sm">{month}</span>
                          <span className="text-green-600">KSh {amount.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Contribute Dialog */}
      <Dialog open={showContributeDialog} onOpenChange={setShowContributeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Make a Contribution</DialogTitle>
            <DialogDescription>Add funds to the chama via PayHero</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="amount">Amount (KSh)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="1000"
                value={contributeAmount}
                onChange={(e) => setContributeAmount(e.target.value)}
              />
            </div>
            
            {contributeAmount && (
              <PaymentButton
                amount={parseFloat(contributeAmount)}
                description={`Contribution to ${chama?.name || 'Chama'}`}
                orderId={`chama-${chamaId}-${Date.now()}`}
                paymentType="chama_contribution"
                metadata={{
                  userId: 'current-user-id', // This should come from auth context
                  chamaId: chamaId,
                }}
                onPaymentSuccess={handlePaymentSuccess}
                className="w-full"
              >
                Contribute via PayHero
              </PaymentButton>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Payment Status */}
      {recentPaymentId && (
        <div className="mt-4">
          <PaymentStatus
            paymentId={recentPaymentId}
            onStatusUpdate={(status) => {
              if (status === 'completed') {
                setRecentPaymentId(null) // Clear after successful payment
              }
            }}
          />
        </div>
      )}

      {/* Vote Dialog */}
      <Dialog open={showVoteDialog} onOpenChange={setShowVoteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Vote</DialogTitle>
            <DialogDescription>Propose a withdrawal or loan for group voting</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="voteType">Type</Label>
              <Select value={voteType} onValueChange={setVoteType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="withdrawal">Withdrawal</SelectItem>
                  <SelectItem value="loan">Loan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="voteAmount">Amount (KSh)</Label>
              <Input
                id="voteAmount"
                type="number"
                placeholder="5000"
                value={voteAmount}
                onChange={(e) => setVoteAmount(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="reason">Reason</Label>
              <Textarea
                id="reason"
                placeholder="Explain why you need this withdrawal/loan..."
                value={voteReason}
                onChange={(e) => setVoteReason(e.target.value)}
              />
            </div>
            <Button onClick={handleCreateVote} className="w-full">
              Create Vote
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Subscription Dialog */}
      {showSubscriptionDialog && (
        <SubscriptionManager
          chamaId={chamaId}
          accessToken={accessToken}
          onClose={() => setShowSubscriptionDialog(false)}
        />
      )}
    </div>
  )
}
