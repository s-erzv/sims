'use client';

import { Sidebar } from '@/components/dashboard/Sidebar';
import { Topbar } from '@/components/dashboard/Topbar';
import { SuiProvider } from '@/providers/SuiProvider';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SuiProvider>
      <div className="flex bg-white min-h-screen selection:bg-violet-100 selection:text-violet-900">
        {/* Academic Grid Background */}
        <div className="fixed inset-0 z-0 pointer-events-none">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:32px_32px]"></div>
        </div>

        <Sidebar />
        <main className="flex-1 min-w-0 flex flex-col relative z-10">
          <Topbar />
          <div className="flex-1 p-6 md:p-10 max-w-7xl w-full mx-auto">
            {children}
          </div>
        </main>
      </div>
    </SuiProvider>
  );
}
