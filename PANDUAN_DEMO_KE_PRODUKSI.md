# Panduan & Aturan Konversi Template Demo ke Produksi Klien

Dokumen ini adalah **SOP wajib bagi developer maupun AI Agent** saat menduplikasi template web klinik kecantikan ini dari **Mode Demo** menjadi **Website Produksi Klien**.

> **Cara mengarahkan AI Agent saat memakai template ini:**
> *"Baca `PANDUAN_DEMO_KE_PRODUKSI.md`, lalu ubah proyek ini menjadi situs produksi untuk klien [Nama Klinik] menggunakan data berikut: ..."*

---

## 1. Aturan Mutlak untuk AI Agent

1. **Jangan merusak fitur inti:** Pertahankan alur 5 halaman (`/`, `/layanan`, `/estimasi`, `/dokter`, `/reservasi`), sinkronisasi state `localStorage`, kalkulator paket `1x / 3x / 5x`, modal detail prosedur, slider Before/After, dan generator pesan WhatsApp di `public/clinic-app.js`.
2. **Jangan sisakan data demo:** Pastikan tidak ada nama klinik lama (`Aurelia`), nomor WA demo, alamat demo, nama dokter fiktif, SIP contoh, foto demo, atau label *"Demo"* yang tersisa di website produksi.
3. **Jaga performa scroll & aksesibilitas:** Jangan menambahkan `backdrop-blur-*` pada header/kartu scroll, `blur-*` besar di DOM, `overflow-x: hidden` pada `body`, atau overlay fixed permanen.
4. **Jaga keamanan:**
   - Semua link `target="_blank"` wajib memakai `rel="noopener noreferrer"`.
   - Semua input pasien di `/reservasi` tetap dirender via `.textContent` dan masuk URL WhatsApp via `encodeURIComponent()` (jangan pernah pakai `innerHTML` untuk input user).
   - `CLINIC_CONFIG` di `BaseLayout.astro` tetap di-serialize melalui `safeJson()` (escaping `<`).
5. **Jika ada data klien yang belum lengkap:** Tanyakan daftar item yang kurang sebelum menebak data medis/legal (seperti nomor **SIP dokter**, **nomor WhatsApp aktif**, atau **tarif layanan**).
6. **Wajib verifikasi akhir:** Setelah seluruh perubahan selesai, jalankan `npm run check` (wajib 0 error/warning/hint) dan `npm run build`, lalu periksa isi `dist/robots.txt` dan `dist/sitemap.xml`.

---

## 2. Data Klien yang Harus Disiapkan Sebelum Eksekusi

Pastikan seluruh data berikut tersedia sebelum AI mulai mengedit:

- **Identitas & Domain:**
  - Nama lengkap klinik (`brandName`), nama singkat (`brandShort`), subjudul brand (`brandSub`)
  - Domain produksi (`siteUrl`, contoh: `https://namaklinik.co.id`)
  - Prefix kode antrean (`bookingCodePrefix`, contoh: `KLS-2026`)
- **Kontak & Lokasi:**
  - Nomor WhatsApp Admin format internasional tanpa `+` (`clinicWaNumber`, contoh: `6281234567890`) & tampilan telepon (`clinicPhoneDisplay`)
  - Alamat lengkap (`address`), alamat singkat (`shortAddress`), kota (`cityLabel`), patokan lokasi (`locationLandmark`), info fasilitas (`facilityNote`), jam buka (`operatingHours`)
  - Link Google Maps (`mapsUrl`), URL iframe Google Maps Embed (`mapsEmbedUrl`), rating & jumlah ulasan (`googleRating`, `googleReviewCount`)
- **Aset Visual Klien:**
  - Logo klinik (disarankan rasio 1:1, minimal `256×256` px, format JPG/PNG/WebP)
  - Foto Before/After asli milik klinik (3 pasang `before` & `after`, rasio `4:3`, ukuran optimal `< 200 KB`/file dalam WebP atau JPEG)
  - Foto dokter asli, foto ruang/tindakan klinik, dan foto avatar testimoni (opsional/jika diganti)
