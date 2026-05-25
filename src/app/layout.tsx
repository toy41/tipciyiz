import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'TUS Fighter',
  description: 'TUS Soru Bankası ve Çalışma Platformu',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  )
}
