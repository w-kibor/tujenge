import { Hono } from 'npm:hono'
import { cors } from 'npm:hono/cors'
import { logger } from 'npm:hono/logger'
import { createClient } from 'npm:@supabase/supabase-js'
import * as kv from './kv_store.tsx'

const app = new Hono()

app.use('*', cors())
app.use('*', logger(console.log))

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
)

// ============ AUTH ROUTES ============

app.post('/make-server-ad286400/auth/signup', async (c) => {
  try {
    const { email, password, name } = await c.req.json()

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      email_confirm: true, // Auto-confirm since email server not configured
    })

    if (error) throw error

    // Store user data in kv store
    await kv.set(`user:${data.user.id}`, {
      id: data.user.id,
      email,
      name,
      trustScore: 100,
      createdAt: new Date().toISOString(),
    })

    return c.json({ success: true, user: data.user })
  } catch (error) {
    console.log('Error during signup:', error)
    return c.json({ success: false, error: error.message }, 400)
  }
})

// ============ CHAMA ROUTES ============

app.post('/make-server-ad286400/chama/create', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    if (!user) return c.json({ error: 'Unauthorized' }, 401)

    const { name, description, targetAmount, contributionFrequency } = await c.req.json()
    
    const chamaId = crypto.randomUUID()
    const chamaData = {
      id: chamaId,
      name,
      description,
      targetAmount: parseFloat(targetAmount),
      contributionFrequency,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      totalBalance: 0,
      memberCount: 1,
    }

    await kv.set(`chama:${chamaId}`, chamaData)
    await kv.set(`chama:${chamaId}:members`, [user.id])
    await kv.set(`chama:${chamaId}:contributions:${user.id}`, {
      userId: user.id,
      totalContributed: 0,
      contributions: [],
    })
    
    // Add to user's chamas
    const userChamas = await kv.get(`user:${user.id}:chamas`) || []
    userChamas.push(chamaId)
    await kv.set(`user:${user.id}:chamas`, userChamas)

    return c.json({ success: true, chama: chamaData })
  } catch (error) {
    console.log('Error creating chama:', error)
    return c.json({ success: false, error: error.message }, 400)
  }
})

app.get('/make-server-ad286400/chama/list', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    if (!user) return c.json({ error: 'Unauthorized' }, 401)

    const chamaIds = await kv.get(`user:${user.id}:chamas`) || []
    const chamas = await kv.mget(chamaIds.map(id => `chama:${id}`))

    return c.json({ success: true, chamas: chamas.filter(Boolean) })
  } catch (error) {
    console.log('Error listing chamas:', error)
    return c.json({ success: false, error: error.message }, 400)
  }
})

app.get('/make-server-ad286400/chama/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    if (!user) return c.json({ error: 'Unauthorized' }, 401)

    const chamaId = c.req.param('id')
    const chama = await kv.get(`chama:${chamaId}`)
    if (!chama) return c.json({ error: 'Chama not found' }, 404)

    const members = await kv.get(`chama:${chamaId}:members`) || []
    const contributions = await kv.mget(members.map(uid => `chama:${chamaId}:contributions:${uid}`))
    const votes = await kv.getByPrefix(`chama:${chamaId}:votes:`) || []

    return c.json({ 
      success: true, 
      chama, 
      members,
      contributions: contributions.filter(Boolean),
      votes 
    })
  } catch (error) {
    console.log('Error fetching chama details:', error)
    return c.json({ success: false, error: error.message }, 400)
  }
})

app.post('/make-server-ad286400/chama/:id/contribute', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    if (!user) return c.json({ error: 'Unauthorized' }, 401)

    const chamaId = c.req.param('id')
    const { amount, paymentMethod } = await c.req.json()

    const chama = await kv.get(`chama:${chamaId}`)
    if (!chama) return c.json({ error: 'Chama not found' }, 404)

    // Get user's contributions
    const userContribs = await kv.get(`chama:${chamaId}:contributions:${user.id}`) || {
      userId: user.id,
      totalContributed: 0,
      contributions: [],
    }

    const contribution = {
      id: crypto.randomUUID(),
      amount: parseFloat(amount),
      paymentMethod,
      timestamp: new Date().toISOString(),
      status: 'completed',
    }

    userContribs.contributions.push(contribution)
    userContribs.totalContributed += contribution.amount

    await kv.set(`chama:${chamaId}:contributions:${user.id}`, userContribs)

    // Update chama balance
    chama.totalBalance += contribution.amount
    await kv.set(`chama:${chamaId}`, chama)

    // Update user trust score
    const userData = await kv.get(`user:${user.id}`)
    if (userData) {
      userData.trustScore = Math.min(100, (userData.trustScore || 80) + 1)
      await kv.set(`user:${user.id}`, userData)
    }

    return c.json({ success: true, contribution })
  } catch (error) {
    console.log('Error processing contribution:', error)
    return c.json({ success: false, error: error.message }, 400)
  }
})

