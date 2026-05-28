'use client';

import { useState, useEffect, Suspense } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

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
    <div className="min-h-screen grid lg:grid-cols-2 bg-neutral-50">
      <div className="hidden lg:flex flex-col justify-between bg-neutral-900 text-white p-12">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center">
            <GraduationCap size={20} />
          </div>
          <span className="font-black text-xl tracking-tight">SIMS</span>
        </Link>
        <div className="space-y-6">
          <h2 className="text-3xl font-black tracking-tight leading-tight">
            Manajemen skripsi <br />
            terverifikasi blockchain.
          </h2>
          <p className="text-neutral-400 leading-relaxed max-w-md">
            Dari pengajuan judul sampai sertifikat permanen di Sui Network — semua di satu portal akademik.
          </p>
        </div>
        <p className="text-xs text-neutral-500 font-medium">
          © {new Date().getFullYear()} Prodi Biologi · FST UIN Jakarta
        </p>
      </div>

      <div className="flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <GraduationCap size={18} />
            </div>
            <span className="font-black text-lg tracking-tight text-neutral-900">SIMS</span>
          </div>

          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-neutral-900">
            Masuk ke Akun
          </h1>
          <p className="text-neutral-500 mt-1 text-sm">
            Masukkan email kampus dan password untuk melanjutkan.
          </p>

          {message && (
            <div className="mt-6 p-4 bg-indigo-50 border border-indigo-100 rounded-xl text-sm text-indigo-700">
              {message}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-8 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                Email
              </label>
              <input
                type="email"
                required
                className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-neutral-900"
                placeholder="nama@uinjkt.ac.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                Password
              </label>
              <input
                type="password"
                required
                className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-neutral-900"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <p className="text-red-600 text-sm bg-red-50 p-3 rounded-xl border border-red-100">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full py-3" isLoading={loading}>
              Masuk
            </Button>

            <p className="text-center text-sm text-neutral-500 mt-6">
              Belum punya akun?{' '}
              <Link href="/register" className="text-indigo-600 font-bold hover:underline">
                Daftar di sini
              </Link>
            </p>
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
