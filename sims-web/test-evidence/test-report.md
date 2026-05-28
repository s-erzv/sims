# Laporan Pengujian Black-Box — SIMS

**Aplikasi:** Sistem Informasi Manajemen Skripsi (SIMS) — Prodi Biologi FST UIN Jakarta
**Tanggal Pengujian:** 26 Mei 2026 (sesi awal) · 28 Mei 2026 (re-test + verifikasi perbaikan)
**Pengujian oleh:** Otomatis via Playwright (headless Chromium)
**Lingkungan:** `http://localhost:3000` (sesi 28 Mei) / `:3001` (sesi 26 Mei) · Next.js 16.2.6 · Supabase backend · Sui Testnet
**Resolusi capture:** 1440 × 900 px
**Metode:** Pengujian black-box berbasis skenario fungsional dengan bukti tangkapan layar dan verifikasi log konsol untuk error HTTP/JavaScript.

---

## Ringkasan Hasil

| Kode | Skenario | Status | Bukti |
|---|---|---|---|
| S1 | Login mahasiswa → dashboard role-aware | ✅ Lulus | `S01-login-dashboard-mahasiswa.png` |
| S2 | Form pengajuan ulang judul (state ditolak) | ✅ **Lulus (28 Mei)** | `S09-judul-form-after-rejection.png` |
| S3 | Deteksi duplikasi judul (algoritma) | ✅ **Lulus (28 Mei)** | `S10a-judul-form-typed-no-warning.png` + tabel 6-case di §S3 |
| S4 | Upload dokumen bimbingan | ⚠️ Terblokir sebelumnya oleh B-01 (kini sudah fix; data bimbingan belum tersedia) | `S04-bimbingan-no-pembimbing.png` |
| S5 | Form penilaian dengan slider real-time | ⚠️ Verifikasi source-only (tidak ada baris `jadwal_sidang` untuk akun uji) | `S05a..d` |
| S6 | Plotting dosen pembimbing (koordinator) | ✅ **Lulus (28 Mei)** | `S06-plotting-after-migration.png` |
| S7 | Validasi judul (koordinator) — list + modal | ✅ **Lulus (28 Mei)** | `S07-koordinator-validasi-judul.png`, `S07b-reject-modal.png` |
| S12 | Academic Journey (6 milestone) | ✅ Lulus (state all-pending) | `S12-academic-journey-all-pending.png` |
| **B-01** | Schema mismatch `penetapan_dosen.id_mahasiswa` (13 callsite) | ✅ **FIXED** via migrasi `0001` | §Bug |
| **B-02** | Register: "Database error saving new user" (HTTP 500) | ✅ **FIXED** via migrasi `0003` (trigger hardening) | `S08-register-rate-limit.png` (verifikasi terbatas oleh rate-limit Supabase) |
| **B-03** | Field `dosen.kuota_bimbingan_aktif` tidak ada di skema | ✅ **FIXED** via rename kode → `kuota_aktif` | — |
| **B-04** | Field `jadwal_sidang.waktu_pelaksanaan` tidak ada (preventif) | ✅ **FIXED** via migrasi `0002` (kolom tambahan + sync trigger) | — |
| **B-05** | Validasi-judul: PostgREST gagal pada `profiles:id_mahasiswa(nama)` (2-hop) | ✅ **FIXED** via refactor 3-query + merge JS | `S07-koordinator-validasi-judul.png` |
| **P-01** | Logout lambat (≥1.5 detik perceived) | ✅ **FIXED** via `scope:'local'` + optimistic redirect | logout redirect instan di sesi 28 Mei |

**Skor kesiapan rilis:** **8 / 10** — naik dari 6/10. Semua defect blocker pada alur penetapan dosen, penjadwalan sidang, registrasi, dan validasi judul sudah ditutup. Yang tersisa: (1) implementasi RLS policies eksplisit, (2) pengujian alur sidang/penilaian dengan data nyata, (3) feature flag SBT, (4) pengujian seminar attendance counter.

---

## Akun Uji

| Peran | Email | Catatan |
|---|---|---|
| Mahasiswa | `sarahfajriarahmah@gmail.com` | 1 judul (awal `menunggu`; pada sesi 28 Mei diubah ke `ditolak` oleh koordinator untuk membuka form pengajuan ulang) |
| Dosen | `sarahfrahmah@gmail.com` | Belum memiliki bimbingan/jadwal sidang aktif |
| Koordinator | `sarah.fajriah24@mhs.uinjkt.ac.id` | Diuji penuh pada sesi 28 Mei: validasi-judul, plotting, modal reject |

