import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Progress } from './ui/progress'
import { Bus, MapPin, Calendar, Users, ArrowRight } from 'lucide-react'
import { TripDetail } from './TripDetail'
import { projectId } from '../utils/supabase/info'

interface Trip {
  id: string
  name: string
  description: string
  destination: string
  tripDate: string
  totalCost: number
  perPersonCost: number
  totalCollected: number
  participantCount: number
  createdAt: string
}

interface TripListProps {
  accessToken: string
  onRefresh: () => void
}

export function TripList({ accessToken, onRefresh }: TripListProps) {
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTrip, setSelectedTrip] = useState<string | null>(null)

  const loadTrips = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-ad286400/trip/list`,
        {
          headers: { 'Authorization': `Bearer ${accessToken}` },
        }
      )

      const data = await response.json()
      if (data.success) {
        setTrips(data.trips)
      }
    } catch (error) {
      console.error('Error loading trips:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTrips()
  }, [accessToken])

  if (selectedTrip) {
    return (
      <TripDetail
        tripId={selectedTrip}
        accessToken={accessToken}
        onBack={() => {
          setSelectedTrip(null)
          loadTrips()
          onRefresh()
        }}
      />
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">Loading trips...</div>
      </div>
    )
  }

  if (trips.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Bus className="w-12 h-12 text-gray-400 mb-4" />
          <h3 className="text-gray-600 mb-2">No trips yet</h3>
          <p className="text-gray-500 text-center text-sm">
            Create your first trip to start collecting payments
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {trips.map((trip) => {
        const progress = trip.totalCost > 0 
          ? (trip.totalCollected / trip.totalCost) * 100 
          : 0
        const isPast = new Date(trip.tripDate) < new Date()

        return (
          <Card key={trip.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setSelectedTrip(trip.id)}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="mb-2">{trip.name}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {trip.description}
                  </CardDescription>
                </div>
                <Badge variant={isPast ? 'outline' : 'default'} className="ml-2">
                  {isPast ? 'Past' : 'Upcoming'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4" />
                    {trip.destination}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4" />
                    {new Date(trip.tripDate).toLocaleDateString()}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Payment Progress</span>
                    <span className="text-sm">{progress.toFixed(0)}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                  <div>
                    <div className="text-xs text-gray-600 mb-1">Collected</div>
                    <div className="text-blue-600">
                      KSh {trip.totalCollected.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600 mb-1">Per Person</div>
                    <div>
                      KSh {trip.perPersonCost.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex items-center gap-1 text-sm">
                    <Users className="w-4 h-4" />
                    {trip.participantCount} paid
                  </div>
                  <Button variant="ghost" size="sm" className="gap-1" onClick={() => setSelectedTrip(trip.id)}>
                    View
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