app.post('/make-server-ad286400/chama/:id/vote', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    if (!user) return c.json({ error: 'Unauthorized' }, 401)

    const chamaId = c.req.param('id')
    const { type, amount, reason, recipientId } = await c.req.json()

    const voteId = crypto.randomUUID()
    const vote = {
      id: voteId,
      chamaId,
      type, // 'withdrawal' or 'loan'
      amount: parseFloat(amount),
      reason,
      recipientId,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      status: 'pending',
      votes: {},
    }

    await kv.set(`chama:${chamaId}:votes:${voteId}`, vote)

    return c.json({ success: true, vote })
  } catch (error) {
    console.log('Error creating vote:', error)
    return c.json({ success: false, error: error.message }, 400)
  }
})

app.post('/make-server-ad286400/chama/:chamaId/vote/:voteId/cast', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    if (!user) return c.json({ error: 'Unauthorized' }, 401)

    const { chamaId, voteId } = c.req.param()
    const { approve } = await c.req.json()

    const vote = await kv.get(`chama:${chamaId}:votes:${voteId}`)
    if (!vote) return c.json({ error: 'Vote not found' }, 404)

    vote.votes[user.id] = approve
    
    const members = await kv.get(`chama:${chamaId}:members`) || []
    const totalVotes = Object.keys(vote.votes).length
    const approvals = Object.values(vote.votes).filter(v => v).length
    
    // Simple majority rule
    if (totalVotes >= members.length / 2 && approvals > totalVotes / 2) {
      vote.status = 'approved'
      
      // Process withdrawal/loan
      const chama = await kv.get(`chama:${chamaId}`)
      if (chama && chama.totalBalance >= vote.amount) {
        chama.totalBalance -= vote.amount
        await kv.set(`chama:${chamaId}`, chama)
      }
    } else if (totalVotes >= members.length / 2) {
      vote.status = 'rejected'
    }

    await kv.set(`chama:${chamaId}:votes:${voteId}`, vote)

    return c.json({ success: true, vote })
  } catch (error) {
    console.log('Error casting vote:', error)
    return c.json({ success: false, error: error.message }, 400)
  }
})

// ============ TRIP ROUTES ============

app.post('/make-server-ad286400/trip/create', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    if (!user) return c.json({ error: 'Unauthorized' }, 401)

    const { name, description, totalCost, perPersonCost, tripDate, destination } = await c.req.json()
    
    const tripId = crypto.randomUUID()
    const tripData = {
      id: tripId,
      name,
      description,
      totalCost: parseFloat(totalCost),
      perPersonCost: parseFloat(perPersonCost),
      tripDate,
      destination,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      totalCollected: 0,
      participantCount: 0,
    }

    await kv.set(`trip:${tripId}`, tripData)
    await kv.set(`trip:${tripId}:payments`, [])
    
    // Add to user's trips
    const userTrips = await kv.get(`user:${user.id}:trips`) || []
    userTrips.push(tripId)
    await kv.set(`user:${user.id}:trips`, userTrips)

    return c.json({ success: true, trip: tripData })
  } catch (error) {
    console.log('Error creating trip:', error)
    return c.json({ success: false, error: error.message }, 400)
  }
})

app.get('/make-server-ad286400/trip/list', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    if (!user) return c.json({ error: 'Unauthorized' }, 401)

    const tripIds = await kv.get(`user:${user.id}:trips`) || []
    const trips = await kv.mget(tripIds.map(id => `trip:${id}`))

    return c.json({ success: true, trips: trips.filter(Boolean) })
  } catch (error) {
    console.log('Error listing trips:', error)
    return c.json({ success: false, error: error.message }, 400)
  }
})

app.get('/make-server-ad286400/trip/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    if (!user) return c.json({ error: 'Unauthorized' }, 401)

    const tripId = c.req.param('id')
    const trip = await kv.get(`trip:${tripId}`)
    if (!trip) return c.json({ error: 'Trip not found' }, 404)

    const payments = await kv.get(`trip:${tripId}:payments`) || []

    return c.json({ success: true, trip, payments })
  } catch (error) {
    console.log('Error fetching trip details:', error)
    return c.json({ success: false, error: error.message }, 400)
  }
})

