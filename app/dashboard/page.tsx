'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Project, UserProfile, ROIAnalysis } from '@/lib/types'
import { analyzeProjects } from '@/lib/analysis'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  LogOut, Upload, Plus, TrendingUp, DollarSign, Clock, 
  AlertTriangle, Crown, Download, Trash2 
} from 'lucide-react'
import UploadCSV from '@/components/UploadCSV'
import AddProjectForm from '@/components/AddProjectForm'
import ROICharts from '@/components/ROICharts'
import PDFReport from '@/components/PDFReport'

export default function Dashboard() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [analysis, setAnalysis] = useState<ROIAnalysis | null>(null)
  const [loading, setLoading] = useState(true)
  const [showUpload, setShowUpload] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)

  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    checkUser()
  }, [])

  useEffect(() => {
    if (projects.length > 0) {
      const analysisResult = analyzeProjects(projects)
      setAnalysis(analysisResult)
    }
  }, [projects])

  async function checkUser() {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      router.push('/')
      return
    }

    setUser(user)
    await loadProfile(user.id)
    await loadProjects(user.id)
    setLoading(false)
  }

  async function loadProfile(userId: string) {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (data) setProfile(data)
  }

  async function loadProjects(userId: string) {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false })

    if (data) setProjects(data)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/')
  }

  async function deleteProject(projectId: string) {
    if (!confirm('Delete this project?')) return

    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', projectId)

    if (!error) {
      setProjects(projects.filter(p => p.id !== projectId))
    }
  }

  async function handleUpgrade() {
    try {
      const response = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })

      const order = await response.json()

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'PAS Profit Pulse',
        description: 'Pro Subscription - ₹999/month',
        order_id: order.id,
        handler: async function (response: any) {
          // Verify payment on backend
          const verifyResponse = await fetch('/api/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          })

          if (verifyResponse.ok) {
            alert('Payment successful! You are now Pro 🎉')
            await loadProfile(user.id)
          }
        },
        prefill: {
          email: user.email,
        },
        theme: {
          color: '#3b82f6',
        },
      }

      // @ts-ignore
      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (error) {
      console.error('Payment error:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    )
  }

  const canAddProject = profile?.is_pro || (profile?.project_count_this_month ?? 0) < 5

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Razorpay Script */}
      <script src="https://checkout.razorpay.com/v1/checkout.js" async />

      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="h-8 w-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-xl">PAS Profit Pulse</h1>
                <p className="text-sm text-gray-600">{user?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {profile?.is_pro ? (
                <Badge className="bg-yellow-400 text-black">
                  <Crown className="h-3 w-3 mr-1" />
                  PRO
                </Badge>
              ) : (
                <Button variant="outline" onClick={handleUpgrade}>
                  Upgrade to Pro
                </Button>
              )}
              <Button variant="ghost" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Free Tier Warning */}
        {!profile?.is_pro && (
          <Alert className="mb-6 border-orange-500 bg-orange-50">
            <AlertTriangle className="h-4 w-4 text-orange-600" />
            <AlertDescription>
              <strong>Free Tier:</strong> {profile?.project_count_this_month || 0}/5 projects used this month.
              {!canAddProject && ' Upgrade to Pro for unlimited projects!'}
            </AlertDescription>
          </Alert>
        )}

        {/* Stats Overview */}
        {analysis && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardDescription>Total Revenue</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">
                  ₹{analysis.totalRevenue.toLocaleString('en-IN')}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardDescription>Net Profit (after GST)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">
                  ₹{analysis.netProfit.toLocaleString('en-IN')}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardDescription>Avg Hourly Rate</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  ₹{analysis.avgHourlyRate.toFixed(0)}
                </div>
                <p className="text-sm text-gray-600 mt-1">/hour</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardDescription>Overall ROI</CardDescription>
              </CardHeader>
              <CardContent>
                <div className={`text-3xl font-bold ${analysis.overallROI > 50 ? 'text-green-600' : analysis.overallROI > 30 ? 'text-orange-600' : 'text-red-600'}`}>
                  {analysis.overallROI.toFixed(1)}%
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Red Flags */}
        {analysis && analysis.redFlags.length > 0 && (
          <Card className="mb-8 border-red-300 bg-red-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-700">
                <AlertTriangle className="h-5 w-5" />
                {analysis.redFlags.length} Red Flag{analysis.redFlags.length > 1 ? 's' : ''} Detected
              </CardTitle>
              <CardDescription>Clients where you're losing money</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {analysis.redFlags.map((flag, idx) => (
                <Alert key={idx} className="border-red-400">
                  <AlertDescription>
                    <strong>{flag.client}:</strong> {flag.message}
                    <p className="text-sm text-gray-600 mt-1">💡 {flag.recommendation}</p>
                  </AlertDescription>
                </Alert>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Main Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="clients">Clients</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid gap-6">
              {/* Action Buttons */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-4">
                  <Button 
                    onClick={() => setShowAddForm(true)}
                    disabled={!canAddProject}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Project
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setShowUpload(true)}
                    disabled={!canAddProject}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload CSV
                  </Button>
                  {projects.length > 0 && (
                    <PDFReport analysis={analysis!} profile={profile!} />
                  )}
                </CardContent>
              </Card>

              {/* Charts */}
              {analysis && projects.length > 0 && (
                <ROICharts analysis={analysis} />
              )}

              {/* Empty State */}
              {projects.length === 0 && (
                <Card>
                  <CardContent className="pt-12 pb-12 text-center">
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No projects yet</h3>
                    <p className="text-gray-600 mb-6">Add your first project to see ROI analysis</p>
                    <Button onClick={() => setShowAddForm(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Your First Project
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="projects">
            <Card>
              <CardHeader>
                <CardTitle>All Projects ({projects.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {projects.map((project) => {
                    const hourlyRate = project.hours > 0 ? project.revenue_inr / project.hours : 0
                    const roi = project.expenses_inr > 0 
                      ? ((project.revenue_inr - project.expenses_inr) / project.expenses_inr) * 100 
                      : 0

                    return (
                      <div key={project.id} className="border rounded-lg p-4 hover:bg-gray-50">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="font-semibold text-lg">{project.client}</h4>
                            <p className="text-sm text-gray-600">
                              {new Date(project.date).toLocaleDateString('en-IN')}
                            </p>
                            <div className="flex gap-4 mt-2 text-sm">
                              <span className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {project.hours}h
                              </span>
                              <span className="flex items-center gap-1">
                                <DollarSign className="h-4 w-4" />
                                ₹{project.revenue_inr.toLocaleString('en-IN')}
                              </span>
                              <span className="text-gray-600">
                                Rate: ₹{hourlyRate.toFixed(0)}/hr
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge className={roi > 50 ? 'bg-green-600' : roi > 30 ? 'bg-orange-600' : 'bg-red-600'}>
                              ROI: {roi.toFixed(1)}%
                            </Badge>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="mt-2"
                              onClick={() => deleteProject(project.id)}
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="clients">
            <Card>
              <CardHeader>
                <CardTitle>Client Breakdown</CardTitle>
                <CardDescription>Performance by client</CardDescription>
              </CardHeader>
              <CardContent>
                {analysis && analysis.clientBreakdown.length > 0 ? (
                  <div className="space-y-4">
                    {analysis.clientBreakdown.map((client, idx) => (
                      <div key={idx} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold text-lg">{client.client}</h4>
                          {client.isLowProfit && (
                            <Badge variant="destructive">Low Profit</Badge>
                          )}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-gray-600">Revenue</p>
                            <p className="font-semibold">₹{client.revenue.toLocaleString('en-IN')}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Hours</p>
                            <p className="font-semibold">{client.hours.toFixed(1)}h</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Hourly Rate</p>
                            <p className="font-semibold">₹{client.hourlyRate.toFixed(0)}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">ROI</p>
                            <p className={`font-semibold ${client.roi > 50 ? 'text-green-600' : client.roi > 30 ? 'text-orange-600' : 'text-red-600'}`}>
                              {client.roi.toFixed(1)}%
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-gray-600 py-8">No client data available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Modals */}
      {showUpload && (
        <UploadCSV 
          onClose={() => setShowUpload(false)} 
          onSuccess={() => {
            setShowUpload(false)
            checkUser()
          }}
        />
      )}

      {showAddForm && (
        <AddProjectForm 
          onClose={() => setShowAddForm(false)}
          onSuccess={() => {
            setShowAddForm(false)
            checkUser()
          }}
        />
      )}
    </div>
  )
}