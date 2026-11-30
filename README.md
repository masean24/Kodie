<p align="center">
  <img src="docs/aset/kodie-readme-header.svg" alt="Kodie: bimbel coding dan teknologi daring TK sampai SMA" width="100%">
</p>

# Kodie — Platform Bimbel Coding & Teknologi Daring TK–SMA & Simulasi Jurusan IT

> **From Hello World to Hello Future**

**Kodie** adalah platform bimbingan belajar (bimbel) coding dan teknologi daring yang terjangkau untuk anak **TK B, SD, SMP, hingga SMA** di seluruh Indonesia, dilengkapi program unggulan **Simulasi Jurusan IT**, coding playground **Kodie Lab** dengan **Bit-Cat Mentor** (AI Socratic Debugger), serta asisten belajar virtual **Kiko**.

Pengajar di Kodie adalah mahasiswa bidang IT, lulusan, dan pencari kerja paruh waktu terverifikasi (KTP/KTM, SKCK, dan wawancara) yang mengajar dengan **Teaching Playbook** terstandar serta mendapatkan penghasilan berbasis **bagi hasil 30%–40%**.

> **Apa bedanya Kodie?** Bimbel coding TK–SMA yang diajar mahasiswa dan talenta muda, dengan playground coding gratis tanpa akun dan mentor AI yang bertanya balik, bukan memberi jawaban jadi.