app.post('/make-server-ad286400/trip/:id/pay', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    if (!user) return c.json({ error: 'Unauthorized' }, 401)

    const tripId = c.req.param('id')
    const { amount, paymentMethod, isPartial } = await c.req.json()

    const trip = await kv.get(`trip:${tripId}`)
    if (!trip) return c.json({ error: 'Trip not found' }, 404)

    const payments = await kv.get(`trip:${tripId}:payments`) || []
    
    const payment = {
      id: crypto.randomUUID(),
      userId: user.id,
      amount: parseFloat(amount),
      paymentMethod,
      isPartial,
      timestamp: new Date().toISOString(),
      status: 'completed',
    }

    payments.push(payment)
    await kv.set(`trip:${tripId}:payments`, payments)

    // Update trip totals
    trip.totalCollected += payment.amount
    const uniquePayers = new Set(payments.map(p => p.userId))
    trip.participantCount = uniquePayers.size
    await kv.set(`trip:${tripId}`, trip)

    return c.json({ success: true, payment })
  } catch (error) {
    console.log('Error processing payment:', error)
    return c.json({ success: false, error: error.message }, 400)
  }
})

// ============ SUBSCRIPTION ROUTES ============

app.post('/make-server-ad286400/subscription/create', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    if (!user) return c.json({ error: 'Unauthorized' }, 401)

    const { chamaId, amount, frequency, startDate } = await c.req.json()

    const subscriptionId = crypto.randomUUID()
    const subscription = {
      id: subscriptionId,
      userId: user.id,
      chamaId,
      amount: parseFloat(amount),
      frequency, // 'daily', 'weekly', 'monthly'
      startDate,
      nextDate: startDate,
      status: 'active',
      createdAt: new Date().toISOString(),
    }

    await kv.set(`subscription:${user.id}:${subscriptionId}`, subscription)

    return c.json({ success: true, subscription })
  } catch (error) {
    console.log('Error creating subscription:', error)
    return c.json({ success: false, error: error.message }, 400)
  }
})

app.get('/make-server-ad286400/subscription/list', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    if (!user) return c.json({ error: 'Unauthorized' }, 401)

    const subscriptions = await kv.getByPrefix(`subscription:${user.id}:`) || []

    return c.json({ success: true, subscriptions })
  } catch (error) {
    console.log('Error listing subscriptions:', error)
    return c.json({ success: false, error: error.message }, 400)
  }
})

app.delete('/make-server-ad286400/subscription/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    if (!user) return c.json({ error: 'Unauthorized' }, 401)

    const subscriptionId = c.req.param('id')
    const subscription = await kv.get(`subscription:${user.id}:${subscriptionId}`)
    
    if (!subscription) return c.json({ error: 'Subscription not found' }, 404)
    
    subscription.status = 'cancelled'
    await kv.set(`subscription:${user.id}:${subscriptionId}`, subscription)

    return c.json({ success: true })
  } catch (error) {
    console.log('Error cancelling subscription:', error)
    return c.json({ success: false, error: error.message }, 400)
  }
})

// ============ ANALYTICS ROUTES ============

app.get('/make-server-ad286400/analytics/chama/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    if (!user) return c.json({ error: 'Unauthorized' }, 401)

    const chamaId = c.req.param('id')
    const chama = await kv.get(`chama:${chamaId}`)
    if (!chama) return c.json({ error: 'Chama not found' }, 404)

    const members = await kv.get(`chama:${chamaId}:members`) || []
    const contributions = await kv.mget(members.map(uid => `chama:${chamaId}:contributions:${uid}`))
    
    // Calculate growth metrics
    const allContributions = contributions.filter(Boolean).flatMap(c => c.contributions)
    const monthlyGrowth = {}
    
    allContributions.forEach(contrib => {
      const month = contrib.timestamp.substring(0, 7) // YYYY-MM
      monthlyGrowth[month] = (monthlyGrowth[month] || 0) + contrib.amount
    })

    // Calculate member trust scores
    const memberScores = await kv.mget(members.map(uid => `user:${uid}`))
    const avgTrustScore = memberScores.filter(Boolean).reduce((sum, u) => sum + (u.trustScore || 80), 0) / members.length

    return c.json({ 
      success: true, 
      analytics: {
        monthlyGrowth,
        avgTrustScore,
        totalMembers: members.length,
        totalBalance: chama.totalBalance,
        contributionRate: allContributions.length / members.length,
      }
    })
  } catch (error) {
    console.log('Error fetching analytics:', error)
    return c.json({ success: false, error: error.message }, 400)
  }
})

Deno.serve(app.fetch)
