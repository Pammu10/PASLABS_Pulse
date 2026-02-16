import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'PAS Profit Pulse - Freelance ROI Tracker for India',
  description: 'Track project ROI, GST reports, and optimize your freelance rates. Built for Indian freelancers.',
  keywords: 'freelance tracker, ROI calculator, GST reports India, hourly rate calculator',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}