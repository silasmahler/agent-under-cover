import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  // Erlaubt Zugriff auf den Dev-Server von Handys im selben LAN.
  allowedDevOrigins: ['http://192.168.178.123:3000', '192.168.178.123'],
}

export default nextConfig
