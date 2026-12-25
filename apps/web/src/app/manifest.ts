import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Lifune — Chỉnh nhịp sống mỗi ngày',
    short_name: 'Lifune',
    description: 'Tune your daily rhythm — personal & shared life management with Otti AI.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#f7fbfc',
    theme_color: '#0d6a7e',
    orientation: 'portrait-primary',
  };
}
