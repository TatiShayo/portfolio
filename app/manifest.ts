import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Tati Baraka Shayo',
    short_name: 'Tati Shayo',
    description: 'IT Professional & Academic Writer',
    start_url: '/',
    display: 'standalone',
    background_color: '#0a0a0f',
    theme_color: '#10b981',
    icons: [
      {
        src: '/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
