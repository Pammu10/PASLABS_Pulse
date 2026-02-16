'use client'

import { ROIAnalysis } from '@/lib/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface Props {
  analysis: ROIAnalysis
}

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#6366f1']

export default function ROICharts({ analysis }: Props) {
  // Revenue pie data
  const revenueData = analysis.clientBreakdown.map((client) => ({
    name: client.client,
    value: client.revenue,
  }))

  // Hourly rate bar data
  const hourlyRateData = analysis.clientBreakdown.map((client) => ({
    client: client.client.length > 15 ? client.client.substring(0, 15) + '...' : client.client,
    rate: client.hourlyRate,
  }))

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Revenue Split Pie Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue by Client</CardTitle>
          <CardDescription>Where your money comes from</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={revenueData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {revenueData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Hourly Rate Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Hourly Rates by Client</CardTitle>
          <CardDescription>Compare your rates</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={hourlyRateData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="client" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip formatter={(value: number) => `₹${value.toFixed(0)}/hr`} />
              <Bar dataKey="rate" fill="#3b82f6">
                {hourlyRateData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.rate < 800 ? '#ef4444' : entry.rate < 1200 ? '#f59e0b' : '#10b981'} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}