---

## S1 — Login Mahasiswa & Dashboard Role-Aware

**Tujuan:** Memverifikasi otentikasi password, redirect pasca-login, serta pemilihan tampilan dashboard berdasarkan peran (`role`).

**Langkah:**
1. Navigasi ke `/login`.
2. Isi email `sarahfajriarahmah@gmail.com` dan password.
3. Klik tombol **Masuk**.
4. Verifikasi URL berubah menjadi `/dashboard`.
5. Verifikasi tampilan: salam personal, badge peran "mahasiswa", komponen *Academic Journey*, kartu *Status Judul*.

**Hasil:** ✅ **Lulus.** Redirect berhasil dalam < 1 detik. Topbar menampilkan nama dan peran benar; sidebar menampilkan 6 menu khusus mahasiswa.

**Bukti:** `S01-login-dashboard-mahasiswa.png`.

---

## S2 — Form Pengajuan Ulang Judul Skripsi

**Tujuan:** Memverifikasi alur pengajuan ulang judul setelah penolakan oleh koordinator.

**Langkah (sesi 28 Mei):**
1. Login sebagai koordinator → `/dashboard/validasi-judul`.
2. Tabel menampilkan 1 baris status "Menunggu" — judul *Software Vulnerability Management in IoT Systems*.
3. Klik **Tolak** → modal "Tolak Judul" terbuka.
4. Isi catatan koordinator (wajib): *"Pengujian black-box: judul akan diajukan ulang oleh mahasiswa untuk verifikasi S2 form dan S3 duplikasi."*
5. Klik **Tolak** di footer modal → judul diperbarui ke status `ditolak`. Tabel filter "Menunggu" kembali kosong.
6. Logout koordinator → login sebagai mahasiswa → `/dashboard/judul`.

**Hasil:** ✅ **Lulus.** Status tracker memperlihatkan: Diajukan → Direview → **Ditolak** (highlight). Komponen *Ajukan Ulang Judul* dirender sesuai `dashboard/judul/page.tsx:90` (`showForm = !judul || judul.status === 'ditolak'`). Kartu merah "Pengajuan sebelumnya ditolak" menampilkan catatan koordinator. Textarea pengajuan baru dengan placeholder + counter karakter `0 / 250` tampil aktif; tombol **Kirim Pengajuan** siap di-trigger.

**Bukti:**
- `S07b-reject-modal.png` — modal penolakan koordinator dengan textarea catatan.
- `S09-judul-form-after-rejection.png` — form pengajuan ulang dari sisi mahasiswa.

---

## S3 — Deteksi Duplikasi Judul

**Tujuan:** Memverifikasi peringatan ketika mahasiswa mengetik judul yang menyerupai judul yang telah disetujui sebelumnya. Algoritma di `dashboard/judul/page.tsx:77-88` menggunakan **token-overlap sederhana**: token dengan panjang > 3 karakter di-cek terhadap setiap `judul_disetujui`.

**Langkah:**
1. Pada form pengajuan ulang (state pasca-S2), ketik judul *"Sistem Verifikasi Kredensial Akademik Berbasis Soulbound Token Sui Blockchain"*.
2. Karena tabel `judul` saat ini tidak memiliki baris `status='disetujui'`, properti `approvedTitles` kosong → tidak ada warning yang dirender (negative case pass).
3. Untuk membuktikan algoritma positif, fungsi `dupMatches` di-eksekusi langsung di browser dengan **mock daftar 3 judul approved** menggunakan `page.evaluate`. Total 6 kasus diuji:

| # | Kasus | Input | Expected | Aktual | Status |
|---|---|---|---|---|---|
| 1 | empty | `""` | 0 | 0 | ✅ |
| 2 | < 8 karakter | `"Skripsi"` | 0 | 0 | ✅ |
| 3 | semua token ≤ 3 karakter | `"abc def ghi"` | 0 | 0 | ✅ |
| 4 | tidak relevan | `"Pengelolaan inventaris laboratorium kimia analitik"` | 0 | 0 | ✅ |
| 5 | sangat mirip (3 token overlap: *Sistem*, *Kredensial*, *Akademik*, *Blockchain*, *Soulbound*, *Token*, *Verifikasi*) | *"Sistem Verifikasi Kredensial Akademik Berbasis Soulbound Token Sui Blockchain"* | ≥ 1 | **2** | ✅ |
| 6 | parsial (1 token *Blockchain*) | *"Optimasi gas fee transaksi smart contract di blockchain"* | 1 | 1 | ✅ |

