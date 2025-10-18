import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog'
import { Progress } from './ui/progress'
import { Badge } from './ui/badge'
import { Plus, Target, Smartphone, Zap, Pause, DollarSign, Calendar, TrendingUp } from 'lucide-react'

interface PersonalSavingsProps {
  accessToken: string
}

export function PersonalSavings({ accessToken }: PersonalSavingsProps) {
  const [showCreateGoal, setShowCreateGoal] = useState(false)
  const [goalName, setGoalName] = useState('')
  const [targetAmount, setTargetAmount] = useState('')
  const [duration, setDuration] = useState('')
  const [autoDeduction, setAutoDeduction] = useState(false)

  // Mock data - will be replaced with actual API calls
  const savingsGoals = [
    {
      id: '1',
      name: 'Emergency Fund',
      targetAmount: 50000,
      currentAmount: 35000,
      duration: 6,
      autoDeduction: true,
      nextDeduction: '2025-11-01',
      monthlyAmount: 5000,
    },
    {
      id: '2',
      name: 'New Phone',
      targetAmount: 30000,
      currentAmount: 21000,
      duration: 3,
      autoDeduction: true,
      nextDeduction: '2025-11-01',
      monthlyAmount: 3000,
    },
  ]

  const handleCreateGoal = () => {
    // TODO: Implement API call
    console.log('Creating goal:', { goalName, targetAmount, duration, autoDeduction })
    setShowCreateGoal(false)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">My Savings Goals</h2>
          <p className="text-gray-600 mt-1">Track and achieve your personal financial goals</p>
        </div>
        <Button
          onClick={() => setShowCreateGoal(true)}
          className="bg-[#1E3A8A] hover:bg-[#1e3a8a]/90 gap-2"
        >
          <Plus className="w-4 h-4" />
          New Goal
        </Button>
      </div>

      {/* Savings Goals Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {savingsGoals.map((goal) => {
          const progress = (goal.currentAmount / goal.targetAmount) * 100
          const isAlmostThere = progress >= 70

          return (
            <Card key={goal.id} className="border-2 hover:shadow-lg transition-all">
              <CardHeader>
                <div className="flex items-start justify-between mb-2">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#10B981] to-[#34D399] rounded-xl flex items-center justify-center">
                    <Target className="w-6 h-6 text-white" />
                  </div>
                  {goal.autoDeduction && (
                    <Badge className="bg-[#1E3A8A] text-white">
                      <Zap className="w-3 h-3 mr-1" />
                      Auto
                    </Badge>
                  )}
                </div>
                <CardTitle>{goal.name}</CardTitle>
                <CardDescription>Target: KSh {goal.targetAmount.toLocaleString()}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Progress */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Progress</span>
                      <span className="text-sm font-semibold text-[#10B981]">
                        {progress.toFixed(0)}%
                      </span>
                    </div>
                    <Progress value={progress} className="h-3" />
                    {isAlmostThere && (
                      <p className="text-sm text-[#10B981] mt-2 font-medium">
                        🎉 You're {progress.toFixed(0)}% to your goal!
                      </p>
                    )}
                  </div>

                  {/* Amount */}
                  <div className="bg-[#10B981]/5 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Current Savings</p>
                        <p className="text-xl font-semibold text-[#10B981]">
                          KSh {goal.currentAmount.toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-600 mb-1">Remaining</p>
                        <p className="text-sm font-semibold text-gray-900">
                          KSh {(goal.targetAmount - goal.currentAmount).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Auto-deduction info */}
                  {goal.autoDeduction && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>Next: KSh {goal.monthlyAmount.toLocaleString()} on {new Date(goal.nextDeduction).toLocaleDateString()}</span>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Plus className="w-4 h-4 mr-1" />
                      Add Money
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Pause className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}

        {/* Empty state / Add new goal card */}
        {savingsGoals.length === 0 && (
          <Card className="border-2 border-dashed hover:border-[#1E3A8A] transition-all cursor-pointer" onClick={() => setShowCreateGoal(true)}>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 bg-[#1E3A8A]/10 rounded-xl flex items-center justify-center mb-4">
                <Plus className="w-8 h-8 text-[#1E3A8A]" />
              </div>
              <h3 className="font-semibold mb-2">Create Your First Goal</h3>
              <p className="text-sm text-gray-600 text-center mb-4">
                Start saving for what matters most
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Create Goal Dialog */}
      <Dialog open={showCreateGoal} onOpenChange={setShowCreateGoal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Savings Goal</DialogTitle>
            <DialogDescription>
              Set your target amount and let PayHero automate your savings
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="goalName">Goal Name</Label>
              <Input
                id="goalName"
                placeholder="e.g., Emergency Fund, New Phone"
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                className="border-2"
              />
            </div>

            <div>
              <Label htmlFor="targetAmount">Target Amount (KSh)</Label>
              <Input
                id="targetAmount"
                type="number"
                placeholder="50000"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="border-2"
              />
            </div>

            <div>
              <Label htmlFor="duration">Duration (months)</Label>
              <Input
                id="duration"
                type="number"
                placeholder="6"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="border-2"
              />
              {duration && targetAmount && (
                <p className="text-sm text-gray-600 mt-2">
                  Save KSh {Math.ceil(parseFloat(targetAmount) / parseInt(duration)).toLocaleString()} per month
                </p>
              )}
            </div>

            <div className="bg-[#1E3A8A]/5 border-2 border-[#1E3A8A]/20 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-[#1E3A8A] rounded-lg flex items-center justify-center flex-shrink-0">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold mb-1">Enable Auto-Deduction</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Automatically save from M-Pesa, card, or bank account via PayHero
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="autoDeduction"
                      checked={autoDeduction}
                      onChange={(e) => setAutoDeduction(e.target.checked)}
                      className="w-4 h-4 text-[#1E3A8A] border-gray-300 rounded focus:ring-[#1E3A8A]"
                    />
                    <Label htmlFor="autoDeduction" className="cursor-pointer">
                      Set up automatic savings
                    </Label>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowCreateGoal(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateGoal}
                className="flex-1 bg-[#1E3A8A] hover:bg-[#1e3a8a]/90"
              >
                Create Goal
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Motivational Banner */}
      <Card className="border-2 bg-gradient-to-r from-[#10B981]/10 to-[#34D399]/10 border-[#10B981]/20">
        <CardContent className="py-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#10B981] rounded-full flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="font-semibold mb-1">Keep Going! 💪</h4>
              <p className="text-sm text-gray-600">
                You've saved KSh {savingsGoals.reduce((sum, g) => sum + g.currentAmount, 0).toLocaleString()} across all your goals. That's amazing progress!
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
