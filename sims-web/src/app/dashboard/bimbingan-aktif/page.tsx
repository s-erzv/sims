'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { createClient } from '@/lib/supabase/client';
import { User, ChevronRight, GraduationCap } from 'lucide-react';
import Link from 'next/link';

type Student = {
  id_mahasiswa: string;
  nim: string;
  angkatan: number;
  profile: {
    nama: string;
    email: string;
  };
};

export default function BimbinganAktifPage() {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    if (user) fetchStudents();
  }, [user]);

  const fetchStudents = async () => {
    try {
      const { data } = await supabase
        .from('penetapan_dosen')
        .select(`
          id_mahasiswa,
          mahasiswa:id_mahasiswa (
            nim,
            angkatan,
            profile:id_mahasiswa (
              nama,
              email
            )
          )
        `)
        .eq('id_dosen', user?.id);

      if (data) {
        type Row = {
          id_mahasiswa: string;
          mahasiswa: {
            nim: string;
            angkatan: number;
            profile: { nama: string; email: string } | { nama: string; email: string }[] | null;
          } | null;
        };
        setStudents(
          (data as unknown as Row[]).map((item) => {
            const profile = Array.isArray(item.mahasiswa?.profile)
              ? item.mahasiswa?.profile[0]
              : item.mahasiswa?.profile ?? null;
            return {
              id_mahasiswa: item.id_mahasiswa,
              nim: item.mahasiswa?.nim ?? '',
              angkatan: item.mahasiswa?.angkatan ?? 0,
              profile: profile ?? { nama: '', email: '' },
            };
          }),
        );
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="animate-pulse space-y-4">
      <div className="h-10 bg-neutral-100 rounded-lg w-1/4"></div>
      <div className="h-64 bg-neutral-100 rounded-2xl"></div>
    </div>
  );

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Mahasiswa Bimbingan</h1>
        <p className="text-neutral-500 mt-1">Daftar mahasiswa yang sedang dalam bimbingan Anda.</p>
      </header>

      {students.length === 0 ? (
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-12 text-center">
          <div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center mx-auto mb-4 text-neutral-300">
            <User size={32} />
          </div>
          <h3 className="text-lg font-semibold text-neutral-900">Belum ada mahasiswa</h3>
          <p className="text-neutral-500 max-w-sm mx-auto mt-2">
            Anda belum ditugaskan sebagai pembimbing untuk mahasiswa manapun.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {students.map((student) => (
            <Link 
              key={student.id_mahasiswa}
              href={`/dashboard/bimbingan-aktif/${student.id_mahasiswa}`}
              className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm hover:border-black hover:shadow-md transition-all group"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-neutral-100 rounded-xl flex items-center justify-center text-black font-bold uppercase">
                  {student.profile?.nama?.charAt(0) || '?'}
                </div>
                <div>
                  <h3 className="font-bold text-neutral-900 group-hover:text-black">{student.profile?.nama || 'N/A'}</h3>
                  <p className="text-sm text-neutral-500">{student.nim}</p>
                </div>
              </div>
              
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-neutral-50">
                <div className="flex items-center gap-2 text-xs font-medium text-neutral-500">
                  <GraduationCap size={14} />
                  Angkatan {student.angkatan}
                </div>
                <ChevronRight size={16} className="text-neutral-300 group-hover:text-black transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
