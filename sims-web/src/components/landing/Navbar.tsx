'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/cn';

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav 
      className={cn(
        "fixed top-0 w-full z-50 transition-all duration-300",
        isScrolled 
          ? "bg-white/90 backdrop-blur-md border-b border-neutral-100 py-3" 
          : "bg-transparent py-5"
      )}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center transition-transform group-hover:rotate-6">
            <span className="text-white font-black text-sm">S</span>
          </div>
          <span className="text-xl font-black tracking-tighter text-neutral-900">SIMS</span>
        </Link>
        
        <div className="hidden md:flex items-center gap-10">
          <nav className="flex items-center gap-8 text-[11px] font-bold text-neutral-500 uppercase tracking-[0.2em]">
            <Link href="#features" className="hover:text-violet-600 transition-colors">Fitur</Link>
            <Link href="#workflow" className="hover:text-violet-600 transition-colors">Alur Kerja</Link>
            <Link href="#blockchain" className="hover:text-violet-600 transition-colors">Blockchain</Link>
          </nav>
          
          <div className="h-4 w-[1px] bg-neutral-200"></div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" className="text-xs font-bold uppercase tracking-wider hover:text-violet-600">
                Masuk
              </Button>
            </Link>
            <Link href="/register">
              <Button className="bg-neutral-900 hover:bg-violet-700 text-white text-xs px-6 font-bold uppercase tracking-wider rounded-full shadow-lg shadow-violet-200/50 transition-all hover:scale-105 active:scale-95">
                Mulai Sekarang
              </Button>
            </Link>
          </div>
        </div>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden p-2 text-neutral-600"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={cn(
        "fixed inset-0 top-[73px] bg-white z-40 md:hidden transition-transform duration-300 ease-in-out",
        mobileMenuOpen ? "translate-x-0" : "translate-x-full"
      )}>
        <div className="flex flex-col p-8 gap-8">
          <Link 
            href="#features" 
            className="text-2xl font-bold text-neutral-900 border-b border-neutral-100 pb-4"
            onClick={() => setMobileMenuOpen(false)}
          >
            Fitur
          </Link>
          <Link 
            href="#workflow" 
            className="text-2xl font-bold text-neutral-900 border-b border-neutral-100 pb-4"
            onClick={() => setMobileMenuOpen(false)}
          >
            Alur Kerja
          </Link>
          <Link 
            href="#blockchain" 
            className="text-2xl font-bold text-neutral-900 border-b border-neutral-100 pb-4"
            onClick={() => setMobileMenuOpen(false)}
          >
            Blockchain
          </Link>
          <div className="flex flex-col gap-4 mt-4">
            <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="outline" className="w-full py-6 text-lg font-bold">Masuk</Button>
            </Link>
            <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
              <Button className="w-full py-6 text-lg font-bold bg-violet-600">Daftar Akun</Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
