'use client';

import { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';

export function ShellGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname === '/') {
    return <>{children}</>;
  }

  return (
    <Suspense fallback={<div className="min-h-dvh bg-[var(--sidebar-bg)]" />}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
