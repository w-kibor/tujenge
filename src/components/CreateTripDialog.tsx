import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { projectId } from '../utils/supabase/info'

interface CreateTripDialogProps {
  accessToken: string
  onClose: () => void
  onSuccess: () => void
}

export function CreateTripDialog({ accessToken, onClose, onSuccess }: CreateTripDialogProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [destination, setDestination] = useState('')
  const [totalCost, setTotalCost] = useState('')
  const [perPersonCost, setPerPersonCost] = useState('')
  const [tripDate, setTripDate] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-ad286400/trip/create`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            name,
            description,
            destination,
            totalCost,
            perPersonCost,
            tripDate,
          }),
        }
      )

      const data = await response.json()
      if (data.success) {
        onSuccess()
      }
    } catch (error) {
      console.error('Error creating trip:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Trip</DialogTitle>
          <DialogDescription>
            Organize a group trip and collect payments from participants
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="tripName">Trip Name</Label>
            <Input
              id="tripName"
              placeholder="e.g., Church Retreat 2025"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="tripDescription">Description</Label>
            <Textarea
              id="tripDescription"
              placeholder="Describe the trip..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="destination">Destination</Label>
            <Input
              id="destination"
              placeholder="e.g., Mombasa"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="tripDate">Trip Date</Label>
            <Input
              id="tripDate"
              type="date"
              value={tripDate}
              onChange={(e) => setTripDate(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="totalCost">Total Cost (KSh)</Label>
              <Input
                id="totalCost"
                type="number"
                placeholder="100000"
                value={totalCost}
                onChange={(e) => setTotalCost(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="perPersonCost">Per Person (KSh)</Label>
              <Input
                id="perPersonCost"
                type="number"
                placeholder="5000"
                value={perPersonCost}
                onChange={(e) => setPerPersonCost(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? 'Creating...' : 'Create Trip'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
