import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { kv } from '../kv_store'

const app = new Hono()

app.use('*', cors())

// PayHero webhook handler
app.post('/payhero/webhook', async (c) => {
  try {
    const payload = await c.req.json()
    const signature = c.req.header('x-payhero-signature') || ''
    
    // Verify webhook signature (implement based on PayHero's requirements)
    // For now, we'll skip verification in development
    if (process.env.NODE_ENV === 'production' && !verifyWebhookSignature(payload, signature)) {
      return c.json({ error: 'Invalid signature' }, 401)
    }

    const { event, data } = payload

    switch (event) {
      case 'payment.completed':
        await handlePaymentCompleted(data)
        break
      case 'payment.failed':
        await handlePaymentFailed(data)
        break
      case 'payment.cancelled':
        await handlePaymentCancelled(data)
        break
      default:
        console.log(`Unhandled PayHero webhook event: ${event}`)
    }

    return c.json({ success: true })
  } catch (error) {
    console.error('PayHero webhook error:', error)
    return c.json({ error: 'Webhook processing failed' }, 500)
  }
})

// Verify webhook signature
function verifyWebhookSignature(payload: any, signature: string): boolean {
  // Implement PayHero's signature verification
  // This is a placeholder - implement based on PayHero's documentation
  return true
}

// Handle successful payment
async function handlePaymentCompleted(data: any) {
  console.log('Payment completed:', data)
  
  const { invoiceId, paymentId, amount, currency, paymentMethod, transactionId, metadata } = data
  
  // Update payment status in your database
  if (metadata?.chamaId) {
    await updateChamaContribution(metadata.chamaId, amount, paymentId, transactionId)
  }
  
  if (metadata?.goalId) {
    await updatePersonalSavings(metadata.goalId, amount, paymentId, transactionId)
  }
  
  if (metadata?.tripId) {
    await updateTripPayment(metadata.tripId, amount, paymentId, transactionId)
  }
}

// Handle failed payment
async function handlePaymentFailed(data: any) {
  console.log('Payment failed:', data)
  // Handle failed payment logic
}

// Handle cancelled payment
async function handlePaymentCancelled(data: any) {
  console.log('Payment cancelled:', data)
  // Handle cancelled payment logic
}

// Update chama contribution
async function updateChamaContribution(chamaId: string, amount: number, paymentId: string, transactionId?: string) {
  try {
    // Get current chama data
    const chama = await kv.get(`chama:${chamaId}`)
    if (!chama) return

    // Update chama balance
    chama.totalBalance += amount
    await kv.set(`chama:${chamaId}`, chama)

    // Add contribution record
    const contribution = {
      id: paymentId,
      amount,
      paymentMethod: 'payhero',
      transactionId,
      timestamp: new Date().toISOString(),
      status: 'completed',
    }

    // Store contribution (you might want to store this differently based on your data structure)
    const contributions = await kv.get(`chama:${chamaId}:contributions`) || []
    contributions.push(contribution)
    await kv.set(`chama:${chamaId}:contributions`, contributions)

    console.log(`Updated chama ${chamaId} with contribution of ${amount}`)
  } catch (error) {
    console.error('Error updating chama contribution:', error)
  }
}

// Update personal savings
async function updatePersonalSavings(goalId: string, amount: number, paymentId: string, transactionId?: string) {
  try {
    // Get current savings goal
    const goal = await kv.get(`savings-goal:${goalId}`)
    if (!goal) return

    // Update goal progress
    goal.currentAmount += amount
    goal.lastContribution = {
      amount,
      paymentId,
      transactionId,
      timestamp: new Date().toISOString(),
    }

    await kv.set(`savings-goal:${goalId}`, goal)

    console.log(`Updated savings goal ${goalId} with contribution of ${amount}`)
  } catch (error) {
    console.error('Error updating personal savings:', error)
  }
}

// Update trip payment
async function updateTripPayment(tripId: string, amount: number, paymentId: string, transactionId?: string) {
  try {
    // Get current trip data
    const trip = await kv.get(`trip:${tripId}`)
    if (!trip) return

    // Update trip totals
    trip.totalCollected += amount
    await kv.set(`trip:${tripId}`, trip)

    // Add payment record
    const payment = {
      id: paymentId,
      amount,
      paymentMethod: 'payhero',
      transactionId,
      timestamp: new Date().toISOString(),
      status: 'completed',
    }

    const payments = await kv.get(`trip:${tripId}:payments`) || []
    payments.push(payment)
    await kv.set(`trip:${tripId}:payments`, payments)

    console.log(`Updated trip ${tripId} with payment of ${amount}`)
  } catch (error) {
    console.error('Error updating trip payment:', error)
  }
}

export default app
