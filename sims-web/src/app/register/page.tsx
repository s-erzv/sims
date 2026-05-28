'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

export default function RegisterPage() {
  const [role, setRole] = useState<'mahasiswa' | 'dosen'>('mahasiswa');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    nama: '',
    username: '',
    id_number: '', // NIM atau NIDN
    angkatan: new Date().getFullYear().toString(),
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      setError('Password dan Konfirmasi Password tidak cocok.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // PROSES ATOMIK: Cukup satu kali panggil signUp.
      // Database Trigger 'handle_new_user' akan otomatis mengisi tabel:
      // 1. profiles
      // 2. mahasiswa (jika role mahasiswa)
      // 3. dosen (jika role dosen)
      
      const { error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            nama: formData.nama,
            username: formData.username,
            role: role,
            id_number: formData.id_number, // Akan dibaca trigger untuk NIM/NIDN
            angkatan: formData.angkatan,   // Akan dibaca trigger untuk angkatan
          }
        }
      });

      if (authError) throw authError;

      router.push('/login?message=Registrasi berhasil. Silakan cek email atau langsung login.');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-neutral-50">
      {/* Left Column - Hero (Hidden on Mobile) */}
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

      {/* Right Column - Register Form */}
      <div className="flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md my-auto py-8">
          <div className="lg:hidden mb-8 flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <GraduationCap size={18} />
            </div>
            <span className="font-black text-lg tracking-tight text-neutral-900">SIMS</span>
          </div>

          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-neutral-900">
            Daftar Akun Baru
          </h1>
          <p className="text-neutral-500 mt-1 text-sm">
            Lengkapi data di bawah untuk bergabung dengan SIMS.
          </p>

          {/* Role Tabs */}
          <div className="flex p-1 bg-neutral-100 rounded-xl mt-6 mb-6">
            <button
              type="button"
              onClick={() => setRole('mahasiswa')}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${
                role === 'mahasiswa'
                  ? 'bg-white text-black shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              Mahasiswa
            </button>
            <button
              type="button"
              onClick={() => setRole('dosen')}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${
                role === 'dosen'
                  ? 'bg-white text-black shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              Dosen
            </button>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            {/* Nama & Username */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-neutral-900 bg-white"
                  placeholder="Budi Santoso"
                  value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                  Username
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-neutral-900 bg-white"
                  placeholder="budis"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                Email Kampus
              </label>
              <input
                type="email"
                required
                className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-neutral-900 bg-white"
                placeholder="budi@univ.ac.id"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            {/* ID Number & Angkatan */}
            <div className={role === 'mahasiswa' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'w-full'}>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                  {role === 'mahasiswa' ? 'NIM' : 'NIDN'}
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-neutral-900 bg-white"
                  placeholder={role === 'mahasiswa' ? '12345678' : '00112233'}
                  value={formData.id_number}
                  onChange={(e) => setFormData({ ...formData, id_number: e.target.value })}
                />
              </div>
              {role === 'mahasiswa' && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                    Angkatan
                  </label>
                  <input
                    type="number"
                    required
                    className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-neutral-900 bg-white"
                    value={formData.angkatan}
                    onChange={(e) => setFormData({ ...formData, angkatan: e.target.value })}
                  />
                </div>
              )}
            </div>

            {/* Password & Confirm Password */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-neutral-900 bg-white"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                  Konfirmasi Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-neutral-900 bg-white"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <p className="text-red-600 text-sm bg-red-50 p-3 rounded-xl border border-red-100">
                {error}
              </p>
            )}

            {/* Submit Button */}
            <Button type="submit" className="w-full py-3 mt-4" isLoading={loading}>
              Daftar Sekarang
            </Button>

            {/* Login Link */}
            <p className="text-center text-sm text-neutral-500 mt-6">
              Sudah punya akun?{' '}
              <Link href="/login" className="text-indigo-600 font-bold hover:underline">
                Masuk di sini
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
