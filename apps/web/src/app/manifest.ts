import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Lifune — Chỉnh nhịp sống mỗi ngày',
    short_name: 'Lifune',
    description:
      'Tune your daily rhythm — dreamy personal & shared life management with custom characters, peeking reminders, Star Jar, and Marten AI.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#fcfaf7',
    theme_color: '#256f4d',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  };
}
