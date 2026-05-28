'use client';

import { useAuth } from '@/providers/AuthProvider';
import { NotificationBell } from './NotificationBell';
import { inisial } from '@/lib/format';

export function Topbar() {
  const { user, role } = useAuth();
  const display = user?.user_metadata?.nama ?? user?.email?.split('@')[0] ?? '';

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-neutral-100">
      <div className="flex items-center justify-end gap-2 px-4 md:px-8 h-16">
        <NotificationBell />
        <div className="hidden md:flex items-center gap-3 ml-2 pl-4 border-l border-neutral-100">
          <div className="text-right">
            <p className="text-sm font-bold text-neutral-900 leading-tight">{display}</p>
            {role && (
              <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
                {role}
              </p>
            )}
          </div>
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-xs font-bold">
            {inisial(display)}
          </div>
        </div>
      </div>
    </header>
  );
}
