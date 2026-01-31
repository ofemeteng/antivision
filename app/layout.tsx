import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Antivision - Transform Your Resolutions',
  description: 'AI-powered resolution transformation into lasting behavior change',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}