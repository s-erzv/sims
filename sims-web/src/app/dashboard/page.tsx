import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  FileText,
  Users,
  Clock,
  Calendar,
  ArrowRight,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { AcademicJourney } from '@/components/milestone/AcademicJourney';
import type { MilestoneCardData, MilestoneStatus } from '@/components/milestone/MilestoneCard';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  formatDate,
  formatDateTime,
  statusBimbinganLabel,
  statusJudulLabel,
  tipeSidangLabel,
} from '@/lib/format';
import type {
  Bimbingan,
  JadwalSidang,
  SbtTransaction,
  StatusBimbingan,
  StatusJudul,
} from '@/types';

const MILESTONE_COUNT = 6;

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, nama')
    .eq('id', user.id)
    .single();

  const role = profile?.role;
  const display = profile?.nama || user.email?.split('@')[0];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-neutral-900">
          Halo, {display}
        </h1>
        <p className="text-neutral-500 mt-1 font-medium text-sm flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          Sistem Aktif · Role <span className="capitalize">{role}</span>
        </p>
      </header>

      {role === 'mahasiswa' && <MahasiswaView userId={user.id} />}
      {role === 'dosen' && <DosenView userId={user.id} />}
      {role === 'koordinator' && <KoordinatorView />}
      {role === 'staf' && <StafView />}
    </div>
  );
}

