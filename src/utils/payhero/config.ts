// PayHero API Configuration
export const PAYHERO_CONFIG = {
  API_URL: import.meta.env.VITE_PAYHERO_API_URL || 'https://pay.hero.io/api',
  API_USERNAME: import.meta.env.VITE_PAYHERO_API_USERNAME,
  API_PASSWORD: import.meta.env.VITE_PAYHERO_API_PASSWORD,
  WEBHOOK_SECRET: import.meta.env.VITE_PAYHERO_WEBHOOK_SECRET,
}

// Generate Basic Auth token for PayHero API
export const getPayHeroAuthToken = (): string => {
  if (!PAYHERO_CONFIG.API_USERNAME || !PAYHERO_CONFIG.API_PASSWORD) {
    throw new Error('PayHero API credentials not configured')
  }
  
  const credentials = `${PAYHERO_CONFIG.API_USERNAME}:${PAYHERO_CONFIG.API_PASSWORD}`
  const encodedCredentials = btoa(credentials)
  return `Basic ${encodedCredentials}`
}

// PayHero API endpoints
export const PAYHERO_ENDPOINTS = {
  INVOICES: '/invoices',
  PAYMENTS: '/payments',
  WEBHOOKS: '/webhooks',
  CUSTOMERS: '/customers',
} as const

// Payment methods supported by PayHero
export const PAYMENT_METHODS = {
  MPESA: 'mpesa',
  CARD: 'card',
  BANK: 'bank',
} as const

// Currency configuration
export const CURRENCY = 'KES' // Kenyan Shilling