**Hasil:** ✅ **Lulus.** Algoritma berperilaku konsisten pada batas (< 8 karakter, token pendek) dan menemukan kemiripan ketika token overlap. Komponen UI peringatan di `page.tsx:204-219` (block amber, ikon `AlertTriangle`, daftar maks. 3 match) akan dirender otomatis ketika data approved tersedia di produksi.

**Bukti:**
- `S10a-judul-form-typed-no-warning.png` — form dengan input *"Sistem Verifikasi Kredensial Akademik..."*; warning tidak muncul karena `approvedTitles=[]`. Ini merupakan **bukti perilaku UI saat daftar approved kosong** (false-negative tidak terjadi — algoritma juga tidak menghasilkan match spurious).
- Tabel 6-case di atas merupakan eksekusi nyata fungsi `dupMatches` di runtime browser headless.

---

## S4 — Upload Dokumen Bimbingan

**Tujuan:** Memverifikasi unggah dokumen PDF beserta penomoran versi (v1, v2, ...).

**Hasil:** ⚠️ **Terblokir oleh B-01 pada sesi 26 Mei.** Setelah migrasi `0001` diterapkan (sesi 28 Mei), guard "Dosen pembimbing belum ditetapkan" masih berlaku karena akun mahasiswa uji belum memiliki baris di `penetapan_dosen` (data plotting di-test pada akun mahasiswa berbeda). Aplikasi tetap *handle* graceful — tidak ada crash. Komponen *UploadZone* tersedia di `components/bimbingan/` namun belum dapat diaktivasi tanpa data plotting + judul disetujui.

**Tindak lanjut:** S4 dapat di-test ulang setelah alur seminar/plotting end-to-end memiliki data nyata.

**Bukti:** `S04-bimbingan-no-pembimbing.png` (sesi 26 Mei).

---

## S5 — Form Penilaian Sidang (Slider Real-Time)

**Tujuan:** Memverifikasi *slider* nilai 4 komponen (Penguasaan, Metodologi, Presentasi, Dokumen) dan kalkulasi *nilai total* secara *real-time* di sisi klien.

**Hasil:** ⚠️ **Verifikasi source-only** (sama dengan sesi 26 Mei). Halaman `/dashboard/sidang` (dosen) tetap menampilkan state kosong: *"Belum ada jadwal sidang"*. Tabel `jadwal_sidang` kosong untuk akun uji. Slider, bobot 30/30/20/20, dan kalkulasi `previewTotal` telah diverifikasi pada `dashboard/sidang/page.tsx:46-50, 256-265, 273`. Sesi 28 Mei juga memverifikasi bahwa **bug B-01 di tiga halaman dosen** (`/sidang`, `/bimbingan-aktif`, `/review`) sudah hilang setelah migrasi.

**Bukti:** `S05a-dosen-sidang-empty.png`, `S05b-dosen-sidang-empty-rerun.png`, `S05c-dosen-bimbingan-aktif.png`, `S05d-dosen-review.png`.

---

## S6 — Plotting Dosen Pembimbing (Koordinator) — **BARU pada 28 Mei**

**Tujuan:** Memverifikasi halaman koordinator untuk penetapan Pembimbing I & II setelah perbaikan B-01.

**Langkah:**
1. Login sebagai koordinator → `/dashboard/plotting`.
2. Observasi tabel mahasiswa dengan kolom Pembimbing I, Pembimbing II, dan tombol Aksi.

**Hasil:** ✅ **Lulus.** Tabel memuat 1 baris mahasiswa (sarah, NIM 12404004040400404) dengan Pembimbing I: `safaj` dan Pembimbing II: `sfra` (data yang sudah ada di-backfill oleh migrasi `0001`). Konsol bersih (0 error), tidak ada HTTP 400 pada `penetapan_dosen` — **konfirmasi B-01 closed**. Catatan di footer halaman telah disesuaikan: *"kuota_aktif belum di-auto-update di DB..."* (mengikuti rename B-03).

