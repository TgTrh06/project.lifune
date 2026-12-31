import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ThemeProvider } from '@/providers/theme-provider';
import { I18nProvider } from '@/providers/i18n-provider';
import { WorkspaceProvider } from '@/providers/workspace-provider';
import { RoomProvider } from '@/providers/room-provider';
import { ShellGate } from '@/components/layout/shell-gate';

export const metadata: Metadata = {
  title: 'Lifune — Phòng 3D Quản Lý Cuộc Sống',
  description: 'Life + Tune: Stylized 3D Cozy Clay Room Diorama with Chibi avatars & Tuni AI.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Lifune',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#171f33',
};

const antiFoucScript = `
(function(){
  try {
    var pref = localStorage.getItem('lifune.theme') || 'dark';
    var rawPal = localStorage.getItem('lifune.palette') || 'cozy-gaming';
    var palMap = {
      lagoon: 'cozy-gaming', coastal: 'cozy-gaming',
      kelp: 'matcha-study', pine: 'matcha-study',
      coral: 'peach-loft', cedar: 'peach-loft',
      tide: 'midnight-neon', slate: 'midnight-neon',
      reef: 'pastel-studio', berry: 'pastel-studio'
    };
    var pal = palMap[rawPal] || rawPal;
    var valid = { 'cozy-gaming': 1, 'matcha-study': 1, 'peach-loft': 1, 'midnight-neon': 1, 'pastel-studio': 1 };
    if (!valid[pal]) pal = 'cozy-gaming';
    var z = localStorage.getItem('lifune.zoom') || '100';
    var normalizedZoom = (z === '90' || z === '75') ? '90' : (z === '110' || z === '125') ? '110' : '100';
    var sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var resolved = (pref === 'light' || pref === 'dark') ? pref : (sysDark ? 'dark' : 'light');
    var root = document.documentElement;
    root.dataset.theme = resolved;
    root.dataset.palette = pal;
    root.dataset.zoom = normalizedZoom;
    if (resolved === 'dark') root.classList.add('dark');
    root.style.colorScheme = resolved;
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" data-theme="dark" data-palette="cozy-gaming" data-zoom="100" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: antiFoucScript }} />
      </head>
      <body>
        <ThemeProvider>
          <I18nProvider>
            <WorkspaceProvider>
              <RoomProvider>
                <ShellGate>{children}</ShellGate>
              </RoomProvider>
            </WorkspaceProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
