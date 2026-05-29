'use client';

import { useAuth } from '@/providers/AuthProvider';
import { NotificationBell } from './NotificationBell';
import { inisial } from '@/lib/format';

export function Topbar() {
  const { user, role } = useAuth();
  const display = user?.user_metadata?.nama ?? user?.email?.split('@')[0] ?? '';

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-neutral-100">
      <div className="flex items-center justify-end gap-3 px-6 md:px-10 h-20">
        <NotificationBell />
        <div className="h-8 w-px bg-neutral-100 mx-2"></div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-black text-neutral-900 leading-tight tracking-tight">{display}</p>
            {role && (
              <p className="text-[10px] font-bold text-violet-500 uppercase tracking-[0.2em] mt-0.5">
                {role}
              </p>
            )}
          </div>
          <div className="w-10 h-10 rounded-2xl bg-neutral-900 text-white flex items-center justify-center text-xs font-black shadow-lg shadow-neutral-200 border-2 border-white">
            {inisial(display)}
          </div>
        </div>
      </div>
    </header>
  );
}
