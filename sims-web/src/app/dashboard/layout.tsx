'use client';

import { Sidebar } from '@/components/dashboard/Sidebar';
import { Topbar } from '@/components/dashboard/Topbar';
import { SuiProvider } from '@/providers/SuiProvider';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SuiProvider>
      <div className="flex bg-neutral-50 min-h-screen">
        <Sidebar />
        <main className="flex-1 min-w-0 flex flex-col">
          <Topbar />
          <div className="flex-1 p-4 pt-6 md:p-8 max-w-7xl w-full mx-auto">
            {children}
          </div>
        </main>
      </div>
    </SuiProvider>
  );
}
