'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle, TrendingUp, DollarSign, PieChart, ArrowRight, Check } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

export default function LandingPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  const supabase = createClient()

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
        },
      })

      if (error) throw error

      setMessage('Check your email for the magic link! 🎉')
      setIsError(false)
    } catch (error: any) {
      setMessage(error.message || 'Something went wrong')
      setIsError(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-xl">PAS Profit Pulse</span>
          </div>
          <Button variant="outline">Login</Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-block mb-4 px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
            🇮🇳 Built for Indian Freelancers
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Stop Underpricing.
            <br />
            Start Earning ₹50K+ More.
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Upload your projects once → Get instant ROI analysis, GST reports, and rate recommendations. 
            Built specifically for freelancers in Bengaluru and across India.
          </p>

          {/* Email Capture Form */}
          <Card className="max-w-md mx-auto shadow-xl">
            <CardHeader>
              <CardTitle>Start Free - No Credit Card</CardTitle>
              <CardDescription>5 projects/month free forever</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleMagicLink} className="space-y-4">
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12"
                />
                <Button
                  type="submit"
                  className="w-full h-12 text-lg"
                  disabled={loading}
                >
                  {loading ? 'Sending...' : 'Get Magic Link →'}
                </Button>
              </form>

              {message && (
                <Alert className={`mt-4 ${isError ? 'border-red-500' : 'border-green-500'}`}>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{message}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          <p className="text-sm text-gray-500 mt-4">
            No password needed. We'll email you a secure login link.
          </p>
        </div>
      </section>

      {/* Problem Section */}
      <section className="bg-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold mb-6 text-center">
              The ₹50,000 Problem Every Freelancer Has
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="border-red-200">
                <CardHeader>
                  <AlertCircle className="h-8 w-8 text-red-500 mb-2" />
                  <CardTitle className="text-lg">Can't See True Costs</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Software, tools, meetings - hidden expenses eat 30-40% of revenue</p>
                </CardContent>
              </Card>
              <Card className="border-orange-200">
                <CardHeader>
                  <AlertCircle className="h-8 w-8 text-orange-500 mb-2" />
                  <CardTitle className="text-lg">Underpricing Clients</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Charging ₹500/hr when you should be at ₹1,500/hr</p>
                </CardContent>
              </Card>
              <Card className="border-yellow-200">
                <CardHeader>
                  <AlertCircle className="h-8 w-8 text-yellow-500 mb-2" />
                  <CardTitle className="text-lg">GST Confusion</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Manual calculations = errors = penalties from tax department</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-12 text-center">
            Everything You Need in One Dashboard
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              { icon: TrendingUp, title: 'ROI Analysis', desc: 'See which clients are profitable vs. time wasters' },
              { icon: DollarSign, title: 'GST Calculator', desc: '18% GST breakdown for every invoice - no manual math' },
              { icon: PieChart, title: 'Visual Reports', desc: 'Charts that show revenue split, hourly rates by client' },
              { icon: AlertCircle, title: 'Red Flag Alerts', desc: 'Instant alerts when hourly < ₹800 or ROI < 30%' },
              { icon: ArrowRight, title: 'Rate Recommendations', desc: '"Raise your rate to ₹X to hit 50% ROI"' },
              { icon: Check, title: 'PDF Exports', desc: 'GST-compliant reports for your CA in one click' },
            ].map((feature, idx) => (
              <Card key={idx} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <feature.icon className="h-10 w-10 text-blue-600 mb-2" />
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{feature.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="bg-gradient-to-br from-blue-600 to-purple-600 text-white py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-12 text-center">
            Simple Pricing. Massive ROI.
          </h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="text-2xl">Free Forever</CardTitle>
                <CardDescription className="text-lg">Perfect to get started</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-4xl font-bold">₹0</div>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-green-600" />
                    <span>5 projects/month</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-green-600" />
                    <span>ROI analysis</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-green-600" />
                    <span>GST calculations</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-green-600" />
                    <span>Basic charts</span>
                  </li>
                </ul>
                <Button variant="outline" className="w-full">Current Plan</Button>
              </CardContent>
            </Card>

            <Card className="border-4 border-yellow-400 shadow-2xl transform scale-105">
              <CardHeader>
                <div className="inline-block px-3 py-1 bg-yellow-400 text-black rounded-full text-sm font-bold mb-2">
                  MOST POPULAR
                </div>
                <CardTitle className="text-2xl">Pro</CardTitle>
                <CardDescription className="text-lg">For serious freelancers</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <span className="text-4xl font-bold">₹999</span>
                  <span className="text-gray-600">/month</span>
                </div>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-green-600" />
                    <span className="font-semibold">Unlimited projects</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-green-600" />
                    <span>PDF report exports</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-green-600" />
                    <span>Email reports</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-green-600" />
                    <span>CSV bulk upload</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-green-600" />
                    <span>Priority support</span>
                  </li>
                </ul>
                <Button className="w-full bg-yellow-400 text-black hover:bg-yellow-500">
                  Upgrade to Pro →
                </Button>
                <p className="text-sm text-center text-gray-600">
                  Pays for itself if you raise rates on just 1 client
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-12">
            Join 1,000+ Freelancers Earning More
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card>
              <CardContent className="pt-6">
                <p className="text-gray-600 italic mb-4">
                  "Found out I was losing ₹30K/year on one client. Raised my rate immediately."
                </p>
                <p className="font-semibold">Priya S.</p>
                <p className="text-sm text-gray-500">UI/UX Designer, Bengaluru</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-gray-600 italic mb-4">
                  "GST reports save me 3 hours every month. My CA loves this."
                </p>
                <p className="font-semibold">Arjun K.</p>
                <p className="text-sm text-gray-500">Full-stack Dev, Mumbai</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-gray-600 italic mb-4">
                  "Realized my hourly was ₹650. Now I'm at ₹1,200. Life-changing."
                </p>
                <p className="font-semibold">Sneha M.</p>
                <p className="text-sm text-gray-500">Content Writer, Pune</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">
            Ready to Stop Leaving Money on the Table?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            5 projects free. No credit card. See your real ROI in under 5 minutes.
          </p>
          <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-6">
            Start Tracking Now - It's Free →
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="h-8 w-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-white">PAS Profit Pulse</span>
          </div>
          <p className="mb-4">Built with ❤️ for Indian freelancers</p>
          <p className="text-sm">© 2026 PAS Labs. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}