- **Data Klinis & Layanan:**
  - Daftar dokter: nama lengkap + gelar, `shortName`, `roleBadge`, `shortFocus`, nomor **SIP resmi**, `bio`, `schedule`, dan `image`
  - Daftar treatment: `id`, `name`, `category` (`acne` | `brightening` | `antiaging` | `facial`), `homeConcerns`, `categoryLabel`, `duration`, `downtime`, `singlePrice`, `image`, `indication`, `steps`, `aftercare`
  - Daftar testimoni pasien asli (nama, treatment, ulasan, foto)

---

## 3. Langkah Eksekusi Konversi Demo → Produksi

### Langkah 1 — Aktifkan Mode Produksi & Isi Konfigurasi Utama
Edit **`src/data/clinicConfig.ts`**:
1. Ubah `isDemoMode: true` menjadi **`isDemoMode: false`**.
   - Perubahan ini **otomatis**:
     - Menyembunyikan `<DemoTopBar />` dari seluruh halaman (`src/layouts/BaseLayout.astro`).
     - Mengubah teks footer dari *"Demo Sistem Web Klinik oleh ..."* menjadi *"Dikembangkan oleh ..."* (`src/components/Footer.astro`).
     - Mengubah catatan di bawah slider Before/After menjadi disclaimer klinis produksi (`src/components/BeforeAfterSlider.astro`).
     - Mengubah `<meta name="robots">` menjadi `index, follow` dan menambahkan `<link rel="sitemap" href="/sitemap.xml" />`.
     - Mengubah output `src/pages/robots.txt.ts` menjadi `Allow: /` + `Sitemap: <siteUrl>/sitemap.xml`.
2. Perbarui seluruh field pada `CLINIC_CONFIG`:
   - `siteUrl` (otomatis ikut dipakai oleh `astro.config.mjs`, `canonical`, `og:url`, `robots.txt.ts`, `sitemap.xml.ts`, dan schema JSON-LD `MedicalClinic`)
   - `brandName`, `brandShort`, `brandSub`
   - `clinicWaNumber`, `clinicPhoneDisplay`
   - `address`, `shortAddress`, `cityLabel`, `locationLandmark`, `facilityNote`, `operatingHours`
   - `mapsUrl`, `mapsEmbedUrl`
   - `googleRating`, `googleReviewCount`, `bookingCodePrefix`
   - `logoPath`, `ogImagePath`, `ogTitle`, `ogDescription`
   - Opsional: ubah/hapus kredit agensi (`agencyName`, `agencyUrl`) di `src/components/Footer.astro` bila klien tidak memakai kredit footer.

### Langkah 2 — Ganti Aset Brand (Logo, Favicon, OG Image)
1. Ganti **`public/images/aurelia-logo.jpg`** (atau arahkan `CLINIC_CONFIG.logoPath` ke file logo baru di `public/images/`).
2. Perbarui **`public/favicon.svg`** agar sesuai identitas/logo klien.
3. Buat ulang **`public/og-image.jpg`** (`1200×630` px, `< 150 KB`) dengan logo dan nama klinik klien agar preview tautan WhatsApp akurat.
4. Periksa **`public/image-fallback.svg`** (saat ini sudah netral tanpa teks brand; sesuaikan warnanya bila palet klien berubah).

### Langkah 3 — Update Data Dokter, Treatment, & Before/After
1. **`src/data/doctors.ts`**: Isi data dokter asli (nama, gelar, nomor SIP aktif, spesialisasi, bio, jadwal praktik, dan path foto lokal di `public/images/doctors/`).
2. **`src/data/treatments.ts`**: Isi katalog layanan asli klien beserta tarif satuan (`singlePrice`), kategori, durasi, downtime, indikasi, tahapan prosedur, aftercare, dan foto lokal di `public/images/treatments/` (hindari bergantung pada URL eksternal untuk jangka panjang).
3. **`src/data/beforeAfterPresets.ts`**: Sesuaikan `treatmentId` (harus cocok dengan `id` di `treatments.ts`), judul, deskripsi, metrik, serta foto Before/After asli di `public/images/ba/` (disarankan rasio `4:3`, terkompresi `< 200 KB`/file).
   - **Penting:** Pastikan slide pertama di `beforeAfterPresets.ts` cocok dengan teks awal SSR di `src/components/BeforeAfterSlider.astro` (atau cek tampilan awal sebelum JS aktif).

