'use client';

import Link from 'next/link';
import { Bell } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { useNotifikasiCount } from '@/hooks/useNotifikasiCount';

export function NotificationBell() {
  const { user } = useAuth();
  const { count } = useNotifikasiCount(user?.id);

  return (
    <Link
      href="/dashboard/notifikasi"
      className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
      aria-label="Notifikasi"
    >
      <Bell size={18} />
      {count > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  );
}
