import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ThemeProvider } from '@/providers/theme-provider';
import { I18nProvider } from '@/providers/i18n-provider';
import { WorkspaceProvider } from '@/providers/workspace-provider';
import { CompanionProvider } from '@/providers/companion-provider';
import { ShellGate } from '@/components/layout/shell-gate';

export const metadata: Metadata = {
  title: 'Lifune — Chỉnh nhịp sống mỗi ngày',
  description:
    'Life + Tune: dreamy personal & shared life management with customizable SVG characters, peeking reminders, Star Jar, Focus Buddy, and Marten Multi-Agent AI.',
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
  themeColor: '#fcfaf7',
};

const antiFoucScript = `
(function(){
  try {
    var pref = localStorage.getItem('lifune.theme') || 'system';
    var rawPal = localStorage.getItem('lifune.palette') || 'pine';
    var palMap = { kelp: 'pine', lagoon: 'coastal', coral: 'cedar', tide: 'slate', reef: 'berry', cozy: 'cedar' };
    var pal = palMap[rawPal] || rawPal;
    if (pal !== 'pine' && pal !== 'coastal' && pal !== 'cedar' && pal !== 'slate' && pal !== 'berry') pal = 'pine';
    var z = localStorage.getItem('lifune.zoom') || '100';
    var normalizedZoom = (z === '90' || z === '75') ? '90' : (z === '110' || z === '125') ? '110' : '100';
    var skyPref = localStorage.getItem('lifune.sky') || 'auto';
    var h = new Date().getHours();
    var sky = (skyPref === 'dawn' || skyPref === 'day' || skyPref === 'sunset' || skyPref === 'night')
      ? skyPref
      : (h >= 5 && h < 9) ? 'dawn' : (h >= 9 && h < 16) ? 'day' : (h >= 16 && h < 19) ? 'sunset' : 'night';
    var sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var resolved = (pref === 'light' || pref === 'dark') ? pref : (sysDark ? 'dark' : 'light');
    var root = document.documentElement;
    root.dataset.theme = resolved;
    root.dataset.palette = pal;
    root.dataset.zoom = normalizedZoom;
    root.dataset.sky = sky;
    if (resolved === 'dark') root.classList.add('dark');
    root.style.colorScheme = resolved;
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="vi"
      data-theme="light"
      data-palette="pine"
      data-zoom="100"
      data-sky="day"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: antiFoucScript }} />
      </head>
      <body>
        <ThemeProvider>
          <I18nProvider>
            <WorkspaceProvider>
              <CompanionProvider>
                <ShellGate>{children}</ShellGate>
              </CompanionProvider>
            </WorkspaceProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
