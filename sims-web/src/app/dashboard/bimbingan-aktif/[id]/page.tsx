'use client';

import { useState, useEffect, use } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { ArrowLeft, FileText, Download, CheckCircle2, RefreshCw } from 'lucide-react';
import Link from 'next/link';

type BimbinganDetail = {
  id_bimbingan: number;
  catatan_mahasiswa: string;
  catatan_dosen: string | null;
  status: string;
  tanggal_bimbingan: string;
  dokumen: {
    nama_file_asli: string;
    path_file: string;
  }[];
};

type StudentProfile = {
  nama: string;
  nim: string;
};

export default function StudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();
  const [sessions, setSessions] = useState<BimbinganDetail[]>([]);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ [key: number]: string }>({});

  const supabase = createClient();

  useEffect(() => {
    if (user && id) {
      fetchStudentData();
    }
  }, [user, id]);

  const fetchStudentData = async () => {
    try {
      const { data: mhsData } = await supabase
        .from('mahasiswa')
        .select('nim, profile:id_mahasiswa(nama)')
        .eq('id_mahasiswa', id)
        .single<{ nim: string; profile: { nama: string } | { nama: string }[] | null }>();

      if (mhsData) {
        const profileField = Array.isArray(mhsData.profile)
          ? mhsData.profile[0]
          : mhsData.profile;
        setProfile({
          nama: profileField?.nama ?? '',
          nim: mhsData.nim,
        });
      }

      const { data: sessData } = await supabase
        .from('bimbingan')
        .select(`
          *,
          dokumen:id_bimbingan (
            nama_file_asli,
            path_file
          )
        `)
        .eq('id_mahasiswa', id)
        .eq('id_dosen', user?.id)
        .order('tanggal_bimbingan', { ascending: false });

      if (sessData) setSessions(sessData as unknown as BimbinganDetail[]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (sessionId: number, status: 'disetujui' | 'revisi') => {
    setUpdating(sessionId);
    try {
      const { error: updateError } = await supabase
        .from('bimbingan')
        .update({
          status,
          catatan_dosen: feedback[sessionId] || ''
        })
        .eq('id_bimbingan', sessionId);

      if (!updateError) {
        fetchStudentData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdating(null);
    }
  };

  const downloadFile = async (path: string, fileName: string) => {
    const { data } = await supabase.storage
      .from('sims-documents')
      .download(path);

    if (data) {
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
    }
  };

  if (loading) return <div className="animate-pulse space-y-4"><div className="h-10 bg-neutral-100 rounded-lg w-1/4"></div><div className="h-64 bg-neutral-100 rounded-2xl"></div></div>;

  return (
    <div className="space-y-8">
      <header>
        <Link href="/dashboard/bimbingan-aktif" className="flex items-center gap-2 text-neutral-500 hover:text-black transition-colors mb-4 text-sm font-medium">
          <ArrowLeft size={16} />
          Kembali ke Daftar Mahasiswa
        </Link>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900">{profile?.nama}</h1>
        <p className="text-neutral-500 mt-1">NIM: {profile?.nim} • Riwayat Bimbingan</p>
      </header>

      <div className="space-y-6">
        {sessions.map((session) => (
          <div key={session.id_bimbingan} className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden">
            <div className="p-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Sesi Bimbingan</span>
                  <p className="text-sm text-neutral-500 mt-1">
                    {new Date(session.tanggal_bimbingan).toLocaleString('id-ID')}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  session.status === 'disetujui' ? 'bg-green-100 text-green-700' : 
                  session.status === 'revisi' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  {session.status.replace('_', ' ')}
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-neutral-700 mb-2">Catatan Mahasiswa</h4>
                    <p className="text-sm text-neutral-600 bg-neutral-50 p-4 rounded-xl border border-neutral-100 italic">
                      &ldquo;{session.catatan_mahasiswa}&rdquo;
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-bold text-neutral-700 mb-2">Dokumen Terlampir</h4>
                    {session.dokumen.map((doc, i) => (
                      <button 
                        key={i}
                        onClick={() => downloadFile(doc.path_file, doc.nama_file_asli)}
                        className="flex items-center gap-3 p-3 w-full bg-white border border-neutral-200 rounded-xl hover:border-black transition-all group"
                      >
                        <FileText size={20} className="text-neutral-400 group-hover:text-black" />
                        <span className="flex-1 text-sm text-left truncate font-medium text-neutral-700">{doc.nama_file_asli}</span>
                        <Download size={16} className="text-neutral-300 group-hover:text-black" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-neutral-700 mb-2">Feedback & Keputusan</h4>
                  {session.status === 'menunggu_review' ? (
                    <div className="space-y-4">
                      <textarea
                        className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-black outline-none transition-all text-sm min-h-[100px]"
                        placeholder="Berikan feedback untuk mahasiswa..."
                        value={feedback[session.id_bimbingan] || ''}
                        onChange={(e) => setFeedback({ ...feedback, [session.id_bimbingan]: e.target.value })}
                      />
                      <div className="flex gap-3">
                        <Button 
                          variant="primary" 
                          className="flex-1" 
                          onClick={() => handleUpdateStatus(session.id_bimbingan, 'disetujui')}
                          isLoading={updating === session.id_bimbingan}
                        >
                          <CheckCircle2 size={18} />
                          Setujui
                        </Button>
                        <Button 
                          variant="outline" 
                          className="flex-1"
                          onClick={() => handleUpdateStatus(session.id_bimbingan, 'revisi')}
                          isLoading={updating === session.id_bimbingan}
                        >
                          <RefreshCw size={18} />
                          Revisi
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-black p-6 rounded-2xl text-white shadow-xl">
                      <p className="text-xs font-bold text-neutral-400 uppercase mb-2">Telah Direview</p>
                      <p className="text-sm leading-relaxed italic opacity-90">
                        &ldquo;{session.catatan_dosen || 'Tidak ada catatan feedback.'}&rdquo;
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {sessions.length === 0 && (
          <div className="p-12 text-center bg-white border border-dashed border-neutral-200 rounded-2xl text-neutral-400">
            Belum ada riwayat bimbingan untuk mahasiswa ini.
          </div>
        )}
      </div>
    </div>
  );
}
