'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export function Navbar() {
  return (
    <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-neutral-100">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="text-2xl font-black tracking-tighter text-neutral-900">SIMS</Link>
        
        <div className="hidden md:flex items-center gap-8 text-sm font-bold text-neutral-400">
          <Link href="#features" className="hover:text-black transition-colors uppercase tracking-widest">Fitur</Link>
          <Link href="#workflow" className="hover:text-black transition-colors uppercase tracking-widest">Alur</Link>
          <Link href="#blockchain" className="hover:text-black transition-colors uppercase tracking-widest">Blockchain</Link>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" className="hidden sm:flex text-sm font-bold">Masuk</Button>
          </Link>
          <Link href="/register">
            <Button className="text-sm px-6 font-bold shadow-lg shadow-neutral-200">Mulai Sekarang</Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
