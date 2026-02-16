// TypeScript types
export interface Project {
  id: string
  user_id: string
  client: string
  hours: number
  revenue_inr: number
  expenses_inr: number
  date: string
  created_at: string
}

export interface UserProfile {
  id: string
  email: string
  is_pro: boolean
  pro_expires_at: string | null
  razorpay_subscription_id: string | null
  project_count_this_month: number
  created_at: string
}

export interface ROIAnalysis {
  totalRevenue: number
  totalExpenses: number
  totalHours: number
  avgHourlyRate: number
  overallROI: number
  gstAmount: number
  netProfit: number
  clientBreakdown: ClientMetrics[]
  redFlags: RedFlag[]
}

export interface ClientMetrics {
  client: string
  revenue: number
  hours: number
  expenses: number
  hourlyRate: number
  roi: number
  projectCount: number
  isLowProfit: boolean
}

export interface RedFlag {
  type: 'low_hourly' | 'low_roi' | 'negative_roi'
  client: string
  message: string
  currentValue: number
  recommendation: string
}