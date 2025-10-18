import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { CheckCircle, XCircle, Loader2, TestTube } from 'lucide-react'
import { createPayHeroPayment } from '../utils/payhero/sdk'

interface TestResult {
  success: boolean
  message: string
  error?: any
  invoiceId?: string
  paymentId?: string
}

export function PayHeroTest() {
  const [isRunning, setIsRunning] = useState(false)
  const [results, setResults] = useState<{
    connection?: TestResult
    payment?: TestResult
    all?: TestResult
  }>({})

  const runConnectionTest = async () => {
    setIsRunning(true)
    try {
      // Test PayHero SDK loading
      const result = await createPayHeroPayment(
        100, // 100 KSh test amount
        'PayHero SDK Test',
        `test-connection-${Date.now()}`,
        '254700000000',
        'Test User',
        (paymentResult) => {
          console.log('Connection test payment successful:', paymentResult)
          setResults(prev => ({ 
            ...prev, 
            connection: { 
              success: true, 
              message: 'PayHero SDK loaded and initialized successfully',
              paymentId: paymentResult.transactionId
            } 
          }))
        },
        (error) => {
          console.error('Connection test payment failed:', error)
          setResults(prev => ({ 
            ...prev, 
            connection: { 
              success: false, 
              message: 'PayHero SDK test failed', 
              error 
            } 
          }))
        }
      )

      if (result.success) {
        setResults(prev => ({ 
          ...prev, 
          connection: { 
            success: true, 
            message: 'PayHero SDK loaded successfully' 
          } 
        }))
      } else {
        setResults(prev => ({ 
          ...prev, 
          connection: { 
            success: false, 
            message: result.error || 'SDK loading failed', 
            error: result.error 
          } 
        }))
      }
    } catch (error) {
      setResults(prev => ({ 
        ...prev, 
        connection: { 
          success: false, 
          message: 'Test failed', 
          error 
        } 
      }))
    } finally {
      setIsRunning(false)
    }
  }

  const runPaymentTest = async () => {
    setIsRunning(true)
    try {
      const result = await createPayHeroPayment(
        500, // 500 KSh test amount
        'PayHero Payment Test',
        `test-payment-${Date.now()}`,
        '254700000000',
        'Test User',
        (paymentResult) => {
          console.log('Payment test successful:', paymentResult)
          setResults(prev => ({ 
            ...prev, 
            payment: { 
              success: true, 
              message: 'Payment test successful',
              paymentId: paymentResult.transactionId
            } 
          }))
        },
        (error) => {
          console.error('Payment test failed:', error)
          setResults(prev => ({ 
            ...prev, 
            payment: { 
              success: false, 
              message: 'Payment test failed', 
              error 
            } 
          }))
        }
      )

      if (result.success) {
        setResults(prev => ({ 
          ...prev, 
          payment: { 
            success: true, 
            message: 'Payment initialization successful' 
          } 
        }))
      } else {
        setResults(prev => ({ 
          ...prev, 
          payment: { 
            success: false, 
            message: result.error || 'Payment initialization failed', 
            error: result.error 
          } 
        }))
      }
    } catch (error) {
      setResults(prev => ({ 
        ...prev, 
        payment: { 
          success: false, 
          message: 'Test failed', 
          error 
        } 
      }))
    } finally {
      setIsRunning(false)
    }
  }

  const runAllTestsHandler = async () => {
    setIsRunning(true)
    try {
      // Run connection test first
      await runConnectionTest()
      
      // Wait a bit, then run payment test
      setTimeout(async () => {
        await runPaymentTest()
        
        // Check if both tests passed
        const allPassed = results.connection?.success && results.payment?.success
        setResults(prev => ({ 
          ...prev, 
          all: { 
            success: allPassed, 
            message: allPassed ? 'All tests passed!' : 'Some tests failed' 
          } 
        }))
        setIsRunning(false)
      }, 1000)
    } catch (error) {
      setResults(prev => ({ 
        ...prev, 
        all: { 
          success: false, 
          message: 'Test suite failed', 
          error 
        } 
      }))
      setIsRunning(false)
    }
  }

  const getStatusIcon = (success?: boolean) => {
    if (success === undefined) return null
    return success ? (
      <CheckCircle className="h-5 w-5 text-green-500" />
    ) : (
      <XCircle className="h-5 w-5 text-red-500" />
    )
  }

  const getStatusBadge = (success?: boolean) => {
    if (success === undefined) return null
    return (
      <Badge variant={success ? "default" : "destructive"}>
        {success ? "PASS" : "FAIL"}
      </Badge>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TestTube className="h-6 w-6" />
            PayHero Integration Test
          </CardTitle>
          <CardDescription>
            Test your PayHero API integration with the provided credentials
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Test Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              onClick={runConnectionTest} 
              disabled={isRunning}
              variant="outline"
              className="h-20 flex flex-col gap-2"
            >
              {isRunning ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <TestTube className="h-4 w-4" />
              )}
              <span>Test Connection</span>
            </Button>

            <Button 
              onClick={runPaymentTest} 
              disabled={isRunning}
              variant="outline"
              className="h-20 flex flex-col gap-2"
            >
              {isRunning ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <TestTube className="h-4 w-4" />
              )}
              <span>Test Payment</span>
            </Button>

            <Button 
              onClick={runAllTestsHandler} 
              disabled={isRunning}
              className="h-20 flex flex-col gap-2"
            >
              {isRunning ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <TestTube className="h-4 w-4" />
              )}
              <span>Run All Tests</span>
            </Button>
          </div>

          {/* Test Results */}
          <div className="space-y-4">
            {/* Connection Test Result */}
            <Card className="border-l-4 border-l-blue-500">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(results.connection?.success)}
                    <div>
                      <h3 className="font-medium">API Connection Test</h3>
                      <p className="text-sm text-gray-600">
                        {results.connection?.message || 'Not tested yet'}
                      </p>
                      {results.connection?.invoiceId && (
                        <p className="text-xs text-gray-500 mt-1">
                          Invoice ID: {results.connection.invoiceId}
                        </p>
                      )}
                    </div>
                  </div>
                  {getStatusBadge(results.connection?.success)}
                </div>
              </CardContent>
            </Card>

            {/* Payment Test Result */}
            <Card className="border-l-4 border-l-green-500">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(results.payment?.success)}
                    <div>
                      <h3 className="font-medium">Payment Processing Test</h3>
                      <p className="text-sm text-gray-600">
                        {results.payment?.message || 'Not tested yet'}
                      </p>
                      {results.payment?.paymentId && (
                        <p className="text-xs text-gray-500 mt-1">
                          Payment ID: {results.payment.paymentId}
                        </p>
                      )}
                    </div>
                  </div>
                  {getStatusBadge(results.payment?.success)}
                </div>
              </CardContent>
            </Card>

            {/* Overall Test Result */}
            <Card className="border-l-4 border-l-purple-500">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(results.all?.success)}
                    <div>
                      <h3 className="font-medium">Overall Test Suite</h3>
                      <p className="text-sm text-gray-600">
                        {results.all?.message || 'Not tested yet'}
                      </p>
                    </div>
                  </div>
                  {getStatusBadge(results.all?.success)}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Configuration Info */}
          <Card className="bg-gray-50">
            <CardContent className="p-4">
              <h3 className="font-medium mb-2">PayHero SDK Configuration</h3>
              <div className="text-sm space-y-1">
                <p><strong>SDK URL:</strong> https://applet.payherokenya.com/cdn/button_sdk.js?v=3.1</p>
                <p><strong>Payment URL:</strong> https://app.payhero.co.ke/lipwa/5</p>
                <p><strong>Channel ID:</strong> 100 (needs to be configured)</p>
                <p><strong>Integration Type:</strong> JavaScript SDK (Button-based)</p>
                <p className="text-xs text-gray-500 mt-2">
                  Note: You need to configure your actual Lipwa link and Channel ID in the PayHero dashboard
                </p>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  )
}
