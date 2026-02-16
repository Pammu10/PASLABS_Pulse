// ROI calculation logic
import { Project, ROIAnalysis, ClientMetrics, RedFlag } from './types'

const MIN_HOURLY_RATE = 800 // ₹800/hour minimum
const MIN_ROI_PERCENT = 30 // 30% minimum ROI
const GST_RATE = 0.18 // 18% GST

export function analyzeProjects(projects: Project[]): ROIAnalysis {
  if (projects.length === 0) {
    return {
      totalRevenue: 0,
      totalExpenses: 0,
      totalHours: 0,
      avgHourlyRate: 0,
      overallROI: 0,
      gstAmount: 0,
      netProfit: 0,
      clientBreakdown: [],
      redFlags: [],
    }
  }

  // Aggregate by client
  const clientMap = new Map<string, Project[]>()
  
  projects.forEach((project) => {
    const existing = clientMap.get(project.client) || []
    clientMap.set(project.client, [...existing, project])
  })

  // Calculate client metrics
  const clientBreakdown: ClientMetrics[] = Array.from(clientMap.entries()).map(
    ([client, clientProjects]) => {
      const revenue = clientProjects.reduce((sum, p) => sum + Number(p.revenue_inr), 0)
      const expenses = clientProjects.reduce((sum, p) => sum + Number(p.expenses_inr), 0)
      const hours = clientProjects.reduce((sum, p) => sum + Number(p.hours), 0)
      const hourlyRate = hours > 0 ? revenue / hours : 0
      const roi = expenses > 0 ? ((revenue - expenses) / expenses) * 100 : 0

      return {
        client,
        revenue,
        hours,
        expenses,
        hourlyRate,
        roi,
        projectCount: clientProjects.length,
        isLowProfit: hourlyRate < MIN_HOURLY_RATE || roi < MIN_ROI_PERCENT,
      }
    }
  )

  // Sort by revenue descending
  clientBreakdown.sort((a, b) => b.revenue - a.revenue)

  // Calculate totals
  const totalRevenue = clientBreakdown.reduce((sum, c) => sum + c.revenue, 0)
  const totalExpenses = clientBreakdown.reduce((sum, c) => sum + c.expenses, 0)
  const totalHours = clientBreakdown.reduce((sum, c) => sum + c.hours, 0)
  const avgHourlyRate = totalHours > 0 ? totalRevenue / totalHours : 0
  const overallROI = totalExpenses > 0 ? ((totalRevenue - totalExpenses) / totalExpenses) * 100 : 0
  const gstAmount = totalRevenue * GST_RATE
  const netProfit = totalRevenue - totalExpenses - gstAmount

  // Generate red flags
  const redFlags: RedFlag[] = []

  clientBreakdown.forEach((client) => {
    if (client.hourlyRate < MIN_HOURLY_RATE && client.hourlyRate > 0) {
      redFlags.push({
        type: 'low_hourly',
        client: client.client,
        message: `Low hourly rate of ₹${client.hourlyRate.toFixed(0)}/hr`,
        currentValue: client.hourlyRate,
        recommendation: `Increase to minimum ₹${MIN_HOURLY_RATE}/hr (potential gain: ₹${((MIN_HOURLY_RATE - client.hourlyRate) * client.hours).toFixed(0)})`,
      })
    }

    if (client.roi < MIN_ROI_PERCENT && client.roi >= 0) {
      redFlags.push({
        type: 'low_roi',
        client: client.client,
        message: `Low ROI of ${client.roi.toFixed(1)}%`,
        currentValue: client.roi,
        recommendation: `Target minimum ${MIN_ROI_PERCENT}% ROI - reduce expenses or increase rates`,
      })
    }

    if (client.roi < 0) {
      redFlags.push({
        type: 'negative_roi',
        client: client.client,
        message: `NEGATIVE ROI of ${client.roi.toFixed(1)}%`,
        currentValue: client.roi,
        recommendation: `URGENT: Expenses exceed revenue by ₹${(client.expenses - client.revenue).toFixed(0)}`,
      })
    }
  })

  return {
    totalRevenue,
    totalExpenses,
    totalHours,
    avgHourlyRate,
    overallROI,
    gstAmount,
    netProfit,
    clientBreakdown,
    redFlags,
  }
}