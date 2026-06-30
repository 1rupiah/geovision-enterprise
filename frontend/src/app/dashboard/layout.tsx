'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { Loader2 } from 'lucide-react';

function getStoredAuth(): boolean {
  try {
    const raw = localStorage.getItem('geovision-auth');
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return parsed?.state?.isAuthenticated === true;
  } catch {
    return false;
  }
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [localAuth, setLocalAuth] = useState(false);

  useEffect(() => {
    const stored = getStoredAuth();
    setLocalAuth(stored);
    useAuthStore.persist.rehydrate();
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!isAuthenticated && !localAuth) {
      router.push('/auth/login');
    }
  }, [ready, isAuthenticated, localAuth, router]);

  if (!ready) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-sky-500 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated && !localAuth) {
    return null;
  }

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      <AppSidebar />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