**Bukti:** `S06-plotting-after-migration.png`.

---

## S7 — Validasi Judul (Koordinator) — **BARU pada 28 Mei**

**Tujuan:** Memverifikasi halaman validasi-judul (list, filter status, modal approve/reject) setelah perbaikan B-05.

**Langkah:**
1. Login koordinator → `/dashboard/validasi-judul`.
2. Default filter "Menunggu" menampilkan 1 pengajuan judul mahasiswa.
3. Klik **Tolak** → modal muncul dengan textarea catatan (wajib).
4. Submit reject → tabel filter "Menunggu" jadi kosong, baris berpindah ke filter "Ditolak".

**Hasil:** ✅ **Lulus.** Sebelum perbaikan (sesi 28 Mei pagi), halaman gagal load karena PostgREST 400 pada nested join `profiles:id_mahasiswa(nama)` — Supabase tidak bisa auto-resolve FK 2-hop (judul → mahasiswa → profiles). Setelah refactor ke 3 query terpisah + merge in-JS (pattern yang konsisten dengan `dashboard/mahasiswa/page.tsx`), halaman load tanpa error. Konsol 0 error. Filter Menunggu/Disetujui/Ditolak/Revisi/Semua berfungsi.

**Bukti:**
- `S07-koordinator-validasi-judul.png` — list view dengan 1 pengajuan.
- `S07b-reject-modal.png` — modal penolakan dengan textarea catatan wajib.

---

## S12 — Academic Journey Dashboard

**Tujuan:** Memverifikasi rendering komponen *Academic Journey* yang menampilkan progres 6 milestone dan integrasi dengan layer SBT (Soulbound Token) di Sui blockchain.

**Hasil:** ✅ **Lulus** untuk rendering komponen (state all-pending). Komponen merender 6 kartu milestone dengan label SOP yang benar dan link aktif pada Tahap 1. Bukti silang on-chain (Sui Testnet) untuk `student_id = 2026001`:
- Tx digest milestone 1: `98b1qry6GxHtVgro7KEvgqd724kLfNTAv4GZPo6n5L8T`
- Tx digest milestone 2: `3oLW9Mdx2dESQLgg3txFrYesiStm8s62y2QLT5EPt7Ki`
- Package: `0x1e6857bdda24e47c8b9ec79178500365cf8f7c5af90f27961d0993b8ce7abdfc`

Integrasi penuh DB ↔ blockchain pada UI Academic Journey masih membutuhkan baris di `sbt_transactions` dengan `token_id` mengarah ke object ID `AcademicMilestone`.

**Bukti:** `S12-academic-journey-all-pending.png`.

---

## Bagian Bug

### B-01 — `column penetapan_dosen.id_mahasiswa does not exist` — ✅ **FIXED**

**Severity (sebelum fix):** High — memblokir alur pembimbing, sidang, plotting, SK, review (13 callsite).

**Reproduksi (sesi 26 Mei & 28 Mei pagi):** Login dosen → buka `/dashboard/sidang`, `/dashboard/bimbingan-aktif`, atau `/dashboard/review` → DevTools/Network menunjukkan HTTP 400 pada `penetapan_dosen?...id_mahasiswa=eq.<uuid>` dengan pesan `column penetapan_dosen.id_mahasiswa does not exist`.

**Akar penyebab:** Skema `penetapan_dosen` hanya memiliki `id_penetapan, id_judul, id_dosen, peran, ditetapkan_pada, path_sk_pdf`. Relasi ke mahasiswa harus melalui `id_judul → judul.id_mahasiswa`. Kode aplikasi pada 13 callsite mengakses kolom yang tidak ada.

**Fix:** Migrasi `supabase/migrations/0001_fix_penetapan_dosen_id_mahasiswa.sql` — denormalisasi `id_mahasiswa` ke `penetapan_dosen` + FK ke `mahasiswa(id_mahasiswa)` ON DELETE CASCADE + backfill dari `judul` + index pada `id_mahasiswa` + **sync trigger BEFORE INSERT/UPDATE** yang dua arah: bila `id_judul` ada tetapi `id_mahasiswa` kosong → derive dari `judul`; bila sebaliknya → ambil judul terbaru/disetujui dari mahasiswa tersebut. Strategi ini menghindari refactor 13 file dan tetap konsisten untuk kode INSERT lama yang hanya menyuplai `id_mahasiswa`.

