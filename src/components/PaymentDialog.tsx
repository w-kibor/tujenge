import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Card, CardContent } from './ui/card'
import { Badge } from './ui/badge'
import { CreditCard, Smartphone, Building2, Loader2 } from 'lucide-react'
import { createPayHeroPayment } from '../utils/payhero/sdk'
import type { PayHeroPaymentResult } from '../utils/payhero/sdk'

interface PaymentDialogProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (paymentId: string) => void
  amount: number
  description: string
  orderId: string
  paymentType: 'personal_savings' | 'chama_contribution' | 'trip_payment'
  metadata?: {
    userId: string
    goalId?: string
    chamaId?: string
    tripId?: string
  }
}

export function PaymentDialog({
  isOpen,
  onClose,
  onSuccess,
  amount,
  description,
  orderId,
  paymentType,
  metadata = { userId: '' }
}: PaymentDialogProps) {
  const [paymentMethod, setPaymentMethod] = useState<'mpesa' | 'card' | 'bank'>('mpesa')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [email, setEmail] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState('')

  const handlePayment = async () => {
    if (!phoneNumber && paymentMethod === 'mpesa') {
      setError('Phone number is required for M-Pesa payments')
      return
    }

    if (!email && paymentMethod === 'card') {
      setError('Email is required for card payments')
      return
    }

    setIsProcessing(true)
    setError('')

    try {
      const result = await createPayHeroPayment(
        amount,
        description,
        orderId,
        paymentMethod === 'mpesa' ? phoneNumber : undefined,
        'Tujenge User', // You can get this from user context
        (paymentResult: PayHeroPaymentResult) => {
          console.log('Payment successful:', paymentResult)
          onSuccess(paymentResult.transactionId || orderId)
          onClose()
        },
        (error: any) => {
          console.error('Payment failed:', error)
          setError('Payment failed. Please try again.')
          setIsProcessing(false)
        }
      )

      if (!result.success) {
        setError(result.error || 'Failed to initialize payment')
        setIsProcessing(false)
      }
      // If successful, the payment will be handled by the PayHero SDK
      // and the success/failure callbacks will be called
    } catch (error) {
      console.error('Payment error:', error)
      setError('An unexpected error occurred')
      setIsProcessing(false)
    }
  }

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'mpesa':
        return <Smartphone className="h-5 w-5" />
      case 'card':
        return <CreditCard className="h-5 w-5" />
      case 'bank':
        return <Building2 className="h-5 w-5" />
      default:
        return null
    }
  }

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case 'mpesa':
        return 'M-Pesa'
      case 'card':
        return 'Card Payment'
      case 'bank':
        return 'Bank Transfer'
      default:
        return method
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Complete Payment</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Payment Summary */}
          <Card>
            <CardContent className="p-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Amount</span>
                  <span className="font-semibold text-lg">KSh {amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Description</span>
                  <span className="text-sm">{description}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Order ID</span>
                  <Badge variant="outline" className="text-xs">
                    {orderId}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Method Selection */}
          <div className="space-y-4">
            <Label htmlFor="payment-method">Payment Method</Label>
            <Select value={paymentMethod} onValueChange={(value: 'mpesa' | 'card' | 'bank') => setPaymentMethod(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select payment method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mpesa">
                  <div className="flex items-center gap-2">
                    {getPaymentMethodIcon('mpesa')}
                    <span>{getPaymentMethodLabel('mpesa')}</span>
                  </div>
                </SelectItem>
                <SelectItem value="card">
                  <div className="flex items-center gap-2">
                    {getPaymentMethodIcon('card')}
                    <span>{getPaymentMethodLabel('card')}</span>
                  </div>
                </SelectItem>
                <SelectItem value="bank">
                  <div className="flex items-center gap-2">
                    {getPaymentMethodIcon('bank')}
                    <span>{getPaymentMethodLabel('bank')}</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Phone Number for M-Pesa */}
          {paymentMethod === 'mpesa' && (
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="07XXXXXXXX"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full"
              />
              <p className="text-xs text-gray-500">
                Enter your M-Pesa registered phone number
              </p>
            </div>
          )}

          {/* Email for Card Payments */}
          {paymentMethod === 'card' && (
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full"
              />
              <p className="text-xs text-gray-500">
                Enter your email for payment confirmation
              </p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              onClick={handlePayment}
              disabled={isProcessing}
              className="flex-1"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                `Pay KSh ${amount.toLocaleString()}`
              )}
            </Button>
          </div>

          {/* PayHero SDK Container */}
          <div id={`payhero-${orderId}`} className="w-full mt-4">
            {/* PayHero button will be rendered here */}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
