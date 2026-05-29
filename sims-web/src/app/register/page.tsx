'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { GraduationCap, ArrowLeft, ShieldCheck, User, Users } from 'lucide-react';
import { cn } from '@/lib/cn';

export default function RegisterPage() {
  const [role, setRole] = useState<'mahasiswa' | 'dosen'>('mahasiswa');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    nama: '',
    username: '',
    id_number: '',
    angkatan: new Date().getFullYear().toString(),
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            nama: formData.nama,
            username: formData.username,
            role: role,
            id_number: formData.id_number,
            angkatan: formData.angkatan,
          }
        }
      });
      if (authError) throw authError;
      router.push('/login?message=Registration successful. Please verify your email.');
    } catch (err: any) {
      setError(err.message || 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-stretch bg-white selection:bg-violet-100 selection:text-violet-900 font-sans">
      {/* Left Panel - Visual (Hidden on Mobile) */}
      <div className="hidden lg:flex flex-col justify-between bg-neutral-900 text-white p-16 w-[35%] relative overflow-hidden shrink-0">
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
            Academic Registry
          </div>
          <h2 className="text-5xl font-black tracking-tight leading-[0.9]">
            Begin Your <br />
            <span className="text-violet-400 italic">Academic</span> <br />
            Journey.
          </h2>
          <p className="text-neutral-400 leading-relaxed font-medium">
            Bergabunglah dengan ekosistem manajemen skripsi modern berbasis blockchain.
          </p>
        </div>

        <div className="relative z-10 pt-12 border-t border-neutral-800 text-[10px] font-bold text-neutral-500 uppercase tracking-[0.3em]">
          © {new Date().getFullYear()} SIMS Protocol
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-16 relative overflow-y-auto">
        <div className="absolute inset-0 lg:hidden opacity-5 bg-[linear-gradient(to_right,#00000012_1px,transparent_1px),linear-gradient(to_bottom,#00000012_1px,transparent_1px)] bg-[size:32px_32px]"></div>

        <div className="w-full max-w-xl relative z-10 py-12">
          <div className="lg:hidden mb-12 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-600 text-white flex items-center justify-center font-black">S</div>
              <span className="font-black text-xl tracking-tighter text-neutral-900">SIMS</span>
            </Link>
            <Link href="/login" className="text-neutral-400 hover:text-neutral-900 transition-colors">
              <ArrowLeft size={24} />
            </Link>
          </div>

          <div className="space-y-2 mb-10">
            <h1 className="text-4xl font-black tracking-tight text-neutral-900">Create Account.</h1>
            <p className="text-neutral-500 font-medium">Pilih peran Anda dan lengkapi data profil di bawah.</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-8">
            {/* Role Switcher */}
            <div className="grid grid-cols-2 gap-4 p-1.5 bg-neutral-100 rounded-[2rem] border border-neutral-200/50">
              <button
                type="button"
                onClick={() => setRole('mahasiswa')}
                className={cn(
                  "flex items-center justify-center gap-2 py-4 rounded-[1.75rem] text-[13px] font-black uppercase tracking-wider transition-all",
                  role === 'mahasiswa' 
                    ? "bg-white text-violet-600 shadow-xl shadow-neutral-200/50 border border-neutral-100" 
                    : "text-neutral-500 hover:text-neutral-900"
                )}
              >
                <User size={16} /> Mahasiswa
              </button>
              <button
                type="button"
                onClick={() => setRole('dosen')}
                className={cn(
                  "flex items-center justify-center gap-2 py-4 rounded-[1.75rem] text-[13px] font-black uppercase tracking-wider transition-all",
                  role === 'dosen' 
                    ? "bg-white text-violet-600 shadow-xl shadow-neutral-200/50 border border-neutral-100" 
                    : "text-neutral-500 hover:text-neutral-900"
                )}
              >
                <Users size={16} /> Dosen
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">Full Name</label>
                <input
                  type="text" required
                  className="w-full px-5 py-4 rounded-2xl border border-neutral-200 focus:ring-4 focus:ring-violet-500/5 focus:border-violet-600 outline-none transition-all text-neutral-900 font-medium bg-white"
                  placeholder="Budi Santoso"
                  value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">Username</label>
                <input
                  type="text" required
                  className="w-full px-5 py-4 rounded-2xl border border-neutral-200 focus:ring-4 focus:ring-violet-500/5 focus:border-violet-600 outline-none transition-all text-neutral-900 font-medium bg-white"
                  placeholder="budis"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">Campus Email</label>
              <input
                type="email" required
                className="w-full px-5 py-4 rounded-2xl border border-neutral-200 focus:ring-4 focus:ring-violet-500/5 focus:border-violet-600 outline-none transition-all text-neutral-900 font-medium bg-white"
                placeholder="nim@uinjkt.ac.id"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">{role === 'mahasiswa' ? 'NIM' : 'NIDN'}</label>
                <input
                  type="text" required
                  className="w-full px-5 py-4 rounded-2xl border border-neutral-200 focus:ring-4 focus:ring-violet-500/5 focus:border-violet-600 outline-none transition-all text-neutral-900 font-medium bg-white"
                  placeholder={role === 'mahasiswa' ? '12345678' : '00112233'}
                  value={formData.id_number}
                  onChange={(e) => setFormData({ ...formData, id_number: e.target.value })}
                />
              </div>
              {role === 'mahasiswa' && (
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">Class Year</label>
                  <input
                    type="number" required
                    className="w-full px-5 py-4 rounded-2xl border border-neutral-200 focus:ring-4 focus:ring-violet-500/5 focus:border-violet-600 outline-none transition-all text-neutral-900 font-medium bg-white"
                    value={formData.angkatan}
                    onChange={(e) => setFormData({ ...formData, angkatan: e.target.value })}
                  />
                </div>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">Password</label>
                <input
                  type="password" required minLength={6}
                  className="w-full px-5 py-4 rounded-2xl border border-neutral-200 focus:ring-4 focus:ring-violet-500/5 focus:border-violet-600 outline-none transition-all text-neutral-900 font-medium bg-white"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">Confirm Password</label>
                <input
                  type="password" required minLength={6}
                  className="w-full px-5 py-4 rounded-2xl border border-neutral-200 focus:ring-4 focus:ring-violet-500/5 focus:border-violet-600 outline-none transition-all text-neutral-900 font-medium bg-white"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                />
              </div>
            </div>

            {error && (
              <div className="text-red-600 text-[13px] font-bold bg-red-50 p-4 rounded-2xl border border-red-100">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full py-5 bg-neutral-900 hover:bg-violet-700 rounded-2xl text-[13px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-violet-200/50 transition-all hover:-translate-y-1" isLoading={loading}>
              Create Account
            </Button>

            <p className="text-center text-[13px] text-neutral-500 font-medium pt-4">
              Sudah memiliki akun?{' '}
              <Link href="/login" className="text-violet-600 font-black hover:underline ml-1">
                Sign In
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