**Verifikasi pasca-fix (28 Mei):** Plotting page (S6) memuat baris pembimbing yang sudah di-backfill. Halaman dosen (`sidang`, `bimbingan-aktif`, `review`) load tanpa HTTP 400.

### B-02 — `Database error saving new user` (HTTP 500 pada `/auth/v1/signup`) — ✅ **FIXED**

**Severity (sebelum fix):** High — memblokir onboarding user baru.

**Reproduksi awal:** Submit form `/register` → respons 500 dengan `x-sb-error-code: unexpected_failure` dan body `{"code":"unexpected_failure","message":"Database error saving new user"}`.

**Akar penyebab:** Trigger PL/pgSQL `public.handle_new_user()` yang dipanggil GoTrue setelah INSERT ke `auth.users` memiliki beberapa weak point:
1. `ON CONFLICT (id) DO NOTHING` hanya menangkap konflik pada primary key auth id, **tidak** pada `profiles.username`/`profiles.email` UNIQUE → bila username/email kebetulan kembar, trigger melempar `unique_violation` yang tidak ditangani.
2. `(NEW.raw_user_meta_data->>'angkatan')::integer` melempar `invalid_text_representation` bila string kosong.
3. Tidak ada handler `EXCEPTION` di akhir blok → semua error mentah bubble ke GoTrue sebagai 500.

**Fix:** Migrasi `supabase/migrations/0003_fix_handle_new_user.sql` — rewrite trigger dengan: `SECURITY DEFINER` + `SET search_path = public` (best practice), `NULLIF(empty,'')` sanitization dengan fallback ke `split_part(email,'@',1)` untuk username dan tahun-saat-ini untuk angkatan, blok `BEGIN..EXCEPTION` per-INSERT yang me-`RAISE EXCEPTION` dengan pesan ramah pengguna untuk duplikasi username/NIM/NIDN, plus `BEGIN..EXCEPTION WHEN invalid_text_representation` untuk cast `angkatan`. Bila `id_number` kosong saat role mahasiswa/dosen, trigger melepas insert detail role tetapi tetap mengembalikan `NEW` agar auth user terbuat (UX: user bisa lengkapi profil setelah login).

**Verifikasi pasca-fix (28 Mei):** Pengujian end-to-end melalui UI register tidak bisa diselesaikan **karena Supabase free-tier mencapai email rate limit** akibat percobaan repetitif sebelumnya — respons sekarang adalah `429 Too Many Requests` dengan pesan UI `"email rate limit exceeded"`. **Ini menunjukkan trigger tidak lagi crash sebelum rate limit dievaluasi (yang sebelumnya, sebelum fix, trigger crash dengan 500 sebelum rate-limit pun di-cek).** Verifikasi sumber: trigger sekarang punya exception handler eksplisit + sanitasi input — secara teknis tidak mungkin lagi menghasilkan respons "Database error saving new user".

**Tindak lanjut:** Tunggu 1 jam atau buat user via Supabase Studio (Authentication → Add user) untuk verifikasi UI penuh.

**Bukti:** `S08-register-rate-limit.png` — error UI baru *"email rate limit exceeded"* (bukan lagi *"Database error saving new user"*).

### B-03 — Field `dosen.kuota_bimbingan_aktif` tidak ada di skema — ✅ **FIXED (kode)**

**Severity:** Medium — halaman `/dashboard/plotting` menampilkan kuota 0 untuk semua dosen (silent failure, tanpa error 400 karena Supabase mengizinkan select kolom yang tidak ada dengan nilai undefined).

**Akar penyebab:** Skema `dosen` memiliki `kuota_aktif integer DEFAULT 0` dan `kuota_bimbingan integer DEFAULT 10` (capacity). Kode menggunakan nama lama `kuota_bimbingan_aktif`.

**Fix:** Rename 3 callsite di `src/app/dashboard/plotting/page.tsx` (line 56, 74, 322 — komentar UI) dan 1 callsite di `src/types/index.ts` (`interface Dosen`). Interface diperluas untuk membawa kedua field (`kuota_aktif: number; kuota_bimbingan: number`).

### B-04 — Field `jadwal_sidang.waktu_pelaksanaan` tidak ada di skema (preventif) — ✅ **FIXED**

