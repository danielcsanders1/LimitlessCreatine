import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Gummy Launch Decision Tree',
    short_name: 'Launch Tree',
    description: 'Interactive decision tree for the gummy product launch roadmap',
    start_url: '/',
    display: 'standalone',
    background_color: '#0d1526',
    theme_color: '#0d1526',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  }
}
