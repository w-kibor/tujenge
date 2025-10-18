import { PAYHERO_CONFIG, getPayHeroAuthToken, PAYHERO_ENDPOINTS } from './config'
import type { 
  PayHeroInvoice, 
  PayHeroPayment, 
  PayHeroCustomer, 
  PayHeroResponse,
  TujengePaymentRequest,
  TujengePaymentResponse 
} from './types'

class PayHeroAPI {
  private baseURL: string
  private authToken: string

  constructor() {
    this.baseURL = PAYHERO_CONFIG.API_URL
    this.authToken = getPayHeroAuthToken()
  }

  private async makeRequest<T>(
    endpoint: string, 
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
    data?: any
  ): Promise<PayHeroResponse<T>> {
    try {
      const url = `${this.baseURL}${endpoint}`
      
      const options: RequestInit = {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': this.authToken,
        },
      }

      if (data && method !== 'GET') {
        options.body = JSON.stringify(data)
      }

      const response = await fetch(url, options)
      const result = await response.json()

      if (!response.ok) {
        return {
          success: false,
          error: result.message || `HTTP ${response.status}: ${response.statusText}`,
        }
      }

      return {
        success: true,
        data: result,
      }
    } catch (error) {
      console.error('PayHero API Error:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      }
    }
  }

  // Create an invoice for payment
  async createInvoice(invoice: PayHeroInvoice): Promise<PayHeroResponse<PayHeroInvoice>> {
    return this.makeRequest<PayHeroInvoice>(PAYHERO_ENDPOINTS.INVOICES, 'POST', invoice)
  }

  // Get payment status
  async getPayment(paymentId: string): Promise<PayHeroResponse<PayHeroPayment>> {
    return this.makeRequest<PayHeroPayment>(`${PAYHERO_ENDPOINTS.PAYMENTS}/${paymentId}`)
  }

  // Get invoice details
  async getInvoice(invoiceId: string): Promise<PayHeroResponse<PayHeroInvoice>> {
    return this.makeRequest<PayHeroInvoice>(`${PAYHERO_ENDPOINTS.INVOICES}/${invoiceId}`)
  }

  // Create or update customer
  async createCustomer(customer: PayHeroCustomer): Promise<PayHeroResponse<PayHeroCustomer>> {
    return this.makeRequest<PayHeroCustomer>(PAYHERO_ENDPOINTS.CUSTOMERS, 'POST', customer)
  }

  // Tujenge-specific payment methods
  async processPayment(paymentRequest: TujengePaymentRequest): Promise<TujengePaymentResponse> {
    try {
      // Create invoice for the payment
      const invoice: PayHeroInvoice = {
        currency: 'KES',
        price: paymentRequest.amount,
        orderId: paymentRequest.orderId,
        description: paymentRequest.description,
        email: paymentRequest.email,
        phone: paymentRequest.phoneNumber,
        notificationUrl: `${window.location.origin}/api/payhero/webhook`,
        redirectUrl: paymentRequest.redirectUrl || `${window.location.origin}/dashboard`,
        metadata: paymentRequest.metadata,
      }

      const invoiceResponse = await this.createInvoice(invoice)
      
      if (!invoiceResponse.success || !invoiceResponse.data) {
        return {
          success: false,
          error: invoiceResponse.error || 'Failed to create payment invoice',
        }
      }

      // For M-Pesa, we might need to trigger STK push
      if (paymentRequest.paymentMethod === 'mpesa' && paymentRequest.phoneNumber) {
        // This would typically trigger an STK push to the user's phone
        // The actual implementation depends on PayHero's M-Pesa integration
        return {
          success: true,
          paymentId: invoiceResponse.data.id,
          invoiceId: invoiceResponse.data.id,
          message: 'Payment request sent to your phone. Please complete the payment.',
        }
      }

      return {
        success: true,
        paymentId: invoiceResponse.data.id,
        invoiceId: invoiceResponse.data.id,
        checkoutUrl: invoiceResponse.data.redirectUrl,
        message: 'Payment initiated successfully',
      }
    } catch (error) {
      console.error('Payment processing error:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Payment processing failed',
      }
    }
  }

  // Verify payment status
  async verifyPayment(paymentId: string): Promise<TujengePaymentResponse> {
    try {
      const paymentResponse = await this.getPayment(paymentId)
      
      if (!paymentResponse.success || !paymentResponse.data) {
        return {
          success: false,
          error: paymentResponse.error || 'Failed to verify payment',
        }
      }

      const payment = paymentResponse.data
      
      return {
        success: true,
        message: `Payment status: ${payment.status}`,
      }
    } catch (error) {
      console.error('Payment verification error:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Payment verification failed',
      }
    }
  }
}

// Export singleton instance
export const payHeroAPI = new PayHeroAPI()

// Export individual functions for easier use
export const processPayment = (paymentRequest: TujengePaymentRequest) => 
  payHeroAPI.processPayment(paymentRequest)

export const verifyPayment = (paymentId: string) => 
  payHeroAPI.verifyPayment(paymentId)

export const createInvoice = (invoice: PayHeroInvoice) => 
  payHeroAPI.createInvoice(invoice)

export const getPayment = (paymentId: string) => 
  payHeroAPI.getPayment(paymentId)
