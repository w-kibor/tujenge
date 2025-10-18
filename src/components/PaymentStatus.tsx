import { useState, useEffect } from 'react'
import { Card, CardContent } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { CheckCircle, XCircle, Clock, RefreshCw } from 'lucide-react'
// import { verifyPayment } from '../utils/payhero/api' // Disabled - using SDK approach

interface PaymentStatusProps {
  paymentId: string
  onStatusUpdate?: (status: string) => void
  className?: string
}

export function PaymentStatus({ 
  paymentId, 
  onStatusUpdate,
  className = '' 
}: PaymentStatusProps) {
  const [status, setStatus] = useState<'pending' | 'completed' | 'failed' | 'cancelled'>('pending')
  const [isLoading, setIsLoading] = useState(false)
  const [lastChecked, setLastChecked] = useState<Date | null>(null)

  const checkPaymentStatus = async () => {
    if (!paymentId) return

    setIsLoading(true)
    try {
      // For now, simulate status checking since we're using SDK approach
      // In a real implementation, you would check payment status via webhooks or API
      console.log('Checking payment status for:', paymentId)
      
      // Simulate status check - in real implementation, this would be replaced
      // with actual status verification via webhooks or API calls
      setTimeout(() => {
        // For demo purposes, assume payment is completed after 5 seconds
        if (status === 'pending') {
          setStatus('completed')
          onStatusUpdate?.('completed')
        }
        setIsLoading(false)
        setLastChecked(new Date())
      }, 2000)
      
    } catch (error) {
      console.error('Error checking payment status:', error)
      setIsLoading(false)
      setLastChecked(new Date())
    }
  }

  useEffect(() => {
    // Check status immediately when component mounts
    checkPaymentStatus()

    // Set up polling for pending payments
    if (status === 'pending') {
      const interval = setInterval(checkPaymentStatus, 10000) // Check every 10 seconds
      return () => clearInterval(interval)
    }
  }, [paymentId, status])

  const getStatusIcon = () => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'failed':
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-500" />
      case 'pending':
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'completed':
        return 'bg-green-50 text-green-700 border-green-200'
      case 'failed':
      case 'cancelled':
        return 'bg-red-50 text-red-700 border-red-200'
      case 'pending':
      default:
        return 'bg-yellow-50 text-yellow-700 border-yellow-200'
    }
  }

  const getStatusText = () => {
    switch (status) {
      case 'completed':
        return 'Payment Completed'
      case 'failed':
        return 'Payment Failed'
      case 'cancelled':
        return 'Payment Cancelled'
      case 'pending':
      default:
        return 'Payment Pending'
    }
  }

  return (
    <Card className={className}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {getStatusIcon()}
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">{getStatusText()}</span>
                <Badge className={getStatusColor()}>
                  {status.toUpperCase()}
                </Badge>
              </div>
              {lastChecked && (
                <p className="text-xs text-gray-500">
                  Last checked: {lastChecked.toLocaleTimeString()}
                </p>
              )}
            </div>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={checkPaymentStatus}
            disabled={isLoading || status === 'completed'}
          >
            {isLoading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
