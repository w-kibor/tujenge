import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { ArrowDownCircle, ArrowUpCircle, Download, Filter, Wallet, Calendar, Users, PiggyBank } from 'lucide-react'

interface TransactionsPageProps {
  accessToken: string
}

export function TransactionsPage({ accessToken }: TransactionsPageProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | 'personal' | 'group'>('all')

  // Mock transaction data - will be replaced with actual API calls
  const transactions = [
    {
      id: '1',
      type: 'deposit',
      category: 'personal',
      description: 'Auto-deduction to Emergency Fund',
      amount: 5000,
      date: '2025-10-15',
      status: 'completed',
      paymentMethod: 'M-Pesa',
    },
    {
      id: '2',
      type: 'deposit',
      category: 'group',
      description: 'Contribution to Trip to Naivasha',
      amount: 3000,
      date: '2025-10-14',
      status: 'completed',
      paymentMethod: 'Card',
    },
    {
      id: '3',
      type: 'withdrawal',
      category: 'personal',
      description: 'Withdrawal from New Phone savings',
      amount: 10000,
      date: '2025-10-10',
      status: 'completed',
      paymentMethod: 'M-Pesa',
    },
    {
      id: '4',
      type: 'deposit',
      category: 'personal',
      description: 'Manual deposit to Emergency Fund',
      amount: 2000,
      date: '2025-10-08',
      status: 'completed',
      paymentMethod: 'Bank',
    },
    {
      id: '5',
      type: 'deposit',
      category: 'group',
      description: 'Monthly contribution to December Chama',
      amount: 5000,
      date: '2025-10-01',
      status: 'completed',
      paymentMethod: 'M-Pesa',
    },
  ]

  const filteredTransactions = transactions.filter(t => 
    activeFilter === 'all' || t.category === activeFilter
  )

  const totalBalance = transactions
    .filter(t => t.type === 'deposit')
    .reduce((sum, t) => sum + t.amount, 0) -
    transactions
      .filter(t => t.type === 'withdrawal')
      .reduce((sum, t) => sum + t.amount, 0)

  const thisMonthDeposits = transactions
    .filter(t => t.type === 'deposit' && new Date(t.date).getMonth() === new Date().getMonth())
    .reduce((sum, t) => sum + t.amount, 0)

  const thisMonthWithdrawals = transactions
    .filter(t => t.type === 'withdrawal' && new Date(t.date).getMonth() === new Date().getMonth())
    .reduce((sum, t) => sum + t.amount, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Transactions & Wallet</h2>
          <p className="text-gray-600 mt-1">Track all your savings and withdrawals</p>
        </div>
        <Button variant="outline" className="gap-2 border-2">
          <Download className="w-4 h-4" />
          Export
        </Button>
      </div>

      {/* Wallet Overview */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="border-2 bg-gradient-to-br from-[#1E3A8A] to-[#3B82F6] text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Wallet className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-blue-100 text-sm mb-1">Total Balance</p>
            <p className="text-3xl font-semibold mb-2">
              KSh {totalBalance.toLocaleString()}
            </p>
            <p className="text-sm text-blue-100">Across all savings</p>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-[#10B981]/10 rounded-xl flex items-center justify-center">
                <ArrowDownCircle className="w-6 h-6 text-[#10B981]" />
              </div>
            </div>
            <p className="text-gray-600 text-sm mb-1">This Month (Deposits)</p>
            <p className="text-2xl font-semibold text-[#10B981] mb-2">
              KSh {thisMonthDeposits.toLocaleString()}
            </p>
            <p className="text-sm text-gray-600">+{transactions.filter(t => t.type === 'deposit').length} transactions</p>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-[#F59E0B]/10 rounded-xl flex items-center justify-center">
                <ArrowUpCircle className="w-6 h-6 text-[#F59E0B]" />
              </div>
            </div>
            <p className="text-gray-600 text-sm mb-1">This Month (Withdrawals)</p>
            <p className="text-2xl font-semibold text-[#F59E0B] mb-2">
              KSh {thisMonthWithdrawals.toLocaleString()}
            </p>
            <p className="text-sm text-gray-600">{transactions.filter(t => t.type === 'withdrawal').length} transactions</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Transaction History</CardTitle>
            <div className="flex gap-2">
              <Button
                variant={activeFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveFilter('all')}
                className={activeFilter === 'all' ? 'bg-[#1E3A8A]' : ''}
              >
                All
              </Button>
              <Button
                variant={activeFilter === 'personal' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveFilter('personal')}
                className={activeFilter === 'personal' ? 'bg-[#10B981]' : ''}
              >
                <PiggyBank className="w-4 h-4 mr-1" />
                Personal
              </Button>
              <Button
                variant={activeFilter === 'group' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveFilter('group')}
                className={activeFilter === 'group' ? 'bg-[#F59E0B]' : ''}
              >
                <Users className="w-4 h-4 mr-1" />
                Group
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredTransactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    transaction.type === 'deposit'
                      ? 'bg-[#10B981]/10'
                      : 'bg-[#F59E0B]/10'
                  }`}>
                    {transaction.type === 'deposit' ? (
                      <ArrowDownCircle className="w-6 h-6 text-[#10B981]" />
                    ) : (
                      <ArrowUpCircle className="w-6 h-6 text-[#F59E0B]" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold mb-1">{transaction.description}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(transaction.date).toLocaleDateString()}</span>
                      <span>•</span>
                      <span>{transaction.paymentMethod}</span>
                      <Badge
                        variant="outline"
                        className={
                          transaction.category === 'personal'
                            ? 'border-[#10B981] text-[#10B981]'
                            : 'border-[#F59E0B] text-[#F59E0B]'
                        }
                      >
                        {transaction.category === 'personal' ? (
                          <PiggyBank className="w-3 h-3 mr-1" />
                        ) : (
                          <Users className="w-3 h-3 mr-1" />
                        )}
                        {transaction.category}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-lg font-semibold ${
                    transaction.type === 'deposit' ? 'text-[#10B981]' : 'text-[#F59E0B]'
                  }`}>
                    {transaction.type === 'deposit' ? '+' : '-'}KSh {transaction.amount.toLocaleString()}
                  </p>
                  <Badge variant="outline" className="mt-1">
                    {transaction.status}
                  </Badge>
                </div>
              </div>
            ))}

            {filteredTransactions.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <Wallet className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p>No transactions found</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* PayHero Integration Info */}
      <Card className="border-2 bg-gradient-to-br from-[#1E3A8A]/5 to-[#3B82F6]/5 border-[#1E3A8A]/20">
        <CardContent className="py-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-[#1E3A8A] rounded-xl flex items-center justify-center flex-shrink-0">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="font-semibold mb-2">Powered by PayHero</h4>
              <p className="text-sm text-gray-600 mb-3">
                All transactions are processed securely through PayHero. You can pay via M-Pesa, card, or bank transfer.
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="border-[#10B981] text-[#10B981]">M-Pesa</Badge>
                <Badge variant="outline" className="border-[#1E3A8A] text-[#1E3A8A]">Visa/Mastercard</Badge>
                <Badge variant="outline" className="border-[#F59E0B] text-[#F59E0B]">Bank Transfer</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
