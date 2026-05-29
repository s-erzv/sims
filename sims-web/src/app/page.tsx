'use client';

import { Navbar } from '@/components/landing/Navbar';
import { Button } from '@/components/ui/Button';
import { 
  Award, 
  ShieldCheck, 
  FileText, 
  Users, 
  ArrowRight, 
  CheckCircle2, 
  GraduationCap, 
  Zap,
  Lock,
  Globe
} from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-neutral-900 selection:bg-violet-100 selection:text-violet-900 font-sans">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-40 overflow-hidden">
        {/* Academic Grid Background */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="flex flex-col items-start text-left lg:items-center lg:text-center max-w-4xl lg:mx-auto space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 text-violet-700 text-[10px] font-bold uppercase tracking-[0.2em] border border-violet-100 animate-fade-in">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500"></span>
              </span>
              Academic Integrity Protocol v2.0
            </div>
            
            <h1 className="text-5xl lg:text-8xl font-black tracking-tight leading-[0.85] text-neutral-900">
              Future of <span className="text-violet-600 italic">Academic</span> <br />
              <span className="relative">
                Credentials.
                <svg className="absolute -bottom-2 left-0 w-full h-3 text-violet-200 -z-10" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0 5 Q 25 0, 50 5 T 100 5" fill="none" stroke="currentColor" strokeWidth="4" />
                </svg>
              </span>
            </h1>

            <p className="text-lg lg:text-xl text-neutral-500 leading-relaxed max-w-2xl font-medium">
              Sistem Manajemen Skripsi berbasis Blockchain. Integrasi data akademik permanen dengan Soulbound Tokens (SBT) untuk transparansi dan validasi tanpa batas.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
              <Link href="/register">
                <Button className="w-full sm:w-auto px-10 py-7 text-sm font-bold uppercase tracking-widest bg-neutral-900 hover:bg-violet-700 text-white rounded-full shadow-2xl shadow-violet-200 transition-all hover:-translate-y-1">
                  Mulai Sekarang
                  <ArrowRight size={18} className="ml-2" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" className="w-full sm:w-auto px-10 py-7 text-sm font-bold uppercase tracking-widest rounded-full border-neutral-200 hover:border-violet-600 hover:text-violet-600 transition-all">
                  Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 bg-white relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
            <div className="max-w-2xl space-y-4">
              <div className="text-violet-600 font-bold uppercase tracking-[0.3em] text-[10px]">Core Infrastructure</div>
              <h2 className="text-4xl lg:text-5xl font-black tracking-tight text-neutral-900">Efisiensi Akademik Melalui <br className="hidden md:block" /> Inovasi Digital.</h2>
            </div>
            <p className="text-neutral-500 font-medium max-w-sm">
              Kami menggabungkan alur kerja tradisional dengan keamanan kriptografis modern untuk ekosistem kampus yang lebih baik.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-px bg-neutral-100 border border-neutral-100 rounded-[2rem] overflow-hidden">
            {[
              {
                icon: GraduationCap,
                title: "Manajemen Milestone",
                desc: "Pantau progres skripsi Anda dari pengajuan judul hingga yudisium dengan timeline yang sangat detail."
              },
              {
                icon: Award,
                title: "Soulbound Tokens",
                desc: "Dapatkan sertifikasi digital permanen di blockchain Sui yang tidak dapat dipalsukan atau dipindahkan."
              },
              {
                icon: Lock,
                title: "Keamanan Data",
                desc: "Enkripsi tingkat tinggi untuk seluruh dokumen bimbingan dan data pribadi mahasiswa serta dosen."
              },
              {
                icon: Zap,
                title: "Validasi Instan",
                desc: "Koordinator dapat memvalidasi pengajuan judul dan dokumen hanya dengan satu klik, real-time."
              },
              {
                icon: Users,
                title: "Kolaborasi Terpadu",
                desc: "Sistem bimbingan online yang memungkinkan feedback interaktif antara dosen pembimbing dan mahasiswa."
              },
              {
                icon: Globe,
                title: "Akses Global",
                desc: "Verifikasi kredensial Anda dari mana saja di dunia melalui penjelajah blockchain publik."
              }
            ].map((feature, i) => (
              <div key={i} className="bg-white p-12 hover:bg-neutral-50 transition-colors group">
                <div className="w-12 h-12 bg-violet-50 text-violet-600 rounded-xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                  <feature.icon size={24} />
                </div>
                <h3 className="text-xl font-bold text-neutral-900 mb-4 tracking-tight">{feature.title}</h3>
                <p className="text-neutral-500 leading-relaxed text-sm font-medium">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section id="workflow" className="py-32 bg-neutral-900 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[600px] h-[600px] bg-violet-600/20 rounded-full blur-[120px]"></div>
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-24 items-center">
            <div className="space-y-12">
              <div className="space-y-4">
                <div className="text-violet-400 font-bold uppercase tracking-[0.3em] text-[10px]">Seamless Process</div>
                <h2 className="text-4xl lg:text-6xl font-black tracking-tight leading-tight">Alur Kerja yang <br /> Terstruktur Rapi.</h2>
              </div>
              
              <div className="space-y-8">
                {[
                  { title: "Identitas Terverifikasi", desc: "Masuk dengan kredensial universitas yang telah terintegrasi." },
                  { title: "Pengajuan & Plotting", desc: "Submit judul dan sistem akan membantu alokasi pembimbing secara otomatis." },
                  { title: "Bimbingan Digital", desc: "Catat setiap sesi bimbingan dan lampirkan progress file secara aman." },
                  { title: "Penerbitan Kredensial", desc: "Selesaikan sidang dan terima SBT sebagai bukti kelulusan permanen." }
                ].map((step, i) => (
                  <div key={i} className="flex gap-6 group">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full border border-neutral-700 flex items-center justify-center font-black text-sm group-hover:border-violet-500 group-hover:bg-violet-500 transition-all">
                        {i + 1}
                      </div>
                      {i !== 3 && <div className="w-px h-full bg-neutral-800 mt-2"></div>}
                    </div>
                    <div className="pb-8">
                      <h4 className="text-xl font-bold mb-2 group-hover:text-violet-400 transition-colors">{step.title}</h4>
                      <p className="text-neutral-400 text-sm leading-relaxed max-w-sm">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-violet-600 rounded-[3rem] rotate-3 opacity-20 blur-2xl"></div>
              <div className="relative bg-neutral-800 border border-neutral-700 rounded-[3rem] p-8 md:p-12 shadow-2xl backdrop-blur-sm">
                <div className="space-y-8">
                  <div className="flex items-center justify-between border-b border-neutral-700 pb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-violet-500 rounded-full flex items-center justify-center">
                        <CheckCircle2 size={20} className="text-white" />
                      </div>
                      <div>
                        <div className="text-xs text-neutral-500 font-bold uppercase tracking-wider">Milestone Status</div>
                        <div className="font-bold text-white">Judul Disetujui</div>
                      </div>
                    </div>
                    <div className="text-[10px] font-mono text-neutral-500 px-3 py-1 bg-neutral-900 rounded-full border border-neutral-700">
                      SUI_TX: 0x8a...2e4
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="h-2 w-full bg-neutral-700 rounded-full overflow-hidden">
                      <div className="h-full w-[65%] bg-gradient-to-right from-violet-600 to-violet-400 rounded-full"></div>
                    </div>
                    <div className="flex justify-between text-xs font-bold uppercase tracking-tighter">
                      <span className="text-violet-400">Progress: 65%</span>
                      <span className="text-neutral-500">Target: Sidang Akhir</span>
                    </div>
                  </div>

                  <div className="p-6 bg-neutral-900/50 rounded-2xl border border-neutral-700 italic text-neutral-400 text-sm leading-relaxed">
                    &ldquo;Analisis Implementasi Delegated Proof of Stake pada Jaringan Kriptografi Lapis Kedua.&rdquo;
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-2">
                      {[1,2,3].map(i => (
                        <div key={i} className="w-8 h-8 rounded-full border-2 border-neutral-800 bg-neutral-700 flex items-center justify-center text-[10px] font-bold">
                          D{i}
                        </div>
                      ))}
                    </div>
                    <div className="text-xs text-neutral-500 font-medium">Tim Reviewer Akademik assigned.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="bg-violet-600 rounded-[3rem] p-12 md:p-24 text-left lg:text-center text-white relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_0%,transparent_100%)]"></div>
            <div className="relative z-10 max-w-2xl lg:mx-auto space-y-8">
              <h2 className="text-4xl md:text-6xl font-black tracking-tight">Siap Untuk Masa Depan Akademik Anda?</h2>
              <p className="text-violet-100 text-lg font-medium opacity-80">
                Bergabunglah dengan ribuan mahasiswa dan dosen yang telah beralih ke sistem manajemen skripsi yang lebih modern, aman, dan transparan.
              </p>
              <div className="flex flex-col sm:flex-row items-start sm:items-center lg:justify-center gap-4 pt-4">
                <Link href="/register" className="w-full sm:w-auto">
                  <Button className="w-full sm:w-auto bg-white text-violet-600 hover:bg-neutral-100 px-10 py-7 text-sm font-bold uppercase tracking-widest rounded-full shadow-xl transition-all hover:scale-105">
                    Daftar Sekarang
                  </Button>
                </Link>
                <Link href="/login" className="w-full sm:w-auto">
                  <Button variant="outline" className="w-full sm:w-auto border-white/40 text-white hover:bg-white/10 px-10 py-7 text-sm font-bold uppercase tracking-widest rounded-full transition-all">
                    Pelajari Dokumen
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 bg-neutral-50 border-t border-neutral-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-2 space-y-6">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-black">S</span>
                </div>
                <span className="text-2xl font-black tracking-tighter">SIMS</span>
              </Link>
              <p className="text-neutral-500 text-sm max-w-sm leading-relaxed font-medium">
                Sistem Informasi Manajemen Skripsi Terintegrasi Blockchain. Membawa integritas dan efisiensi ke dunia pendidikan tinggi.
              </p>
            </div>
            <div>
              <h5 className="font-bold text-sm uppercase tracking-widest mb-6 text-neutral-400">Platform</h5>
              <ul className="space-y-4 text-sm font-bold text-neutral-600">
                <li><Link href="#" className="hover:text-violet-600 transition-colors">Fitur Utama</Link></li>
                <li><Link href="#" className="hover:text-violet-600 transition-colors">Alur Kerja</Link></li>
                <li><Link href="#" className="hover:text-violet-600 transition-colors">Blockchain Sui</Link></li>
                <li><Link href="#" className="hover:text-violet-600 transition-colors">Keamanan</Link></li>
              </ul>
            </div>
            <div>
              <h5 className="font-bold text-sm uppercase tracking-widest mb-6 text-neutral-400">Kontak</h5>
              <ul className="space-y-4 text-sm font-bold text-neutral-600">
                <li><Link href="#" className="hover:text-violet-600 transition-colors">Pusat Bantuan</Link></li>
                <li><Link href="#" className="hover:text-violet-600 transition-colors">Email Kami</Link></li>
                <li><Link href="#" className="hover:text-violet-600 transition-colors">Twitter</Link></li>
                <li><Link href="#" className="hover:text-violet-600 transition-colors">GitHub</Link></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-neutral-200 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-neutral-400 text-xs font-bold uppercase tracking-[0.1em]">
              © 2026 SIMS Protocol. All Rights Reserved. Built on Sui Network.
            </p>
            <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest text-neutral-400">
              <Link href="#" className="hover:text-neutral-900 transition-colors">Privacy Policy</Link>
              <Link href="#" className="hover:text-neutral-900 transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
