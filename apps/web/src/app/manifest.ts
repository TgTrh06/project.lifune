import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Lifune — Phòng Game 2D Cozy',
    short_name: 'Lifune',
    description: 'Tune your daily rhythm in a cozy illustrated 2D isometric room with Tuni AI.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#faf5ee',
    theme_color: '#3b5998',
    orientation: 'portrait-primary',
  };
}
