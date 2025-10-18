// PayHero SDK Integration
// This uses the official PayHero JavaScript SDK instead of direct API calls

declare global {
  interface Window {
    PayHero: {
      init: (config: PayHeroConfig) => void
    }
  }
}

export interface PayHeroConfig {
  paymentUrl: string
  width?: string
  height?: string
  containerId: string
  channelID: number
  amount: number
  phone?: string
  name?: string
  reference?: string
  buttonName?: string
  buttonColor?: string
  successUrl?: string | null
  failedUrl?: string | null
  callbackUrl?: string | null
}

export interface PayHeroPaymentResult {
  paymentSuccess: boolean
  transactionId?: string
  amount?: number
  phone?: string
  reference?: string
  timestamp?: string
}

class PayHeroSDK {
  private isLoaded = false
  private loadPromise: Promise<void> | null = null

  // Load the PayHero SDK
  private async loadSDK(): Promise<void> {
    if (this.isLoaded) return Promise.resolve()
    if (this.loadPromise) return this.loadPromise

    this.loadPromise = new Promise((resolve, reject) => {
      // Check if already loaded
      if (window.PayHero) {
        this.isLoaded = true
        resolve()
        return
      }

      // Create script element
      const script = document.createElement('script')
      script.src = 'https://applet.payherokenya.com/cdn/button_sdk.js?v=3.1'
      script.async = true
      
      script.onload = () => {
        this.isLoaded = true
        resolve()
      }
      
      script.onerror = () => {
        reject(new Error('Failed to load PayHero SDK'))
      }

      document.head.appendChild(script)
    })

    return this.loadPromise
  }

  // Initialize PayHero payment
  async initPayment(config: PayHeroConfig): Promise<void> {
    try {
      await this.loadSDK()
      
      if (!window.PayHero) {
        throw new Error('PayHero SDK not available')
      }

      // Initialize PayHero with the provided configuration
      window.PayHero.init(config)
    } catch (error) {
      console.error('PayHero initialization error:', error)
      throw error
    }
  }

  // Create a payment configuration for Tujenge
  createPaymentConfig(
    amount: number,
    description: string,
    orderId: string,
    phoneNumber?: string,
    customerName?: string,
    onSuccess?: (result: PayHeroPaymentResult) => void,
    onFailure?: (error: any) => void
  ): PayHeroConfig {
    return {
      paymentUrl: "https://app.payhero.co.ke/lipwa/3443", // Replace with your actual Lipwa link
      width: "100%",
      height: "100%",
      containerId: `payhero-${orderId}`, // Unique container ID
      channelID: 3898, // Replace with your actual Channel ID
      amount: amount,
      phone: phoneNumber,
      name: customerName,
      reference: orderId,
      buttonName: `Pay KSh ${amount.toLocaleString()}`,
      buttonColor: "#00a884", // Tujenge brand color
      successUrl: `${window.location.origin}/dashboard?payment=success`,
      failedUrl: `${window.location.origin}/dashboard?payment=failed`,
      callbackUrl: `${window.location.origin}/api/payhero/webhook`
    }
  }

  // Set up payment event listeners
  setupEventListeners(
    onSuccess?: (result: PayHeroPaymentResult) => void,
    onFailure?: (error: any) => void
  ) {
    const handleMessage = (event: MessageEvent) => {
      if (event.data.paymentSuccess) {
        console.log("Payment Successful:", event.data)
        onSuccess?.(event.data)
      } else {
        console.log("Payment Failed:", event.data)
        onFailure?.(event.data)
      }
    }

    window.addEventListener('message', handleMessage)

    // Return cleanup function
    return () => {
      window.removeEventListener('message', handleMessage)
    }
  }
}

// Export singleton instance
export const payHeroSDK = new PayHeroSDK()

// Export helper functions
export const createPayHeroPayment = async (
  amount: number,
  description: string,
  orderId: string,
  phoneNumber?: string,
  customerName?: string,
  onSuccess?: (result: PayHeroPaymentResult) => void,
  onFailure?: (error: any) => void
) => {
  try {
    const config = payHeroSDK.createPaymentConfig(
      amount,
      description,
      orderId,
      phoneNumber,
      customerName,
      onSuccess,
      onFailure
    )

    await payHeroSDK.initPayment(config)
    
    // Set up event listeners
    const cleanup = payHeroSDK.setupEventListeners(onSuccess, onFailure)
    
    return { success: true, cleanup }
  } catch (error) {
    console.error('PayHero payment creation failed:', error)
    return { success: false, error }
  }
}
