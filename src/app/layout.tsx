import type { Metadata } from 'next'

import '@/styles/tailwind.css'

export const metadata: Metadata = {
  title: 'Agent Undercover',
  description: 'Partyspiel Agent Undercover als Webapp – ohne Backend, P2P über PeerJS.',
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className="h-full">
      <body className="min-h-full bg-neutral-50 text-neutral-900 antialiased">{children}</body>
    </html>
  )
}