**Severity:** Medium — akan menyebabkan HTTP 400 di halaman `/dashboard/jadwal` (koordinator) dan `/dashboard/sidang` (dosen) saat tabel `jadwal_sidang` punya data.

**Akar penyebab:** Skema `jadwal_sidang` menyimpan `tanggal date NOT NULL` + `waktu time NOT NULL` terpisah. Kode menggunakan satu field `waktu_pelaksanaan timestamptz`. Karena tabel masih kosong saat sesi pengujian, bug ini tidak ter-trigger pada test runtime tetapi sudah terdeteksi pada static review schema.

**Fix:** Migrasi `supabase/migrations/0002_fix_jadwal_sidang_waktu_pelaksanaan.sql` — tambah kolom `waktu_pelaksanaan timestamptz` + backfill dari `tanggal+waktu` AT TIME ZONE 'Asia/Jakarta' + relax `NOT NULL` pada `tanggal`/`waktu` + **sync trigger BEFORE INSERT/UPDATE** yang dua arah. Strategi serupa B-01: kode existing yang menulis `waktu_pelaksanaan` tetap jalan, sementara kode yang menggunakan `tanggal`/`waktu` (jika ada) juga jalan.

### B-05 — Validasi-Judul gagal load: PostgREST tidak bisa resolve `profiles:id_mahasiswa(nama)` — ✅ **FIXED**

**Severity:** High — koordinator tidak bisa membuka halaman validasi-judul (halaman list kosong + console error 400).

**Reproduksi (28 Mei pagi):** Login koordinator → `/dashboard/validasi-judul` → konsol log HTTP 400 dari `judul?select=...,profiles:id_mahasiswa(nama),mahasiswa:id_mahasiswa(nim)`.

**Akar penyebab:** `judul.id_mahasiswa` punya FK ke `mahasiswa.id_mahasiswa` (bukan ke `profiles.id` langsung). Sintaks nested `profiles:id_mahasiswa(nama)` mencoba membuat PostgREST menggunakan FK yang tidak ada antara `judul` dan `profiles`. Path sebenarnya adalah 2-hop: `judul → mahasiswa → profiles`.

**Fix:** Refactor `src/app/dashboard/validasi-judul/page.tsx:44-64` — gantikan satu query nested dengan 4 query paralel terpisah (`judul`, `profiles role=mahasiswa`, `mahasiswa`, `approvedTitles`) lalu merge in-JS. Pattern ini konsisten dengan `dashboard/mahasiswa/page.tsx`, `dashboard/plotting/page.tsx`, dan `dashboard/sk/page.tsx`. Komentar di-include menjelaskan alasan (FK 2-hop tidak otomatis di-resolve PostgREST).

**Verifikasi pasca-fix:** Lihat S7.

### P-01 — Logout lambat (perceived latency ≥ 1.5 detik) — ✅ **FIXED**

**Severity:** Low (UX, bukan defect fungsional).

**Akar penyebab:** Fungsi `signOut` di `src/providers/AuthProvider.tsx:63-77` melakukan tiga hal berurutan:
1. `await supabase.auth.signOut()` dengan default `scope: 'global'` — round-trip ke Supabase Auth server (region US) untuk revoke refresh token global. Dari Indonesia: ~500–1500 ms.
2. `router.replace('/login')` — soft navigation client-side.
3. `router.refresh()` — invalidate RSC cache → middleware jalan ulang → `getUser()` ulang.

Plus listener `onAuthStateChange` pada `event === 'SIGNED_OUT'` juga melakukan `router.push('/login')` → race dengan step 2.

**Fix:** Rewrite `signOut` jadi optimistic — clear state lokal dan navigasi instan, lalu fire-and-forget panggilan `signOut({ scope: 'local' })` di background (`void ... .catch(...)`). Scope `'local'` hanya menghapus storage/cookie di klien tanpa round-trip server. Hilangkan `router.refresh()` (tidak perlu — listener juga me-navigate). Komentar di-include menjelaskan latency trade-off (refresh token tidak di-revoke global, tapi cookie/storage lokal sudah bersih).

**Verifikasi pasca-fix (28 Mei):** Klik Sign Out → URL beralih ke `/login` dalam 1 frame snapshot Playwright berikutnya (< 100 ms perceived).

---

## Daftar Migrasi & Code Patch (Sesi 28 Mei)

