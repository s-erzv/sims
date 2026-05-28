'use client';

import { Navbar } from '@/components/landing/Navbar';
import { Button } from '@/components/ui/Button';
import { Award, ShieldCheck, FileText, Users, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white selection:bg-black selection:text-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center lg:text-left">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8 max-w-2xl mx-auto lg:mx-0">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 text-neutral-600 text-xs font-bold uppercase tracking-widest border border-neutral-200">
                <ShieldCheck size={14} className="text-black" />
                Sui Blockchain Integration
              </div>
              <h1 className="text-5xl lg:text-7xl font-black tracking-tighter leading-[0.9] text-neutral-900">
                Manajemen Skripsi <br />
                <span className="text-neutral-400">Terverifikasi.</span>
              </h1>
              <p className="text-lg lg:text-xl text-neutral-500 leading-relaxed max-w-lg">
                Sistem informasi modern untuk mengelola seluruh alur skripsi, dari pengajuan judul hingga sertifikasi permanen berbasis Soulbound Tokens (SBT).
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <Link href="/register">
                  <Button className="w-full sm:w-auto px-8 py-4 text-base font-bold shadow-xl shadow-neutral-200">
                    Mulai Sekarang
                    <ArrowRight size={18} />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button variant="outline" className="w-full sm:w-auto px-8 py-4 text-base font-bold">
                    Masuk ke Akun
                  </Button>
                </Link>
              </div>
            </div>
            <div className="hidden lg:block relative">
              <div className="absolute inset-0 bg-neutral-100 rounded-[4rem] rotate-3 scale-95 opacity-50 border border-neutral-200"></div>
              <div className="relative bg-white border border-neutral-100 rounded-[4rem] p-12 shadow-2xl">
                <div className="space-y-6">
                  <div className="flex items-center gap-4 p-6 bg-neutral-50 rounded-3xl border border-neutral-100">
                    <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center text-white">
                      <Award size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-neutral-900">SBT Milestone Minted</h4>
                      <p className="text-xs text-neutral-400 font-medium font-mono">0x4704...5e1dd5f8</p>
                    </div>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span className="text-sm font-bold text-neutral-900 uppercase tracking-wide">Status: Judul Disetujui</span>
                    </div>
                    <div className="h-2 w-full bg-neutral-100 rounded-full overflow-hidden">
                      <div className="h-full w-3/4 bg-black rounded-full"></div>
                    </div>
                    <p className="text-sm text-neutral-400 italic font-medium leading-relaxed">
                      &ldquo;Implementasi Smart Contract pada Sistem Manajemen Kredensial Akademik...&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Background Decorative Element */}
        <div className="absolute top-0 right-0 -mr-24 mt-48 w-[800px] h-[800px] bg-neutral-50 rounded-full mix-blend-multiply filter blur-3xl opacity-70"></div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-neutral-50 border-y border-neutral-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-20 space-y-4">
            <h2 className="text-3xl lg:text-4xl font-black tracking-tighter text-neutral-900">Fitur Utama</h2>
            <p className="text-neutral-500 font-medium">Dirancang untuk efisiensi akademik dan keamanan data permanen.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: FileText,
                title: "Pelacakan Milestone",
                desc: "Kelola seluruh tahap skripsi secara terstruktur, dari pengajuan judul, bimbingan, hingga sidang akhir."
              },
              {
                icon: Award,
                title: "Verifikasi Blockchain",
                desc: "Setiap milestone yang tercapai akan di-minting sebagai Soulbound Token (SBT) di jaringan Sui."
              },
              {
                icon: Users,
                title: "Kolaborasi Real-time",
                desc: "Dosen dan mahasiswa dapat berinteraksi langsung melalui catatan bimbingan dan manajemen dokumen terpusat."
              }
            ].map((feature, i) => (
              <div key={i} className="bg-white p-10 rounded-[3rem] border border-neutral-100 hover:shadow-xl transition-all group">
                <div className="w-16 h-16 bg-neutral-50 rounded-2xl flex items-center justify-center text-black mb-8 group-hover:bg-black group-hover:text-white transition-colors">
                  <feature.icon size={32} />
                </div>
                <h3 className="text-xl font-bold text-neutral-900 mb-4 tracking-tight">{feature.title}</h3>
                <p className="text-neutral-500 leading-relaxed font-medium">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section id="workflow" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-10">
              <h2 className="text-4xl font-black tracking-tighter text-neutral-900">Alur Kerja yang Intuitif</h2>
              <div className="space-y-6">
                {[
                  "Registrasi dengan NIM/NIDN terverifikasi.",
                  "Pengajuan judul skripsi ke Koordinator.",
                  "Sesi bimbingan berkala dengan upload dokumen.",
                  "Penerbitan SBT permanen setelah milestone disetujui."
                ].map((step, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm font-bold shrink-0">
                      {i + 1}
                    </div>
                    <p className="text-lg font-bold text-neutral-700">{step}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-neutral-900 rounded-[4rem] p-12 text-white shadow-2xl relative overflow-hidden">
              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-800 text-neutral-400 text-[10px] font-bold uppercase tracking-widest w-fit">
                  Security Protocol
                </div>
                <h3 className="text-2xl font-bold tracking-tight">Data Aman & Transparan</h3>
                <p className="text-neutral-400 leading-relaxed font-medium">
                  SIMS menggunakan infrastruktur PostgreSQL yang tangguh dan Sui Network untuk memastikan tidak ada pemalsuan kredensial akademik.
                </p>
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="p-4 rounded-2xl bg-neutral-800/50 border border-neutral-800">
                    <div className="text-2xl font-black mb-1">100%</div>
                    <div className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Immutable Data</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-neutral-800/50 border border-neutral-800">
                    <div className="text-2xl font-black mb-1">24/7</div>
                    <div className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Verified Access</div>
                  </div>
                </div>
              </div>
              <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 bg-white border-t border-neutral-100">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-center md:text-left">
            <span className="text-xl font-black tracking-tighter text-neutral-900">SIMS</span>
            <p className="text-sm text-neutral-400 mt-2 font-medium">© 2026 Sistem Informasi Manajemen Skripsi. <br className="md:hidden" /> Crafted with intentionality.</p>
          </div>
          <div className="flex items-center gap-8 text-xs font-bold text-neutral-400 uppercase tracking-widest">
            <Link href="#" className="hover:text-black transition-colors">Twitter</Link>
            <Link href="#" className="hover:text-black transition-colors">GitHub</Link>
            <Link href="#" className="hover:text-black transition-colors">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
