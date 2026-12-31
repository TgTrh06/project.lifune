import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Lifune — Phòng 3D Quản Lý Cuộc Sống',
    short_name: 'Lifune',
    description: 'Tune your daily rhythm in a stylized 3D Cozy Clay Room with Tuni AI.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#171f33',
    theme_color: '#3b5998',
    orientation: 'portrait-primary',
  };
}