async function MahasiswaView({ userId }: { userId: string }) {
  const supabase = await createClient();

  const [judulRes, sbtRes, upcomingRes, bimbinganRes, allJadwalRes] = await Promise.all([
    supabase
      .from('judul')
      .select('*')
      .eq('id_mahasiswa', userId)
      .order('tanggal_pengajuan', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('sbt_transactions')
      .select('*')
      .eq('id_mahasiswa', userId)
      .order('milestone_type', { ascending: true }),
    supabase
      .from('jadwal_sidang')
      .select('*')
      .eq('id_mahasiswa', userId)
      .gte('waktu_pelaksanaan', new Date().toISOString())
      .order('waktu_pelaksanaan', { ascending: true })
      .limit(3),
    supabase
      .from('bimbingan')
      .select('id_bimbingan, status, tanggal_bimbingan, id_dosen')
      .eq('id_mahasiswa', userId)
      .order('tanggal_bimbingan', { ascending: false })
      .limit(4),
    supabase
      .from('jadwal_sidang')
      .select('id_jadwal, tipe, status, waktu_pelaksanaan')
      .eq('id_mahasiswa', userId),
  ]);

  const judul = judulRes.data;
  const sbts = (sbtRes.data ?? []) as SbtTransaction[];
  const upcoming = (upcomingRes.data ?? []) as JadwalSidang[];
  const bimbingan = (bimbinganRes.data ?? []) as Pick<
    Bimbingan,
    'id_bimbingan' | 'status' | 'tanggal_bimbingan' | 'id_dosen'
  >[];
  const allJadwal = (allJadwalRes.data ?? []) as {
    id_jadwal: number;
    tipe: JadwalSidang['tipe'];
    status: JadwalSidang['status'];
    waktu_pelaksanaan: string;
  }[];

  // Penilaian needs jadwal ids, so this runs after the parallel batch above.
  const jadwalIds = allJadwal.map((j) => j.id_jadwal);
  const penilaianByJadwal = new Map<number, number[]>();
  if (jadwalIds.length > 0) {
    const { data: penilaianRows } = await supabase
      .from('penilaian')
      .select('id_jadwal, nilai_total')
      .in('id_jadwal', jadwalIds);
    for (const p of (penilaianRows ?? []) as { id_jadwal: number; nilai_total: number }[]) {
      const arr = penilaianByJadwal.get(p.id_jadwal) ?? [];
      arr.push(p.nilai_total);
      penilaianByJadwal.set(p.id_jadwal, arr);
    }
  }

  const dosenIds = [...new Set(bimbingan.map((b) => b.id_dosen))];
  let dosenMap = new Map<string, string>();
  if (dosenIds.length > 0) {
    const { data: dosenProfiles } = await supabase
      .from('profiles')
      .select('id, nama')
      .in('id', dosenIds);
    dosenMap = new Map((dosenProfiles ?? []).map((p) => [p.id, p.nama]));
  }

  // Milestone progress derives from underlying business state, not just SBT
  // mints. A milestone is "done in DB" when its prerequisite is met; SBT mint
  // is shown separately via SBTBadge. M2 ("Selesai Penelitian") and M5
  // ("Pengumpulan Naskah Final") rely on workflow flags that don't have a
  // dedicated DB field yet, so they only flip to completed once the SBT is
  // minted.
  const PASS_THRESHOLD = 60;
  const seminarPassed = (tipe: JadwalSidang['tipe']) => {
    const candidates = allJadwal
      .filter((j) => j.tipe === tipe && j.status === 'selesai')
      .sort((a, b) => b.waktu_pelaksanaan.localeCompare(a.waktu_pelaksanaan));
    for (const j of candidates) {
      const scores = penilaianByJadwal.get(j.id_jadwal) ?? [];
      if (scores.length === 0) continue;
      const avg = scores.reduce((s, n) => s + n, 0) / scores.length;
      if (avg >= PASS_THRESHOLD) return true;
    }
    return false;
  };

  const sbtByType = new Map(sbts.map((s) => [s.milestone_type, s]));
  const businessComplete: boolean[] = [
    judul?.status === 'disetujui',
    seminarPassed('seminar_proposal'),
    false,
    seminarPassed('seminar_hasil'),
    seminarPassed('sidang_akhir'),
    false,
  ];
  const isDone = (i: number) => businessComplete[i] || sbtByType.has(i);
  const firstNotDone = Array.from({ length: MILESTONE_COUNT }, (_, i) => i).find(
    (i) => !isDone(i),
  );

  const milestones: MilestoneCardData[] = Array.from({ length: MILESTONE_COUNT }, (_, i) => {
    const sbt = sbtByType.get(i);
    let status: MilestoneStatus;
    if (isDone(i)) status = 'completed';
    else if (i === firstNotDone) status = 'in_progress';
    else status = 'locked';
    return {
      type: i,
      status,
      sbtState: sbt ? 'minted' : 'pending',
      tokenId: sbt?.token_id,
      href: status === 'in_progress' ? milestoneHref(i) : undefined,
    };
  });

  return (
    <div className="space-y-8">
      <AcademicJourney milestones={milestones} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card padding="none" className="lg:col-span-2">
          <CardHeader
            title="Aktivitas Bimbingan Terbaru"
            action={
              <Link
                href="/dashboard/bimbingan"
                className="text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-indigo-600 flex items-center gap-1"
              >
                Lihat semua <ArrowRight size={14} />
              </Link>
            }
          />
          {bimbingan.length === 0 ? (
            <EmptyState
              icon={Users}
              title="Belum ada bimbingan"
              description="Mulai bimbingan pertama Anda dari menu Bimbingan."
            />
          ) : (
            <ul className="divide-y divide-neutral-50">
              {bimbingan.map((b) => (
                <li key={b.id_bimbingan} className="flex items-center justify-between px-6 md:px-8 py-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-neutral-100 text-neutral-500 flex items-center justify-center shrink-0">
                      <Clock size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-neutral-900 truncate">
                        {dosenMap.get(b.id_dosen) ?? 'Dosen'}
                      </p>
                      <p className="text-xs text-neutral-400 font-medium">
                        {formatDate(b.tanggal_bimbingan)}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      b.status === 'disetujui'
                        ? 'success'
                        : b.status === 'perlu_revisi'
                          ? 'danger'
                          : 'warning'
                    }
                    size="sm"
                  >
                    {statusBimbinganLabel[b.status as StatusBimbingan] ?? b.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card padding="none">
            <CardHeader title="Jadwal Mendatang" />
            {upcoming.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="Belum ada jadwal"
                description="Jadwal sidang/seminar Anda akan muncul di sini."
              />
            ) : (
              <ul className="divide-y divide-neutral-50">
                {upcoming.map((j) => (
                  <li key={j.id_jadwal} className="px-6 py-4">
                    <Badge variant="indigo" size="sm">
                      {tipeSidangLabel[j.tipe]}
                    </Badge>
                    <p className="text-sm font-bold text-neutral-900 mt-2">
                      {formatDateTime(j.waktu_pelaksanaan)}
                    </p>
                    {j.ruangan && (
                      <p className="text-xs text-neutral-500 mt-0.5 flex items-center gap-1">
                        <MapPin size={11} /> {j.ruangan}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
              Status Judul
            </p>
            {judul ? (
              <>
                <div className="mt-2">
                  <Badge
                    variant={
                      judul.status === 'disetujui'
                        ? 'success'
                        : judul.status === 'ditolak'
                          ? 'danger'
                          : 'warning'
                    }
                  >
                    {statusJudulLabel[judul.status as StatusJudul]}
                  </Badge>
                </div>
                <p className="text-sm font-bold text-neutral-900 mt-3 line-clamp-3">
                  {judul.judul_disetujui ?? judul.judul_diajukan}
                </p>
                <Link
                  href="/dashboard/judul"
                  className="mt-3 inline-flex text-xs font-bold text-indigo-600"
                >
                  Detail →
                </Link>
              </>
            ) : (
              <>
                <p className="text-sm text-neutral-500 mt-2">Belum mengajukan judul skripsi.</p>
                <Link
                  href="/dashboard/judul"
                  className="mt-3 inline-flex text-xs font-bold text-indigo-600"
                >
                  Ajukan sekarang →
                </Link>
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

async function DosenView({ userId }: { userId: string }) {
  const supabase = await createClient();

  const [mhsCountRes, pendingRes, sidangCountRes, bimbinganRes] = await Promise.all([
    supabase
      .from('penetapan_dosen')
      .select('*', { count: 'exact', head: true })
      .eq('id_dosen', userId),
    supabase
      .from('bimbingan')
      .select('id_bimbingan, status, tanggal_bimbingan, id_mahasiswa, catatan_mahasiswa')
      .eq('id_dosen', userId)
      .eq('status', 'menunggu_review')
      .order('tanggal_bimbingan', { ascending: false })
      .limit(5),
    supabase
      .from('jadwal_sidang')
      .select('*', { count: 'exact', head: true })
      .gte('waktu_pelaksanaan', new Date().toISOString()),
    supabase
      .from('bimbingan')
      .select('id_bimbingan', { count: 'exact', head: true })
      .eq('id_dosen', userId),
  ]);

  const pending = (pendingRes.data ?? []) as {
    id_bimbingan: number;
    status: StatusBimbingan;
    tanggal_bimbingan: string;
    id_mahasiswa: string;
    catatan_mahasiswa: string;
  }[];

  const mhsIds = [...new Set(pending.map((p) => p.id_mahasiswa))];
  let mhsMap = new Map<string, string>();
  if (mhsIds.length > 0) {
    const { data: mhsProfiles } = await supabase
      .from('profiles')
      .select('id, nama')
      .in('id', mhsIds);
    mhsMap = new Map((mhsProfiles ?? []).map((p) => [p.id, p.nama]));
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Mahasiswa Bimbingan" value={mhsCountRes.count ?? 0} icon={Users} />
        <StatCard
          label="Menunggu Review"
          value={pending.length}
          icon={Clock}
          accent={pending.length > 0 ? 'warning' : 'default'}
        />
        <StatCard
          label="Jadwal Mendatang"
          value={sidangCountRes.count ?? 0}
          icon={Calendar}
        />
      </div>

      <Card padding="none">
        <CardHeader
          title="Bimbingan Menunggu Review"
          description="Berikan feedback secepatnya untuk menjaga ritme bimbingan."
          action={
            <Link
              href="/dashboard/bimbingan-aktif"
              className="text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-indigo-600 flex items-center gap-1"
            >
              Mahasiswa <ArrowRight size={14} />
            </Link>
          }
        />
        {pending.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="Tidak ada review tertunda"
            description="Semua bimbingan sudah Anda tinjau."
          />
        ) : (
          <ul className="divide-y divide-neutral-50">
            {pending.map((b) => (
              <li
                key={b.id_bimbingan}
                className="flex items-start justify-between px-6 md:px-8 py-4 gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-neutral-900">
                    {mhsMap.get(b.id_mahasiswa) ?? 'Mahasiswa'}
                  </p>
                  <p className="text-xs text-neutral-500 mt-1 line-clamp-2">
                    {b.catatan_mahasiswa}
                  </p>
                  <p className="text-xs text-neutral-400 font-medium mt-1.5">
                    {formatDate(b.tanggal_bimbingan)}
                  </p>
                </div>
                <Badge variant={statusBimbinganBadge(b.status)} size="sm">
                  {statusBimbinganLabel[b.status]}
                </Badge>
              </li>
            ))}
          </ul>
        )}
        <div className="px-6 md:px-8 py-3 border-t border-neutral-100 text-xs text-neutral-400 font-medium">
          Total bimbingan: {bimbinganRes.count ?? 0}
        </div>
      </Card>
    </div>
  );
}

async function KoordinatorView() {
  const supabase = await createClient();
  const [mhsRes, dosenRes, pendingRes, antrianRes] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'mahasiswa'),
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'dosen'),
    supabase
      .from('judul')
      .select('id_judul', { count: 'exact', head: true })
      .eq('status', 'menunggu'),
    supabase
      .from('judul')
      .select('id_judul, judul_diajukan, tanggal_pengajuan, id_mahasiswa, status')
      .eq('status', 'menunggu')
      .order('tanggal_pengajuan', { ascending: true })
      .limit(5),
  ]);

  const antrian = (antrianRes.data ?? []) as {
    id_judul: number;
    judul_diajukan: string;
    tanggal_pengajuan: string;
    id_mahasiswa: string;
    status: StatusJudul;
  }[];

  const ids = [...new Set(antrian.map((a) => a.id_mahasiswa))];
  let mhsMap = new Map<string, string>();
  if (ids.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, nama')
      .in('id', ids);
    mhsMap = new Map((profiles ?? []).map((p) => [p.id, p.nama]));
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Mahasiswa" value={mhsRes.count ?? 0} icon={Users} />
        <StatCard label="Dosen Aktif" value={dosenRes.count ?? 0} icon={Users} accent="default" />
        <StatCard
          label="Judul Menunggu"
          value={pendingRes.count ?? 0}
          icon={FileText}
          accent={pendingRes.count && pendingRes.count > 0 ? 'warning' : 'default'}
        />
      </div>

      <Card padding="none">
        <CardHeader
          title="Antrean Judul Menunggu Persetujuan"
          action={
            <Link
              href="/dashboard/validasi-judul"
              className="text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-indigo-600 flex items-center gap-1"
            >
              Validasi semua <ArrowRight size={14} />
            </Link>
          }
        />
        {antrian.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="Tidak ada antrean"
            description="Semua pengajuan judul sudah diproses."
          />
        ) : (
          <ul className="divide-y divide-neutral-50">
            {antrian.map((a) => (
              <li
                key={a.id_judul}
                className="flex items-start justify-between px-6 md:px-8 py-4 gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-neutral-900">
                    {mhsMap.get(a.id_mahasiswa) ?? 'Mahasiswa'}
                  </p>
                  <p className="text-xs text-neutral-700 mt-1 line-clamp-2">{a.judul_diajukan}</p>
                  <p className="text-xs text-neutral-400 font-medium mt-1.5">
                    {formatDate(a.tanggal_pengajuan)}
                  </p>
                </div>
                <Badge variant="warning" size="sm">
                  {statusJudulLabel[a.status]}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function StafView() {
  return (
    <Card>
      <p className="text-sm text-neutral-500">Dashboard staf akan segera tersedia.</p>
    </Card>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  accent = 'default',
}: {
  label: string;
  value: React.ReactNode;
  icon: React.ElementType;
  accent?: 'default' | 'success' | 'warning';
}) {
  const accentBg =
    accent === 'success'
      ? 'bg-emerald-50 text-emerald-600'
      : accent === 'warning'
        ? 'bg-amber-50 text-amber-600'
        : 'bg-indigo-50 text-indigo-600';
  return (
    <Card>
      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${accentBg}`}>
        <Icon size={20} />
      </div>
      <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mt-5">
        {label}
      </p>
      <p className="text-2xl md:text-3xl font-black text-neutral-900 mt-0.5">{value}</p>
    </Card>
  );
}

function statusBimbinganBadge(s: StatusBimbingan) {
  switch (s) {
    case 'disetujui':
      return 'success' as const;
    case 'perlu_revisi':
      return 'danger' as const;
    default:
      return 'warning' as const;
  }
}

function milestoneHref(idx: number): string {
  if (idx === 0) return '/dashboard/judul';
  if (idx === 1 || idx === 3) return '/dashboard/bimbingan';
  if (idx === 2) return '/dashboard/bimbingan';
  if (idx === 4) return '/dashboard/bimbingan';
  if (idx === 5) return '/dashboard/bimbingan';
  return '/dashboard';
}
