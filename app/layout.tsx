import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'StructMind — From Scramble to Structure',
  description: 'Your personal life OS. AI brain dump → structured data.',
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
