'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/providers/AuthProvider';
import {
  LayoutDashboard,
  FileText,
  Users,
  Calendar,
  Award,
  LogOut,
  ScrollText,
  ClipboardCheck,
  Menu,
  X,
  Bell,
  IdCard,
} from 'lucide-react';
import { ConnectButton } from '@mysten/dapp-kit';
import { useState } from 'react';
import { cn } from '@/lib/cn';

type NavItem = { label: string; href: string; icon: React.ElementType };

const navItems: Record<string, NavItem[]> = {
  mahasiswa: [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Judul Skripsi', href: '/dashboard/judul', icon: FileText },
    { label: 'Bimbingan', href: '/dashboard/bimbingan', icon: Users },
    { label: 'Sertifikat SBT', href: '/dashboard/sbt', icon: Award },
    { label: 'Profil & Kredensial', href: '/dashboard/kredensial', icon: IdCard },
    { label: 'Notifikasi', href: '/dashboard/notifikasi', icon: Bell },
  ],
  dosen: [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Mahasiswa Bimbingan', href: '/dashboard/bimbingan-aktif', icon: Users },
    { label: 'Review Judul', href: '/dashboard/review', icon: FileText },
    { label: 'Jadwal Sidang', href: '/dashboard/sidang', icon: Calendar },
    { label: 'Notifikasi', href: '/dashboard/notifikasi', icon: Bell },
  ],
  koordinator: [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Validasi Judul', href: '/dashboard/validasi-judul', icon: FileText },
    { label: 'Plotting Dosen', href: '/dashboard/plotting', icon: Users },
    { label: 'Manajemen Jadwal', href: '/dashboard/jadwal', icon: Calendar },
    { label: 'Data Mahasiswa', href: '/dashboard/mahasiswa', icon: Users },
    { label: 'Monitoring SBT', href: '/dashboard/monitoring-sbt', icon: Award },
    { label: 'Notifikasi', href: '/dashboard/notifikasi', icon: Bell },
  ],
  staf: [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Jadwal Sidang', href: '/dashboard/jadwal', icon: Calendar },
    { label: 'SK Pembimbing', href: '/dashboard/sk', icon: ScrollText },
    { label: 'Tanda Bukti', href: '/dashboard/tanda-bukti', icon: ClipboardCheck },
    { label: 'Notifikasi', href: '/dashboard/notifikasi', icon: Bell },
  ],
};

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const { role, signOut } = useAuth();
  const pathname = usePathname();
  const currentNav = navItems[role as keyof typeof navItems] ?? [];

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="px-8 pt-10 pb-8 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-9 h-9 bg-violet-600 text-white rounded-xl flex items-center justify-center font-black text-sm transition-transform group-hover:rotate-6">
            S
          </div>
          <span className="font-black text-xl tracking-tighter text-neutral-900">SIMS</span>
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-neutral-100 text-neutral-400 md:hidden"
            aria-label="Tutup menu"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
        {currentNav.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-2xl text-[13px] transition-all group',
                isActive
                  ? 'bg-violet-50 text-violet-700 font-bold shadow-sm shadow-violet-100/50'
                  : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50 font-bold uppercase tracking-wider',
              )}
            >
              <Icon size={18} className={cn(isActive ? 'text-violet-600' : 'text-neutral-400 group-hover:text-neutral-900')} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-neutral-100 space-y-4">
        <div className="flex justify-center">
          <ConnectButton className="!rounded-2xl !bg-neutral-900 hover:!bg-violet-700 !transition-colors" />
        </div>
        <button
          onClick={signOut}
          className="flex items-center gap-3 px-4 py-3 w-full text-[13px] font-bold uppercase tracking-wider text-red-500 hover:bg-red-50 rounded-2xl transition-colors"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </div>
  );
}

export function Sidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed top-4 left-4 z-40 p-3 bg-white border border-neutral-200 rounded-2xl shadow-xl shadow-neutral-200/50 md:hidden"
        aria-label="Buka menu"
      >
        <Menu size={20} className="text-neutral-900" />
      </button>

      {open && (
        <div
          className="fixed inset-0 bg-neutral-900/40 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 left-0 h-full w-80 bg-white border-r border-neutral-100 z-50 transform transition-transform duration-500 ease-in-out md:hidden',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <SidebarContent onClose={() => setOpen(false)} />
      </aside>

      <aside className="hidden md:flex w-72 border-r border-neutral-100 bg-white flex-col h-screen sticky top-0 shrink-0">
        <SidebarContent />
      </aside>
    </>
  );
}
