import { useState } from 'react'
import { Button } from './ui/button'
import { PaymentDialog } from './PaymentDialog'
import type { TujengePaymentRequest } from '../utils/payhero/types'

interface PaymentButtonProps {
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
  onPaymentSuccess?: (paymentId: string) => void
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link' | 'destructive'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  className?: string
  children?: React.ReactNode
}

export function PaymentButton({
  amount,
  description,
  orderId,
  paymentType,
  metadata = { userId: '' },
  onPaymentSuccess,
  variant = 'default',
  size = 'default',
  className = '',
  children
}: PaymentButtonProps) {
  const [showPaymentDialog, setShowPaymentDialog] = useState(false)

  const handlePaymentSuccess = (paymentId: string) => {
    setShowPaymentDialog(false)
    onPaymentSuccess?.(paymentId)
  }

  return (
    <>
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={() => setShowPaymentDialog(true)}
      >
        {children || `Pay KSh ${amount.toLocaleString()}`}
      </Button>

      <PaymentDialog
        isOpen={showPaymentDialog}
        onClose={() => setShowPaymentDialog(false)}
        onSuccess={handlePaymentSuccess}
        amount={amount}
        description={description}
        orderId={orderId}
        paymentType={paymentType}
        metadata={metadata}
      />
    </>
  )
}
