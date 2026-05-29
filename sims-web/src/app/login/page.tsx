'use client';

import { useState, useEffect, Suspense } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { GraduationCap, ArrowLeft, ShieldCheck } from 'lucide-react';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  useEffect(() => {
    const msg = searchParams.get('message');
    if (msg) setMessage(msg);
  }, [searchParams]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else if (data.user) {
      router.replace('/dashboard');
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex items-stretch bg-white selection:bg-violet-100 selection:text-violet-900 font-sans">
      {/* Left Panel - Visual (Hidden on Mobile) */}
      <div className="hidden lg:flex flex-col justify-between bg-neutral-900 text-white p-16 w-[40%] relative overflow-hidden">
        {/* Academic Grid */}
        <div className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#ffffff12_1px,transparent_1px),linear-gradient(to_bottom,#ffffff12_1px,transparent_1px)] bg-[size:40px_40px]"></div>
        
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-2xl bg-violet-600 flex items-center justify-center transition-transform group-hover:rotate-6 shadow-xl shadow-violet-500/20">
              <GraduationCap size={24} />
            </div>
            <span className="font-black text-2xl tracking-tighter">SIMS</span>
          </Link>
        </div>

        <div className="relative z-10 space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-400 text-[10px] font-bold uppercase tracking-[0.2em] border border-violet-500/20 w-fit">
            <ShieldCheck size={14} />
            Secure Authentication
          </div>
          <h2 className="text-5xl font-black tracking-tight leading-[0.9]">
            Welcome Back <br />
            to <span className="text-violet-400 italic">Academic</span> <br />
            Nexus.
          </h2>
          <p className="text-neutral-400 leading-relaxed max-w-sm font-medium">
            Lanjutkan progres akademik Anda dengan platform manajemen skripsi terverifikasi blockchain.
          </p>
        </div>

        <div className="relative z-10 pt-12 border-t border-neutral-800">
          <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-[0.3em]">
            © {new Date().getFullYear()} SIMS Protocol · UIN Syarif Hidayatullah Jakarta
          </p>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-16 relative">
        {/* Subtle Mobile Grid */}
        <div className="absolute inset-0 lg:hidden opacity-5 bg-[linear-gradient(to_right,#00000012_1px,transparent_1px),linear-gradient(to_bottom,#00000012_1px,transparent_1px)] bg-[size:32px_32px]"></div>

        <div className="w-full max-w-md relative z-10">
          <div className="lg:hidden mb-12 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-600 text-white flex items-center justify-center font-black">S</div>
              <span className="font-black text-xl tracking-tighter text-neutral-900">SIMS</span>
            </Link>
            <Link href="/" className="text-neutral-400 hover:text-neutral-900 transition-colors">
              <ArrowLeft size={24} />
            </Link>
          </div>

          <div className="space-y-2 mb-10">
            <h1 className="text-4xl font-black tracking-tight text-neutral-900">Sign In.</h1>
            <p className="text-neutral-500 font-medium">Masukkan kredensial Anda untuk melanjutkan ke dashboard.</p>
          </div>

          {message && (
            <div className="mb-8 p-4 bg-violet-50 border border-violet-100 rounded-2xl text-sm text-violet-700 font-bold">
              {message}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">
                Email Address
              </label>
              <input
                type="email"
                required
                className="w-full px-5 py-4 rounded-2xl border border-neutral-200 focus:ring-4 focus:ring-violet-500/5 focus:border-violet-600 outline-none transition-all text-neutral-900 font-medium bg-white placeholder:text-neutral-300"
                placeholder="nim@uinjkt.ac.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">
                  Password
                </label>
                <Link href="#" className="text-[10px] font-black text-violet-600 uppercase tracking-widest hover:underline">
                  Forgot?
                </Link>
              </div>
              <input
                type="password"
                required
                className="w-full px-5 py-4 rounded-2xl border border-neutral-200 focus:ring-4 focus:ring-violet-500/5 focus:border-violet-600 outline-none transition-all text-neutral-900 font-medium bg-white placeholder:text-neutral-300"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <div className="text-red-600 text-[13px] font-bold bg-red-50 p-4 rounded-2xl border border-red-100 animate-shake">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full py-5 bg-neutral-900 hover:bg-violet-700 rounded-2xl text-[13px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-violet-200/50 transition-all hover:-translate-y-1 active:scale-95" isLoading={loading}>
              Access Dashboard
            </Button>

            <div className="pt-6 text-center">
              <p className="text-[13px] text-neutral-500 font-medium">
                Belum memiliki akun akademik?{' '}
                <Link href="/register" className="text-violet-600 font-black hover:underline ml-1">
                  Create Account
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
