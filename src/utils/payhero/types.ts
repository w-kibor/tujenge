// PayHero API Types and Interfaces

export interface PayHeroInvoice {
  id?: string
  currency: string
  price: number
  orderId: string
  notificationUrl?: string
  redirectUrl?: string
  token?: string
  email?: string
  phone?: string
  description?: string
  metadata?: Record<string, any>
}

export interface PayHeroPayment {
  id: string
  invoiceId: string
  amount: number
  currency: string
  status: 'pending' | 'completed' | 'failed' | 'cancelled'
  paymentMethod: string
  transactionId?: string
  createdAt: string
  updatedAt: string
  metadata?: Record<string, any>
}

export interface PayHeroWebhookPayload {
  event: string
  data: {
    invoiceId: string
    paymentId: string
    status: string
    amount: number
    currency: string
    paymentMethod: string
    transactionId?: string
    timestamp: string
  }
}

export interface PayHeroCustomer {
  id?: string
  email: string
  phone?: string
  name?: string
  metadata?: Record<string, any>
}

export interface PayHeroResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// Tujenge-specific payment types
export interface TujengePaymentRequest {
  amount: number
  paymentMethod: 'mpesa' | 'card' | 'bank'
  phoneNumber?: string // Required for M-Pesa
  email?: string
  description: string
  orderId: string
  redirectUrl?: string
  metadata?: {
    userId: string
    type: 'personal_savings' | 'chama_contribution' | 'trip_payment'
    goalId?: string
    chamaId?: string
    tripId?: string
  }
}

export interface TujengePaymentResponse {
  success: boolean
  paymentId?: string
  invoiceId?: string
  checkoutUrl?: string
  error?: string
  message?: string
}