### Langkah 4 — Update Konten Halaman Beranda, Dokter, & Reservasi
1. **`src/pages/index.astro`**:
   - Perbarui daftar `reviews` (testimoni pasien asli) dan foto avatar di `public/images/reviews/`.
   - Perbarui foto Hero (`aspect-[4/5]`), teks label `"Signature Treatment"` (`Pico Laser & Salmon DNA`), dan copywriting Hero/Standard bila berbeda dari spesialisasi klinik klien.
   - Cek angka klaim pada metrik Hero (`100% Produk BPOM & Alat FDA`, `22% Hemat Paket Sesi Web`), tombol CTA `"Cek 8 Katalog Treatment..."` (sesuaikan jumlah katalog bila jumlah treatment berubah), dan `title`/`description` SEO.
2. **`src/pages/layanan.astro`**:
   - Sesuaikan daftar kategori jika katalog klien berubah, serta `title`/`description` SEO.
3. **`src/pages/dokter.astro`**:
   - Sesuaikan blok `techProtocols` (perangkat klinik), `milestones`, `faqs` (kebijakan masa berlaku paket & metode pembayaran klinik klien), dan `title`/`description` SEO.
4. **`src/pages/reservasi.astro`**:
   - Sesuaikan array `timeSlots` dengan jam operasional & slot antrean nyata klinik (dan sinkronkan `VALID_TIME_SLOTS` serta default `selectedTimeSlot` di `public/clinic-app.js`).

### Langkah 5 — Sinkronisasi Skema Diskon Paket (Bila Berbeda dari 1x / 3x -15% / 5x -22%)
Jika klinik klien memakai persentase diskon atau jumlah sesi yang berbeda:
1. Ubah `PACKAGE_TIERS` di **`public/clinic-app.js`** (sekitar baris 11–15), teks deskripsi di `syncCatalogPackageTierUI()`, label tombol tier di `renderEstimatorPage()`, dan default `normalizeTier()`.
2. Ubah label statis `15%` / `22%` / `3x` / `5x` pada **`src/pages/index.astro`**, **`src/pages/layanan.astro`**, **`src/components/Footer.astro`**, **`src/components/BeforeAfterSlider.astro`**, dan **`src/data/beforeAfterPresets.ts`**.

### Langkah 6 — Kustomisasi Warna/Tipografi (Opsional)
- Palet merek berada pada `@theme` di **`src/styles/global.css`** dan font Google di **`src/layouts/BaseLayout.astro`**.
- Pastikan rasio kontras teks dan tombol tetap memenuhi standar WCAG AA (`>= 4.5:1` untuk teks normal).

---

## 4. Checklist Verifikasi Sebelum Deploy (Cloudflare Pages)

Jalankan perintah berikut dan pastikan seluruh poin **PASS**:

- [ ] `CLINIC_CONFIG.isDemoMode` bernilai **`false`**.
- [ ] Pencarian kata `"Aurelia"`, `"dibenerin"` (jika tanpa kredit agensi), `"Yogyakarta"`, `"UGM"`, dan `"Demo"` di `src/` & `public/` tidak menyisakan data lama yang bukan milik klien.
- [ ] `node --check public/clinic-app.js` lulus tanpa error.
- [ ] `npm run check` (`astro check`) lulus dengan **0 error, 0 warning, 0 hint**.
- [ ] `npm run build` selesai bersih dan menghasilkan:
  - `dist/index.html`, `dist/layanan/index.html`, `dist/estimasi/index.html`, `dist/dokter/index.html`, `dist/reservasi/index.html`, `dist/404.html`
  - `dist/robots.txt` berisi `Allow: /` dan `Sitemap: ...`
  - `dist/sitemap.xml` berisi 5 URL dengan domain produksi klien
  - `dist/_headers`, `dist/og-image.jpg`, `dist/favicon.svg`
- [ ] Uji via `npm run preview`:
  - Testimoni, hero, katalog, filter, skin matcher, modal prosedur, slider Before/After, estimator `1x/3x/5x`, menu mobile, dan form reservasi WhatsApp (`wa.me/<clinicWaNumber>?text=...`) bekerja normal.
  - Tidak ada error di DevTools Console maupun gambar yang jatuh ke fallback (`image-fallback.svg`).

### Konfigurasi Deploy Cloudflare Pages
- **Framework preset:** Astro
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Header & cache:** Otomatis dibaca dari `public/_headers` (`dist/_headers`).
