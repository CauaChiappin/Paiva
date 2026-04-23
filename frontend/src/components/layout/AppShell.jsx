'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Sidebar from '@/components/layout/Sidebar';

export default function AppShell({ children }) {
  const { usuario, carregando } = useAuth();
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!carregando && !usuario) {
      router.replace('/login');
    }
  }, [usuario, carregando, router]);

  if (carregando || !usuario) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#161916]">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-[#72b68f]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#161916] text-[#f5f0e8] md:flex">
      <Sidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileOpen}
        onToggleCollapsed={() => setSidebarCollapsed((valor) => !valor)}
        onOpenMobile={() => setMobileOpen(true)}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <main
        className="min-w-0 flex-1 pt-12 transition-[margin] duration-300"
        style={{ marginLeft: 0 }}
      >
        <div className="min-h-[calc(100vh-3rem)] bg-[radial-gradient(circle_at_top_left,rgba(114,182,143,0.08),transparent_30%),linear-gradient(180deg,#171a17_0%,#121512_100%)] p-4 md:p-6">
          <div className="min-h-[calc(100vh-6rem)] rounded-[28px] border border-[#2b312c] bg-[#181c18] shadow-[0_24px_80px_rgba(0,0,0,0.24)]">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