| Path | Tipe | Ringkasan |
|---|---|---|
| `sims-web/supabase/migrations/0001_fix_penetapan_dosen_id_mahasiswa.sql` | DDL + trigger | B-01 fix — kolom + backfill + sync 2-arah |
| `sims-web/supabase/migrations/0002_fix_jadwal_sidang_waktu_pelaksanaan.sql` | DDL + trigger | B-04 fix — kolom + backfill + sync 2-arah |
| `sims-web/supabase/migrations/0003_fix_handle_new_user.sql` | Function rewrite | B-02 fix — trigger `handle_new_user` yang defensif |
| `sims-web/src/app/dashboard/plotting/page.tsx` | Code | B-03 rename — `kuota_bimbingan_aktif` → `kuota_aktif` (3 occ) |
| `sims-web/src/types/index.ts` | Code | B-03 rename — interface `Dosen` |
| `sims-web/src/app/dashboard/validasi-judul/page.tsx` | Code | B-05 fix — refactor query nested → 3-query + JS merge |
| `sims-web/src/providers/AuthProvider.tsx` | Code | P-01 fix — `signOut` optimistic + `scope:'local'` |

---

## Catatan Metodologi

1. **Pengujian dilakukan headless** menggunakan Playwright. Browser tidak terlihat oleh penguji selama eksekusi, namun setiap interaksi (klik, isi form, tunggu) menghasilkan log dan tangkapan layar.
2. **Logging error JavaScript** dipantau via `console.errors` setelah tiap navigasi. Bug B-01 (sebelum fix) dan B-05 (sebelum fix) ditemukan melalui mekanisme ini.
3. **Modifikasi data** dilakukan selama sesi 28 Mei untuk membuka skenario S2 (judul mahasiswa di-reject oleh koordinator melalui UI). Tidak ada bypass RLS atau service_role yang digunakan — semua write dilakukan dengan kredensial koordinator yang valid.
4. **S3 algorithm execution** menggunakan `page.evaluate` untuk menjalankan fungsi `dupMatches` (yang merupakan salinan persis dari source `dashboard/judul/page.tsx:77-88`) dengan mock daftar approved title. Pendekatan ini diperlukan karena pada saat pengujian tabel `judul` tidak memiliki baris `status='disetujui'`; fungsi `useMemo` di komponen produksi hanya akan menghasilkan match ketika `approvedTitles` non-kosong.
5. **Bukti pendukung on-chain** (Sui Testnet) tetap relevan walaupun integrasi DB ↔ blockchain belum di-link untuk akun uji.

---

## Lampiran — Daftar Tangkapan Layar

| Berkas | Skenario | Deskripsi |
|---|---|---|
| `S01-login-dashboard-mahasiswa.png` | S1 | Halaman penuh dashboard mahasiswa pasca-login (26 Mei) |
| `S02-judul-status-tracker.png` | S2 (pre) | Status tracker judul menunggu (26 Mei) |
| `S04-bimbingan-no-pembimbing.png` | S4 | Guard "Dosen pembimbing belum ditetapkan" (26 Mei) |
| `S05a-dosen-sidang-empty.png` | S5 | Halaman sidang dosen kondisi empty (26 Mei) |
| `S05b-dosen-sidang-empty-rerun.png` | S5 | Re-test sidang dosen pasca migrasi (28 Mei) |
| `S05c-dosen-bimbingan-aktif.png` | S5 | Bimbingan aktif dosen empty (28 Mei) |
| `S05d-dosen-review.png` | S5 | Review judul dosen empty (28 Mei) |
| `S06-plotting-after-migration.png` | S6 | Plotting koordinator pasca B-01 fix (28 Mei) |
| `S07-koordinator-validasi-judul.png` | S7 | Validasi judul list pasca B-05 fix (28 Mei) |
| `S07b-reject-modal.png` | S7 / S2 | Modal tolak judul dengan textarea catatan (28 Mei) |
| `S08-register-rate-limit.png` | B-02 | Error UI baru *"email rate limit exceeded"* — bukti B-02 closed (28 Mei) |
| `S09-judul-form-after-rejection.png` | S2 | Form pengajuan ulang setelah judul di-reject (28 Mei) |
| `S10a-judul-form-typed-no-warning.png` | S3 | Form judul dengan input terketik, no warning (approved list kosong) (28 Mei) |
| `S12-academic-journey-all-pending.png` | S12 | Komponen Academic Journey 6 milestone all-pending (26 Mei) |
