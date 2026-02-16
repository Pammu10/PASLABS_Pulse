'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Alert, AlertDescription } from './ui/alert'
import { X, AlertCircle } from 'lucide-react'

interface Props {
  onClose: () => void
  onSuccess: () => void
}

export default function AddProjectForm({ onClose, onSuccess }: Props) {
  const [formData, setFormData] = useState({
    client: '',
    hours: '',
    revenue_inr: '',
    expenses_inr: '0',
    date: new Date().toISOString().split('T')[0],
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { error: insertError } = await supabase
        .from('projects')
        .insert([{
          user_id: user.id,
          client: formData.client,
          hours: parseFloat(formData.hours),
          revenue_inr: parseFloat(formData.revenue_inr),
          expenses_inr: parseFloat(formData.expenses_inr),
          date: new Date(formData.date).toISOString(),
        }])

      if (insertError) throw insertError

      onSuccess()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-md w-full">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>Add Project</CardTitle>
              <CardDescription>Enter project details manually</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="client">Client Name *</Label>
              <Input
                id="client"
                value={formData.client}
                onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                required
                placeholder="Acme Corp"
              />
            </div>

            <div>
              <Label htmlFor="hours">Hours Worked *</Label>
              <Input
                id="hours"
                type="number"
                step="0.5"
                value={formData.hours}
                onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                required
                placeholder="40"
              />
            </div>

            <div>
              <Label htmlFor="revenue">Revenue (₹) *</Label>
              <Input
                id="revenue"
                type="number"
                step="0.01"
                value={formData.revenue_inr}
                onChange={(e) => setFormData({ ...formData, revenue_inr: e.target.value })}
                required
                placeholder="50000"
              />
            </div>

            <div>
              <Label htmlFor="expenses">Expenses (₹)</Label>
              <Input
                id="expenses"
                type="number"
                step="0.01"
                value={formData.expenses_inr}
                onChange={(e) => setFormData({ ...formData, expenses_inr: e.target.value })}
                placeholder="5000"
              />
            </div>

            <div>
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex gap-2">
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? 'Adding...' : 'Add Project'}
              </Button>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}