import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ThemeProvider } from '@/providers/theme-provider';
import { I18nProvider } from '@/providers/i18n-provider';
import { WorkspaceProvider } from '@/providers/workspace-provider';
import { ShellGate } from '@/components/layout/shell-gate';

export const metadata: Metadata = {
  title: 'Lifune — Chỉnh nhịp sống mỗi ngày',
  description: 'Life + Tune: personal & shared life management with Otti Multi-Agent AI.',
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
  themeColor: '#f7fbfc',
};

const antiFoucScript = `
(function(){
  try {
    var pref = localStorage.getItem('lifune.theme') || 'system';
    var rawPal = localStorage.getItem('lifune.palette') || 'lagoon';
    var palMap = { coastal: 'lagoon', pine: 'kelp', cedar: 'coral', slate: 'tide', berry: 'reef' };
    var pal = palMap[rawPal] || rawPal;
    if (pal !== 'lagoon' && pal !== 'kelp' && pal !== 'coral' && pal !== 'tide' && pal !== 'reef') pal = 'lagoon';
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
    <html lang="vi" data-theme="light" data-palette="lagoon" data-zoom="100" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: antiFoucScript }} />
      </head>
      <body>
        <ThemeProvider>
          <I18nProvider>
            <WorkspaceProvider>
              <ShellGate>{children}</ShellGate>
            </WorkspaceProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
