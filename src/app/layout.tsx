import type { Metadata } from 'next'

import '@fontsource/anton/latin-400.css'
import '@fontsource-variable/manrope'
import '@/styles/tailwind.css'
import { RulesButton } from '@/components/RulesButton'
import { ScanEye } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Agent Undercover',
  description: 'Partyspiel Agent Undercover als Webapp – ohne Backend, P2P über PeerJS.',
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className="h-full">
      <body className="antialiased">
        <header className="masthead">
          <div className="brand">
            <ScanEye size={34} /> Agent Undercover
          </div>
          <RulesButton />
        </header>
        {children}
      </body>
    </html>
  )
}