Karya ini dikembangkan untuk kompetisi **Software Development SEVENT X (Kategori Website)** dengan dukungan terhadap dua pilar SDGs:
- **SDG 4 (Quality Education):** Memperluas akses pendidikan coding dan literasi digital berkualitas sejak usia dini (TK B hingga SMA) serta membantu siswa memilih jurusan kuliah IT melalui pengalaman praktik langsung.
- **SDG 8 (Decent Work and Economic Growth):** Membuka peluang kerja paruh waktu yang fleksibel, layak, dan transparan melalui skema bagi hasil **30%–40%** dan kode referral bagi mahasiswa serta talenta IT. Buktinya bisa dilihat langsung di halaman rekrutmen [`/karier`](https://kodie.xevora.me/karier) dan halaman **Penghasilan** pengajar (`/mengajar/penghasilan`, login `pengajar1@seventx.id`): honor per sesi, bagi hasil per siswa, dan kode referral.

---

## Daftar Isi

- [Tautan Penting](#tautan-penting)
- [Coba Kodie dalam 5 Menit](#coba-kodie-dalam-5-menit)
- [Tim Pengembang](#tim-pengembang)
- [Program Belajar](#program-belajar)
- [Fitur Utama Platform](#fitur-utama-platform)
- [Arsitektur & Teknologi](#arsitektur--teknologi)
- [Akun Demo untuk Juri](#akun-demo-untuk-juri)
- [Struktur Monorepo](#struktur-monorepo)
- [Cara Menjalankan Secara Lokal](#cara-menjalankan-secara-lokal)
- [Deployment Produksi](#deployment-produksi)

---

## Tautan Penting

| Kategori | Tautan |
| --- | --- |
| **Website Produksi (Live Demo)** | [https://kodie.xevora.me](https://kodie.xevora.me) |
| **Video Demo (YouTube)** | [https://youtu.be/0zwR_tM6IeY](https://youtu.be/0zwR_tM6IeY) |
| **Repository GitHub** | [https://github.com/masean24/Kodie](https://github.com/masean24/Kodie) |
| **Dokumen Spesifikasi (PRD)** | [`docs/PRD.md`](docs/PRD.md) |
| **Log Keputusan Arsitektur** | [`docs/KEPUTUSAN.md`](docs/KEPUTUSAN.md) |
| **Serah Terima Kontrak BE → FE** | [`docs/SERAH-TERIMA-FE.md`](docs/SERAH-TERIMA-FE.md) |
| **Panduan Backend & Supabase** | [`backend/README.md`](backend/README.md) |
| **Panduan Deploy Frontend (Coolify)** | [`frontend/DEPLOY-COOLIFY.md`](frontend/DEPLOY-COOLIFY.md) |
| **Riwayat Handoff Frontend** | [`frontend/HANDOFF.md`](frontend/HANDOFF.md) |

---

## Coba Kodie dalam 5 Menit

Jalur singkat untuk melihat fitur terkuat Kodie di [kodie.xevora.me](https://kodie.xevora.me). Langkah 1–2 tanpa akun; langkah 3–5 memakai [akun demo](#akun-demo-untuk-juri) (password sama untuk semua akun).

| # | Coba ini | Yang terlihat |
| --- | --- | --- |
| 1 | Buka [`/tes-minat`](https://kodie.xevora.me/tes-minat), jawab 12 soal | Persentase minat 4 bidang IT, saran jurusan kuliah, dan program yang cocok. Tanpa akun |
| 2 | Buka [`/lab?mode=python`](https://kodie.xevora.me/lab?mode=python), hapus tanda titik dua di akhir baris `for` | Lencana **Cek** muncul di baris itu. Klik untuk melihat pertanyaan pemandu Bit-Cat Mentor, bukan kunci jawaban |
| 3 | Masuk sebagai `ortu1@seventx.id` | Dashboard orang tua: anak dengan jenjang berbeda, jadwal, laporan sesi dari pengajar, dan rekomendasi langkah belajar berikutnya |
| 4 | Masuk sebagai `pengajar1@seventx.id`, buka **Penghasilan** | Bagi hasil 30% per siswa (40% lewat kode referral): bukti peluang kerja layak bagi mahasiswa (SDG 8) |
| 5 | Masuk sebagai `admin@seventx.id` | Statistik platform, verifikasi pembayaran dan pengajar, serta live chat yang bisa diambil alih dari Kiko |

---

## Tim Pengembang

| Nama | Peran |
| --- | --- |
| **Mgs. M. Fahim Rahmatullah** | Frontend Engineer (Next.js App Router, UI/UX, Kodie Lab, Aksesibilitas & Performa) |
| **Raihan Daris Ramadhan** | Backend Engineer & AI Integration (Supabase RLS/RPC, Google Meet API, Hybrid RAG Chatbot & Bit-Cat Mentor) |
| **Khalil Amin Adillah** | Product, Kurikulum Teaching Playbook, Proposal & Dokumentasi Video |

---

## Program Belajar

Setiap paket terdiri atas **4 sesi** (1 kali per minggu) dilengkapi **silabus publik Sesi 1–4**, **Teaching Playbook** terstandar (**16 playbook** total untuk seluruh program), serta kesempatan **Trial Gratis 1× (Sesi 1)** bagi siswa yang belum pernah mencoba trial.

| Program | Jenjang | Durasi / Sesi | Maks. Siswa | Harga Paket (4 Sesi) | Ringkasan Materi & Hasil Akhir |
| --- | --- | --- | --- | --- | --- |
| **Kenal Komputer** | TK B – SD Kelas 1 (5–7 th) | 45 menit | 6 siswa *(didampingi ortu)* | **Rp225.000** | Pengenalan mouse, keyboard, Windows, merapikan folder & file, mengetik nama, serta aman berinternet |
| **Coding Dasar** | SD Kelas 5–6 | 60 menit | 10 siswa | **Rp250.000** | Logika berurutan, perulangan, percabangan, dan pembuatan animasi/game mini menggunakan **Scratch** |
| **Kelas Reguler Teknologi** | SMP & SMA (Kelas 7–12) | 90 menit | 15 siswa | **Rp350.000** | Pemrograman web (HTML, CSS, JS), IoT virtual, dan AI dasar berjenjang per level menuju proyek portofolio |
| **Simulasi Jurusan IT** | SMP Kelas 9 & SMA (Kelas 10–12) | 90 menit | 15 siswa | **Rp400.000** | Eksplorasi 4 bidang kuliah IT (*Software Engineering*, *Jaringan Komputer*, *IoT*, *AI & Data*) + **Rapor Rekomendasi Jurusan Kuliah** |

> Tersedia potongan **5%** untuk booking paket berbayar menggunakan **kode referral pengajar**, serta jalur belajar berkelanjutan antarlevel dan antarprogram (`jalur-belajar`).

---

## Fitur Utama Platform

### 1. Pengalaman Publik, Simulasi Kelas & Eksplorasi Minat
- **Beranda Responsif & Simulasi Kelas Live Interaktif (`SimulasiKelasLive`):** Menampilkan suasana kelas daring interaktif bergaya ruang meeting dengan karakter piksel 2D (mendukung tampilan responsif 16:9 di ponsel) di mana pengunjung dapat mencoba obrolan dengan Kiko, angkat tangan, dan mengirim reaksi.
- **Tes Minat Jurusan IT (`/tes-minat`):** Kuis 12 soal berbobot seimbang yang memetakan minat ke 4 bidang (*Software*, *Jaringan*, *IoT*, *AI & Data*) lengkap dengan rekomendasi jurusan kuliah, program belajar per jenjang, serta salin ringkasan hasil.
- **Waitlist Kelas Penuh (`/kelas/[id]`):** Jika kuota kelas sudah penuh, orang tua/siswa dapat masuk antrean tunggu (`waitlist_kelas`) dan otomatis menerima notifikasi saat kursi tersedia kembali.

### 2. Kodie Lab (`/lab`), Bit-Cat Mentor & Showcase Karya (`/showcase`)
- **Kodie Lab (Coding Playground Tanpa Login):** Praktik coding gratis langsung di browser dengan penyimpanan sementara di `localStorage`, terdiri atas 4 mode:
  1. **Blok Visual (Blockly 13):** Susunan blok berbahasa Indonesia dengan kanvas Turtle visual, *"Intip kode Python"*, dan ekspor ke Python Turtle.
  2. **Python Turtle:** Menulis perintah grafis Turtle (`turtle_kodie.py`) di browser.
  3. **Web (HTML, CSS, JavaScript):** Editor **CodeMirror 6** dengan *live preview* dan panel konsol di dalam `iframe sandbox` yang aman.
  4. **Python (Pyodide WebAssembly):** Eksekusi kode Python langsung di Web Worker browser lengkap dengan tombol **Hentikan**.
- **Bit-Cat Mentor (`lab-mentor`):** *Socratic AI code debugger* di `/lab` dengan panel gaya taktil dan lencana `"Cek"` per baris CodeMirror 6. Memberikan penandaan baris salah, peringatan, bug logika, pertanyaan pemandu, dan petunjuk bertahap **Level 1 → Level 2** tanpa membocorkan kode solusi jadi, dilengkapi guardrail privasi anak & anti-jailbreak.
- **Showcase Karya (`/showcase`):** Galeri contoh proyek Kodie Lab yang dapat disaring berdasarkan jenjang dan langsung dicoba di `/lab`.

### 3. Perlindungan Data Anak (UU PDP Pasal 25) & Autentikasi
- **Siswa TK & SD:** Tidak memiliki akun login sendiri; dikelola sepenuhnya melalui profil anak pada akun Orang Tua (`/orang-tua/anak`).
- **Siswa Mandiri SMP & SMA:** Pendaftaran mandiri berstatus `menunggu_persetujuan` hingga orang tua menyetujui lewat tautan verifikasi sekali pakai (`/persetujuan/[token]`, berlaku 7 hari).
- **Kepatuhan Privasi & Keamanan Akun:** Audit persetujuan Kebijakan Privasi (`privasi_disetujui_pada`), validasi kekuatan kata sandi, form auth `method="post"`, serta alur **Lupa Password** *self-service* berbasis PKCE (`/lupa-password` → `/auth/atur-ulang` → `/atur-ulang-password`).

### 4. Booking, Trial Gratis, Referral & Pembayaran QRIS Dinamis
- **Trial Class Gratis (Sesi 1):** Setiap siswa mendapat 1× jatah mencoba Sesi 1 secara gratis (`buat_booking_trial`) tanpa pembayaran; status otomatis selesai setelah laporan Sesi 1 dikirim.
- **QRIS Dinamis Ber-Nominal Otomatis:** Gambar QRIS statis yang diunggah admin di `/admin/pengaturan` diekstrak payload-nya di browser (`jsqr` → `pengaturan.qris_payload`), lalu dikonversi otomatis menjadi **QRIS Dinamis** sesuai total tagihan (`Tag 01=12`, `Tag 54=total`, `CRC-16 Tag 63`) menggunakan `qrcode` lengkap dengan tombol unduh `QRIS-{kode}.png`.
- **Transfer Manual & Bukti Bayar:** Penahanan kursi 24 jam, unggah bukti JPG/PNG/PDF (maks. 2 MB) ke bucket privat, verifikasi admin dengan perpanjangan otomatis 24 jam bila ditolak, serta pembatalan/kedaluwarsa otomatis via `pg_cron`.

### 5. Karier Pengajar, Profil Slug, Bagi Hasil & Otomatisasi Google Meet
- **Karier Pengajar (`/karier` & `/karier/[slug]`):** Rekrutmen terbuka untuk 6 posisi (*Coding Dasar*, *Python*, *Pengembangan Web*, *Jaringan Komputer*, *IoT & Arduino*, dan *AI & Data*) dengan verifikasi KTP/KTM, SKCK, serta wawancara admin.
- **Profil Publik Pengajar Ber-Slug (`/pengajar/[slug]`):** URL ramah bagikan lengkap dengan parameter referral `?ref=KODE`, bio gaya mengajar, riwayat pengalaman & sertifikat, serta **Testimoni anonim terverifikasi** (`ulasan_pengajar_publik`, minimal 3 rating tanpa membuka identitas siswa).
- **Skema Bagi Hasil 30%–40% & Kode Referral:** Honor pengajar dihitung otomatis setiap laporan sesi dikirim sebesar **30%** dari nominal booking paket (atau **40%** untuk siswa yang memakai **kode referral** milik pengajar tersebut), disertai tampilan *Perkiraan Bagi Hasil* untuk kelas berjalan.
- **Otomatisasi Ruang Google Meet (`buat-meet`):** Setiap kelas yang dibuka otomatis dibuatkan 4 ruang Google Meet melalui Google Meet REST API v2 (dilengkapi *retry/exponential backoff* & *cron* coba-ulang). Link akses dilindungi RPC `link_masuk_sesi` dan hanya terbuka H-15 menit sebelum sesi hingga sesi berakhir.
- **Laporan Sesi Real-time & Rapor Jurusan:** Laporan kehadiran dan catatan evaluasi per siswa tampil *real-time* di dashboard orang tua/siswa dengan isolasi privasi catatan antar siswa.

### 6. Asisten Virtual AI "Kiko" & Live Admin Takeover
- **Chatbot Kiko:** Maskot SVG 2D interaktif dengan SSE *streaming*, **Hybrid RAG (`pgvector` + PostgreSQL FTS Reciprocal Rank Fusion)**, *context injection* katalog kelas & data pengguna sesuai RLS, serta jawaban cadangan lokal bila layanan AI lambat/offline.
- **Guardrail Privasi Anak (PII Auto-Masking):** Nomor HP/WA, NIK, email pribadi, alamat lengkap, serta kata sandi/OTP otomatis disensor menjadi `[DATA PRIBADI DISENSOR]` sebelum disimpan ke database dan tidak pernah dikirim ke LLM atau Embedding API.
- **Eskalasi Live Chat (`/admin/chat`):** Pengguna login dapat meminta bantuan manusia agar admin mengambil alih percakapan secara *real-time*.

### 7. Dashboard Multi-Peran, Statistik Admin & Sistem Log Aktivitas User
- **Workspace 4 Peran:** Dashboard terpisah dan terjaga route guard + RLS untuk **Orang Tua** (`/orang-tua`), **Siswa** (`/siswa`), **Pengajar** (`/mengajar`), dan **Admin** (`/admin`).
- **Statistik Platform & Pendapatan (`/admin`):** Ringkasan jumlah pengguna per peran, omzet kotor vs bagi hasil pengajar 30%–40%, potongan referral, rasio konversi trial gratis Sesi 1, dan daftar pendaftar trial terbaru (`admin_statistik_platform`).
- **Sistem Kehadiran & Log Aktivitas User (`/admin/log-user`):** Melacak histori `login`, `daftar`, dan `logout`, jenis perangkat (`Browser · OS`), serta status kehadiran *real-time* (`Sedang aktif` khusus pengguna yang aktif membuka web ≤ 3 menit terakhir via heartbeat `PelacakAktivitas`, `Baru login`, `Sudah keluar`, `Offline`, `Belum pernah`).

---

## Arsitektur & Teknologi

| Lapisan | Teknologi |
| --- | --- |
| **Frontend** | Next.js `16.4.6` (App Router, Turbopack, Cache Components, Partial Prefetching, `output: "standalone"`), React `19.3`, TypeScript, Tailwind CSS `v4`, `@supabase/ssr`, React Hook Form, Zod, Lucide Icons, Motion (`motion/react` di `/lab` & `/karier`), CSS Keyframes + Web Animations API, Blockly `13`, CodeMirror `6`, Pyodide WebAssembly, `qrcode`, `jsqr`, dengan mode Terang/Gelap & Footer Piksel 8-bit |
| **Backend & Database** | Supabase PostgreSQL (**21 SQL migrations**, **31 tabel** dengan **100% RLS aktif**, **10 View**, RPC PL/pgSQL `SECURITY DEFINER`, Supabase Auth, **4 Storage bucket**, Realtime publication pada `notifikasi`, `percakapan_chat`, dan `pesan_chat`, serta **6 job `pg_cron`**) |
| **Edge Functions** | 3 Deno Edge Functions: `buat-meet` (Google Meet REST API v2), `chat` (Chatbot Kiko + Hybrid RAG + PII Guardrail + Live Takeover), dan `lab-mentor` (Bit-Cat Mentor Socratic Debugger) |
| **AI & RAG** | Hybrid Search `pgvector` (768d L2-normalized `gemini-embedding-001` + PostgreSQL FTS RRF), Auto-Failover LLM (**Agnes AI `agnes-3.0-flash` → Google Gemini → Groq**) |
| **Deployment Produksi** | Frontend Docker standalone di **Coolify VPS** (`https://kodie.xevora.me`, auto-redeploy branch `main`, healthcheck `/api/sehat`) & Backend di **Supabase Cloud** |

---

## Akun Demo untuk Juri

Seluruh akun demo di bawah ini tersedia untuk pengujian alur lengkap (booking, QRIS dinamis, trial gratis, referral, Google Meet, Bit-Cat Mentor, chatbot Kiko, verifikasi admin, dan log aktivitas user).

- **Password untuk semua akun demo:** `DemoSeventX123!`

| Peran | Email | Keterangan Skenario |
| --- | --- | --- |
| **Admin** | `admin@seventx.id` | Akses penuh `/admin`: statistik platform, verifikasi pembayaran & pengajar, laporan masalah, honor, pengaturan QRIS/Kiko, Live Takeover chat, Log user, & Log aksi |
| **Orang Tua 1** | `ortu1@seventx.id` | **Ratna Sari Dewi** — memiliki profil anak SD (**Bima Aditya**, kls 5), SMP (**Sinta Maharani**, kls 8), serta terhubung dengan siswa SMA (**Fajar Nugroho**, kls 11) |
| **Orang Tua 2** | `ortu2@seventx.id` | **Hendra Wijaya** — memiliki profil anak TK (**Kirana Putri**, TK) dan SMA (**Raka Pratama**, kls 11) |
| **Siswa Mandiri (Aktif)** | `siswa.aktif@seventx.id` | **Fajar Nugroho** (SMA kls 11) — memiliki hasil tes minat, booking terkonfirmasi, laporan sesi, dan rapor rekomendasi jurusan |
| **Siswa Mandiri (Menunggu Persetujuan)** | `siswa.baru@seventx.id` | **Laras Putri Kinanti** (SMP kls 9) — menguji pembuatan link persetujuan orang tua (`/siswa/persetujuan`) |
| **Pengajar Terverifikasi 1** | `pengajar1@seventx.id` | **Nadia Kusuma Putri** (`/pengajar/nadia-kusuma-putri`, Software & AI) — kelas aktif Google Meet, kode referral, & data honor |
| **Pengajar Terverifikasi 2** | `pengajar2@seventx.id` | **Bagus Pratama Wijaya** (`/pengajar/bagus-pratama-wijaya`, Jaringan & IoT) — memiliki 3+ ulasan testimoni publik, laporan, rapor jurusan, & honor |
| **Pengajar Terverifikasi 3** | `pengajar3@seventx.id` | **Citra Lestari Handayani** (`/pengajar/citra-lestari-handayani`, TK & SD) — kelas *Kenal Komputer*, *Coding Dasar* terbuka, dan kelas penuh (uji waitlist) |
| **Pengajar (Menunggu Verifikasi)** | `pengajar.baru@seventx.id` | **Dimas Putra Mahendra** — dokumen KTP & SKCK contoh terunggah, siap diuji verifikasi dari akun Admin |

---

## Struktur Monorepo

```text
.
├── README.md                  ← Dokumentasi utama proyek
├── CLAUDE.md                  ← Aturan & panduan kerja monorepo
├── docs/
│   ├── PRD.md                 ← Spesifikasi produk, model data, dan kontrak API (F1–F14)
│   ├── KEPUTUSAN.md           ← Log keputusan arsitektur & pembaruan kontrak
│   ├── SERAH-TERIMA-FE.md     ← Dokumentasi kontrak integrasi Backend → Frontend
│   ├── knowledge/             ← 7 dokumen basis pengetahuan Hybrid RAG Chatbot Kiko
│   └── konten/                ← Soal tes minat jurusan IT & berkas draf Teaching Playbook
├── frontend/                  ← Aplikasi Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
│   ├── Dockerfile             ← Build multi-stage standalone untuk Coolify
│   ├── DEPLOY-COOLIFY.md      ← Panduan deploy Coolify v4
│   ├── HANDOFF.md             ← Riwayat revisi & checklist integrasi frontend
│   ├── public/                ← Aset logo resmi, favicon, manifest, OpenGraph, worker Lab
│   └── src/                   ← Halaman publik, auth, 4 area peran, komponen, & unit test (22 file)
└── backend/                   ← Proyek Supabase
    ├── README.md              ← Panduan detail setup & deployment Supabase Cloud
    ├── scripts/               ← Skrip seed-akun, demo-reset, demo-nadia, ingest-knowledge, & test
    └── supabase/
        ├── migrations/        ← 21 SQL migrations (skema, RLS, view, RPC, RAG, referral, log user)
        ├── functions/         ← 3 Edge Functions (buat-meet, chat, lab-mentor)
        ├── seed.sql           ← Data program, soal minat, 16 playbook, konfigurasi
        └── types/database.ts  ← Tipe TypeScript hasil schema Supabase
```

---

## Cara Menjalankan Secara Lokal

**Prasyarat:** Node.js 22+, npm, serta proyek Supabase Cloud (opsional jika menjalankan frontend dalam mode mock).

### 1. Backend (`backend/`)

Backend sudah disiapkan untuk terhubung ke Supabase Cloud. Untuk menerapkan skema, mengisi data demo, menguji keamanan RLS/AI, atau mereset jadwal demo:

```bash
cd backend
cp .env.example .env
# Isi SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, DEMO_USER_PASSWORD,
# serta API key Google Meet / Agnes AI / Gemini / Groq sesuai backend/.env.example

npm install
npm run typecheck          # Cek tipe TypeScript backend
npm run db:push            # Terapkan seluruh 21 SQL migration ke Supabase Cloud
npm run seed:akun          # Seed 9 akun demo, 4 program, kelas, booking, laporan, rapor & ulasan
npm run demo:reset         # Reset jadwal QA & Live Demo (H-15m & H-1 Playbook) serta link Meet
npm run demo:nadia         # (Opsional) Seed data demo Sesi 1 & honor kelas Nadia
npm run ingest:knowledge   # Ingest dokumen docs/knowledge/*.md ke pgvector
npm run test:chatbot       # Jalankan 28 unit test guardrail PII & L2 normalization Kiko
npm run test:lab-mentor    # Jalankan unit test guardrail + uji E2E Cloud Edge Function lab-mentor
npm run test:rls           # Jalankan pengujian end-to-end RLS, View, RPC, Waitlist, PII & Log User
```

Panduan detail konfigurasi Auth Redirect URLs, Vault, dan deploy Edge Functions tersedia di [`backend/README.md`](backend/README.md).

### 2. Frontend (`frontend/`)

Frontend mendukung **Mode Mock** (tanpa koneksi database, cocok untuk eksplorasi cepat UI) dan **Mode Supabase Cloud**:

```bash
cd frontend
cp .env.example .env.local
# Untuk mode Supabase Cloud:
#   NEXT_PUBLIC_USE_MOCK=false
#   NEXT_PUBLIC_FITUR_LANJUTAN=true
#   NEXT_PUBLIC_SUPABASE_URL=...
#   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
#   NEXT_PUBLIC_SITE_URL=http://localhost:3000
# Untuk mode mock cepat tanpa Supabase: set NEXT_PUBLIC_USE_MOCK=true

npm install
npm run dev                # Jalankan server pengembangan di http://localhost:3000
npm run lint               # Cek ESLint
npm run typecheck          # Cek tipe TypeScript (tsc --noEmit)
npm test                   # Jalankan 22 file / 150 unit test Vitest
npm run build              # Build produksi (output: "standalone")
```

> Untuk menjalankan hasil build `standalone` secara lokal (selaras dengan kontainer produksi), ikuti petunjuk di [`frontend/DEPLOY-COOLIFY.md`](frontend/DEPLOY-COOLIFY.md#menjalankan-build-produksi-secara-lokal).

---

## Deployment Produksi

- **Frontend (Coolify v4):** Ter-deploy di [https://kodie.xevora.me](https://kodie.xevora.me) melalui `frontend/Dockerfile` (`Base Directory: /frontend`, port `3000`, healthcheck `GET /api/sehat`) dengan *auto-redeploy* setiap push ke branch `main`. Pastikan seluruh variabel `NEXT_PUBLIC_*` (termasuk `NEXT_PUBLIC_USE_MOCK=false` dan `NEXT_PUBLIC_FITUR_LANJUTAN=true`) aktif sebagai *build-time variables* — detail lengkap di [`frontend/DEPLOY-COOLIFY.md`](frontend/DEPLOY-COOLIFY.md).
- **Backend (Supabase Cloud):** Database PostgreSQL, Storage, Realtime, `pg_cron`, serta ketiga Edge Function (`buat-meet`, `chat`, `lab-mentor`) berjalan di Supabase Cloud — detail lengkap di [`backend/README.md`](backend/README.md).
