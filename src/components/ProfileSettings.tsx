import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Switch } from './ui/switch'
import { Separator } from './ui/separator'
import { Badge } from './ui/badge'
import { User, CreditCard, Bell, Shield, LogOut, Calendar, Smartphone, Mail, Lock } from 'lucide-react'

interface ProfileSettingsProps {
  accessToken: string
  onLogout: () => void
}

export function ProfileSettings({ accessToken, onLogout }: ProfileSettingsProps) {
  const [notifications, setNotifications] = useState({
    autoDeduction: true,
    groupActivity: true,
    milestones: true,
    smsReminders: false,
  })

  // Mock user data - will be replaced with actual API call
  const userData = {
    name: 'John Kamau',
    email: 'john.kamau@example.com',
    phone: '+254 712 345 678',
    joinDate: '2025-01-15',
    trustScore: 95,
  }

  // Mock payment methods
  const paymentMethods = [
    { id: '1', type: 'M-Pesa', number: '0712 *** 678', primary: true },
    { id: '2', type: 'Visa', number: '**** **** **** 4532', primary: false },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Profile & Settings</h2>
          <p className="text-gray-600 mt-1">Manage your account and preferences</p>
        </div>
      </div>

      {/* Profile Overview */}
      <Card className="border-2 bg-gradient-to-br from-[#1E3A8A]/5 to-[#3B82F6]/5">
        <CardContent className="pt-6">
          <div className="flex items-start gap-6">
            <div className="w-20 h-20 bg-gradient-to-br from-[#1E3A8A] to-[#3B82F6] rounded-2xl flex items-center justify-center text-white text-2xl font-semibold flex-shrink-0">
              {userData.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-semibold mb-2">{userData.name}</h3>
              <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  {userData.email}
                </div>
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4" />
                  {userData.phone}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge className="bg-[#10B981] text-white">
                  <Shield className="w-3 h-3 mr-1" />
                  Trust Score: {userData.trustScore}%
                </Badge>
                <Badge variant="outline">
                  Member since {new Date(userData.joinDate).toLocaleDateString()}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Account Details */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Account Details
          </CardTitle>
          <CardDescription>Update your personal information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                defaultValue={userData.name}
                className="border-2"
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                defaultValue={userData.email}
                className="border-2"
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                defaultValue={userData.phone}
                className="border-2"
              />
            </div>
          </div>
          <Button className="bg-[#1E3A8A] hover:bg-[#1e3a8a]/90">
            Save Changes
          </Button>
        </CardContent>
      </Card>

      {/* Payment Methods */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Payment Methods
          </CardTitle>
          <CardDescription>Manage your linked payment accounts for auto-deductions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {paymentMethods.map((method) => (
            <div
              key={method.id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                  method.type === 'M-Pesa' ? 'bg-[#10B981]/10' : 'bg-[#1E3A8A]/10'
                }`}>
                  <CreditCard className={`w-6 h-6 ${
                    method.type === 'M-Pesa' ? 'text-[#10B981]' : 'text-[#1E3A8A]'
                  }`} />
                </div>
                <div>
                  <p className="font-semibold">{method.type}</p>
                  <p className="text-sm text-gray-600">{method.number}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {method.primary && (
                  <Badge className="bg-[#1E3A8A]">Primary</Badge>
                )}
                <Button variant="ghost" size="sm">
                  Edit
                </Button>
              </div>
            </div>
          ))}
          <Button variant="outline" className="w-full border-2 border-dashed">
            <CreditCard className="w-4 h-4 mr-2" />
            Add Payment Method
          </Button>
        </CardContent>
      </Card>

      {/* Auto-Deduction Schedule */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Auto-Deduction Schedule
          </CardTitle>
          <CardDescription>Manage your automatic savings schedule</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-[#10B981]/5 rounded-lg border border-[#10B981]/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#10B981] rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold">Emergency Fund</p>
                  <p className="text-sm text-gray-600">KSh 5,000 • Monthly • 1st of every month</p>
                </div>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between p-4 bg-[#10B981]/5 rounded-lg border border-[#10B981]/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#10B981] rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold">New Phone</p>
                  <p className="text-sm text-gray-600">KSh 3,000 • Monthly • 1st of every month</p>
                </div>
              </div>
              <Switch defaultChecked />
            </div>
            <p className="text-sm text-gray-600 pt-2">
              Your next auto-deduction will be processed on November 1, 2025
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Notifications
          </CardTitle>
          <CardDescription>Choose what updates you want to receive</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Auto-deduction reminders</p>
              <p className="text-sm text-gray-600">Get notified before scheduled deductions</p>
            </div>
            <Switch
              checked={notifications.autoDeduction}
              onCheckedChange={(checked) =>
                setNotifications({ ...notifications, autoDeduction: checked })
              }
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Group activity</p>
              <p className="text-sm text-gray-600">Updates on group contributions and votes</p>
            </div>
            <Switch
              checked={notifications.groupActivity}
              onCheckedChange={(checked) =>
                setNotifications({ ...notifications, groupActivity: checked })
              }
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Milestone celebrations</p>
              <p className="text-sm text-gray-600">When you reach savings goals</p>
            </div>
            <Switch
              checked={notifications.milestones}
              onCheckedChange={(checked) =>
                setNotifications({ ...notifications, milestones: checked })
              }
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">SMS reminders</p>
              <p className="text-sm text-gray-600">Text messages for important updates</p>
            </div>
            <Switch
              checked={notifications.smsReminders}
              onCheckedChange={(checked) =>
                setNotifications({ ...notifications, smsReminders: checked })
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Security
          </CardTitle>
          <CardDescription>Manage your security preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button variant="outline" className="w-full justify-start border-2">
            <Lock className="w-4 h-4 mr-2" />
            Change Password
          </Button>
          <Button variant="outline" className="w-full justify-start border-2">
            <Shield className="w-4 h-4 mr-2" />
            Enable Two-Factor Authentication
          </Button>
        </CardContent>
      </Card>

      {/* Logout */}
      <Card className="border-2 border-red-200 bg-red-50/50">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold mb-1">Sign Out</h4>
              <p className="text-sm text-gray-600">You'll need to sign in again to access your account</p>
            </div>
            <Button
              onClick={onLogout}
              variant="destructive"
              className="gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
