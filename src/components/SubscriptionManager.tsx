import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Calendar, Plus, Trash2, Clock } from 'lucide-react'
import { projectId } from '../utils/supabase/info'

interface SubscriptionManagerProps {
  chamaId: string
  accessToken: string
  onClose: () => void
}

export function SubscriptionManager({ chamaId, accessToken, onClose }: SubscriptionManagerProps) {
  const [subscriptions, setSubscriptions] = useState<any[]>([])
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [loading, setLoading] = useState(true)

  const [amount, setAmount] = useState('')
  const [frequency, setFrequency] = useState('monthly')
  const [startDate, setStartDate] = useState('')

  const loadSubscriptions = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-ad286400/subscription/list`,
        {
          headers: { 'Authorization': `Bearer ${accessToken}` },
        }
      )

      const data = await response.json()
      if (data.success) {
        // Filter for this chama
        const chamaSubscriptions = data.subscriptions.filter(s => s.chamaId === chamaId)
        setSubscriptions(chamaSubscriptions)
      }
    } catch (error) {
      console.error('Error loading subscriptions:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSubscriptions()
  }, [accessToken, chamaId])

  const handleCreateSubscription = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-ad286400/subscription/create`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            chamaId,
            amount,
            frequency,
            startDate,
          }),
        }
      )

      const data = await response.json()
      if (data.success) {
        setShowCreateForm(false)
        setAmount('')
        setStartDate('')
        loadSubscriptions()
      }
    } catch (error) {
      console.error('Error creating subscription:', error)
    }
  }

  const handleCancelSubscription = async (subscriptionId: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-ad286400/subscription/${subscriptionId}`,
        {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${accessToken}` },
        }
      )

      const data = await response.json()
      if (data.success) {
        loadSubscriptions()
      }
    } catch (error) {
      console.error('Error cancelling subscription:', error)
    }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Auto-Payment Subscriptions
          </DialogTitle>
          <DialogDescription>
            Set up automatic contributions on scheduled dates
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Existing Subscriptions */}
          {subscriptions.length > 0 && (
            <div className="space-y-3">
              <h4>Active Subscriptions</h4>
              {subscriptions.map((sub) => (
                <Card key={sub.id}>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span>KSh {sub.amount.toLocaleString()}</span>
                          <Badge variant={sub.status === 'active' ? 'default' : 'outline'}>
                            {sub.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {sub.frequency}
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Next: {new Date(sub.nextDate).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCancelSubscription(sub.id)}
                        disabled={sub.status !== 'active'}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Create New Subscription */}
          {showCreateForm ? (
            <Card>
              <CardHeader>
                <CardTitle>New Subscription</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="subAmount">Amount (KSh)</Label>
                  <Input
                    id="subAmount"
                    type="number"
                    placeholder="1000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="subFrequency">Frequency</Label>
                  <Select value={frequency} onValueChange={setFrequency}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="subStartDate">Start Date</Label>
                  <Input
                    id="subStartDate"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowCreateForm(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleCreateSubscription} className="flex-1">
                    Create Subscription
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Button onClick={() => setShowCreateForm(true)} variant="outline" className="w-full gap-2">
              <Plus className="w-4 h-4" />
              Add New Subscription
            </Button>
          )}

          {subscriptions.length === 0 && !showCreateForm && (
            <div className="text-center py-8 text-gray-600">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p>No subscriptions yet</p>
              <p className="text-sm mt-1">
                Set up automatic payments to never miss a contribution
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
