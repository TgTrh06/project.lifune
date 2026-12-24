import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Lifune — Chỉnh nhịp sống mỗi ngày',
    short_name: 'Lifune',
    description: 'Tune your daily rhythm — personal & family life management with Marten AI.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#fbfdfb',
    theme_color: '#1d6b48',
    orientation: 'portrait-primary',
  };
}
