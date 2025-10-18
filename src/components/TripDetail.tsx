import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Badge } from './ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog'
import { Progress } from './ui/progress'
import { Switch } from './ui/switch'
import { ArrowLeft, Plus, MapPin, Calendar, DollarSign, Users, CheckCircle2, XCircle } from 'lucide-react'
import { PaymentButton } from './PaymentButton'
import { PaymentStatus } from './PaymentStatus'
import { projectId } from '../utils/supabase/info'

interface TripDetailProps {
  tripId: string
  accessToken: string
  onBack: () => void
}

export function TripDetail({ tripId, accessToken, onBack }: TripDetailProps) {
  const [trip, setTrip] = useState<any>(null)
  const [payments, setPayments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [showPayDialog, setShowPayDialog] = useState(false)
  const [payAmount, setPayAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('mpesa')
  const [isPartialPayment, setIsPartialPayment] = useState(false)
  const [recentPaymentId, setRecentPaymentId] = useState<string | null>(null)

  const loadTripData = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-ad286400/trip/${tripId}`,
        {
          headers: { 'Authorization': `Bearer ${accessToken}` },
        }
      )

      const data = await response.json()
      if (data.success) {
        setTrip(data.trip)
        setPayments(data.payments || [])
        setPayAmount(data.trip.perPersonCost.toString())
      }
    } catch (error) {
      console.error('Error loading trip data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTripData()
  }, [tripId, accessToken])

  const handlePaymentSuccess = async (paymentId: string) => {
    setRecentPaymentId(paymentId)
    setShowPayDialog(false)
    setPayAmount(trip.perPersonCost.toString())
    setIsPartialPayment(false)
    
    // Reload trip data to reflect the new payment
    await loadTripData()
  }

  if (loading || !trip) {
    return <div className="flex items-center justify-center py-12">Loading...</div>
  }

  const progress = trip.totalCost > 0 ? (trip.totalCollected / trip.totalCost) * 100 : 0
  const isPast = new Date(trip.tripDate) < new Date()

  // Group payments by user
  const paymentsByUser = payments.reduce((acc, payment) => {
    if (!acc[payment.userId]) {
      acc[payment.userId] = []
    }
    acc[payment.userId].push(payment)
    return acc
  }, {})

  return (
    <div>
      <Button variant="ghost" onClick={onBack} className="mb-4 gap-2">
        <ArrowLeft className="w-4 h-4" />
        Back to Trips
      </Button>

      {/* Header */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="mb-2">{trip.name}</CardTitle>
              <CardDescription>{trip.description}</CardDescription>
            </div>
            <Badge variant={isPast ? 'outline' : 'default'}>
              {isPast ? 'Past Trip' : 'Upcoming Trip'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-gray-400" />
                <div>
                  <div className="text-xs text-gray-600">Destination</div>
                  <div>{trip.destination}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-gray-400" />
                <div>
                  <div className="text-xs text-gray-600">Trip Date</div>
                  <div>{new Date(trip.tripDate).toLocaleDateString()}</div>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm">Payment Collection Progress</span>
                <span className="text-sm">{progress.toFixed(0)}%</span>
              </div>
              <Progress value={progress} className="h-3" />
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t">
              <div>
                <div className="text-xs text-gray-600 mb-1">Total Cost</div>
                <div>KSh {trip.totalCost.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-xs text-gray-600 mb-1">Collected</div>
                <div className="text-blue-600">KSh {trip.totalCollected.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-xs text-gray-600 mb-1">Per Person</div>
                <div>KSh {trip.perPersonCost.toLocaleString()}</div>
              </div>
            </div>

            {!isPast && (
              <Button onClick={() => setShowPayDialog(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                Make Payment
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Payment Tracking */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Payment Tracking
          </CardTitle>
          <CardDescription>
            {trip.participantCount} people have paid • {payments.length} total payments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(paymentsByUser).map(([userId, userPayments]: [string, any]) => {
              const totalPaid = userPayments.reduce((sum, p) => sum + p.amount, 0)
              const hasPaidFull = totalPaid >= trip.perPersonCost

              return (
                <div key={userId} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white">
                        {userId.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div>Participant</div>
                        <div className="text-xs text-gray-600">{userPayments.length} payment(s)</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-blue-600">
                        KSh {totalPaid.toLocaleString()}
                      </div>
                      {hasPaidFull ? (
                        <Badge variant="default" className="gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Paid
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="gap-1">
                          <XCircle className="w-3 h-3" />
                          Partial
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 pl-10">
                    {userPayments.map((payment) => (
                      <div key={payment.id} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2 text-gray-600">
                          <span>{new Date(payment.timestamp).toLocaleDateString()}</span>
                          <Badge variant="outline" className="text-xs">
                            {payment.paymentMethod}
                          </Badge>
                        </div>
                        <span>KSh {payment.amount.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}

            {payments.length === 0 && (
              <div className="text-center py-8 text-gray-600">
                No payments yet. Be the first to pay!
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Payment Dialog */}
      <Dialog open={showPayDialog} onOpenChange={setShowPayDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Make a Payment</DialogTitle>
            <DialogDescription>Pay for your trip via PayHero</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <span className="text-sm">Amount per person</span>
              <span className="text-blue-600">
                KSh {trip.perPersonCost.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Switch
                  checked={isPartialPayment}
                  onCheckedChange={setIsPartialPayment}
                  id="partial"
                />
                <Label htmlFor="partial">Partial Payment</Label>
              </div>
            </div>

            <div>
              <Label htmlFor="payAmount">Amount (KSh)</Label>
              <Input
                id="payAmount"
                type="number"
                placeholder="1000"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                disabled={!isPartialPayment}
              />
              {!isPartialPayment && (
                <p className="text-xs text-gray-600 mt-1">
                  Full amount will be charged
                </p>
              )}
            </div>

            {payAmount && (
              <PaymentButton
                amount={parseFloat(payAmount)}
                description={`Trip payment for ${trip.destination}`}
                orderId={`trip-${tripId}-${Date.now()}`}
                paymentType="trip_payment"
                metadata={{
                  userId: 'current-user-id', // This should come from auth context
                  tripId: tripId,
                }}
                onPaymentSuccess={handlePaymentSuccess}
                className="w-full"
              >
                Pay via PayHero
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
    </div>
  )
}
