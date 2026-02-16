'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Papa from 'papaparse'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Alert, AlertDescription } from './ui/alert'
import { X, Upload, AlertCircle } from 'lucide-react'

interface Props {
  onClose: () => void
  onSuccess: () => void
}

export default function UploadCSV({ onClose, onSuccess }: Props) {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const supabase = createClient()

  async function handleUpload() {
    if (!file) return

    setLoading(true)
    setError('')

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      Papa.parse(file, {
        header: true,
        complete: async (results) => {
          const projects = results.data
            .filter((row: any) => row.client && row.hours && row.revenue_inr)
            .map((row: any) => ({
              user_id: user.id,
              client: row.client,
              hours: parseFloat(row.hours),
              revenue_inr: parseFloat(row.revenue_inr),
              expenses_inr: row.expenses_inr ? parseFloat(row.expenses_inr) : 0,
              date: row.date || new Date().toISOString(),
            }))

          if (projects.length === 0) {
            setError('No valid projects found in CSV')
            setLoading(false)
            return
          }

          const { error: insertError } = await supabase
            .from('projects')
            .insert(projects)

          if (insertError) throw insertError

          onSuccess()
        },
        error: (err) => {
          setError(`CSV parsing error: ${err.message}`)
          setLoading(false)
        },
      })
    } catch (err: any) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-md w-full">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>Upload CSV</CardTitle>
              <CardDescription>
                Upload a CSV file with columns: client, hours, revenue_inr, date, expenses_inr (optional)
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="border-2 border-dashed rounded-lg p-8 text-center">
            <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
              id="csv-upload"
            />
            <label htmlFor="csv-upload">
              <Button variant="outline" asChild>
                <span>Choose CSV File</span>
              </Button>
            </label>
            {file && (
              <p className="text-sm text-gray-600 mt-2">{file.name}</p>
            )}
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-2">
            <Button onClick={handleUpload} disabled={!file || loading} className="flex-1">
              {loading ? 'Uploading...' : 'Upload'}
            </Button>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>

          <Alert>
            <AlertDescription className="text-sm">
              <strong>CSV Format Example:</strong><br />
              client,hours,revenue_inr,expenses_inr,date<br />
              Acme Corp,40,60000,5000,2026-01-15<br />
              Beta Inc,25,40000,3000,2026-01-20
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  )
}