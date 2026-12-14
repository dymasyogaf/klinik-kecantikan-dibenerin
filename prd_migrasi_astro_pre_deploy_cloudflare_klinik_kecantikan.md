# TECHNICAL MIGRATION & PRE-DEPLOY BRIEF: `Aurelia Skin & Aesthetic Clinic` (Astro + Cloudflare Pages)

## 1. KONTEKS & TUJUAN EKSEKUSI
* **Peran AI Agent:** Anda adalah Senior Fullstack, Astro Frontend & Web Security Engineer.
* **Direktori Kerja Saat Ini:** `KLINIK-KECANTIKAN/`
* **File Sumber Prototipe:** `aurelia_skin_aesthetic_5_page_smart_system_demo.html`
* **Tugas Utama:** Mengubah prototipe single-file HTML (`aurelia_skin_aesthetic_5_page_smart_system_demo.html`) menjadi proyek **Astro (Static Mode)** 5 halaman asli yang modular, cepat (*Lighthouse 95+*), aman, siap dikloning untuk klien asli dalam 1 file konfigurasi, dan siap *deploy* langsung ke **Cloudflare Pages** (target subdomain: `https://aesthetic.dibenerin.com`).
* **Aturan Desain Mutlak:** Pertahankan **100%** estetika *editorial luxury boutique* dari prototipe HTML:
  * Palet warna: Warm Ivory (`#FAF7F2`), Champagne (`#F3ECE1`), Deep Espresso (`#2C221E` & `#1E1815`), Cocoa (`#6A5B53`), Hairline (`#E5DDD0`), Champagne Gold (`#B08D57`, `#8E6E3E`, `#C9A46A`, `#DFC9A6`), Rose Accent (`#C58F7B`).
  * Tipografi: `Playfair Display` (serif headings) & `Plus Jakarta Sans` (body/UI).
  * Detail visual & animasi: tekstur *editorial paper grain* halus, *arch portrait frame*, *luxury marquee*, *interactive Before/After slider* (mouse & touch), *luxury gold sheen button*, *hover zoom card*, *scroll-reveal*, Header 1 baris rapat (tidak wrap), dan Footer 4 kolom *Deep Espresso*.

---

## 2. TECH STACK & DEPENDENCIES
Inisialisasi proyek Astro di root folder `KLINIK-KECANTIKAN/`:
* **Framework:** Astro (latest stable, `output: 'static'`).
* **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) atau `@astrojs/tailwind` sesuai standar Astro terbaru yang terpasang. Pastikan seluruh custom colors & utility classes dari prototipe terdefinisi rapi di `src/styles/global.css`.
* **Fonts:** Gunakan `@fontsource/playfair-display` dan `@fontsource/plus-jakarta-sans` (atau Google Fonts dengan `preconnect` & `display=swap`).
* **Deployment Target:** Cloudflare Pages (Build command: `npm run build`, Output directory: `dist`).

---

## 3. STRUKTUR FOLDER & MODULARISASI FILE (WAJIB RAPI)
Pecah seluruh kode monolitik menjadi arsitektur modular berikut:

```text
KLINIK-KECANTIKAN/
├── public/
│   ├── favicon.svg                  # Monogram SVG "A" Aurelia (Espresso + Gold border)
│   ├── og-image.jpg                 # Thumbnail 1200x630 (< 300KB) untuk preview link WhatsApp
│   ├── robots.txt                   # Disallow: / saat isDemoMode = true
│   └── _headers                     # Cloudflare Pages security & cache headers
├── src/
│   ├── components/
│   │   ├── DemoTopBar.astro         # Bar identitas demo dibenerin.com
│   │   ├── Navbar.astro             # Sticky 1-line header + live badge counter + mobile drawer
│   │   ├── Footer.astro             # 4-column Deep Espresso luxury footer
│   │   ├── FloatingEstimatorBar.astro # Floating bottom bar (muncul jika >=1 treatment dipilih, sembunyi di /estimasi & /reservasi)
│   │   ├── BeforeAfterSlider.astro  # Komponen interaktif slider Before/After + 3 preset kasus kulit
│   │   ├── ProcedureModal.astro     # Modal detail prosedur klinis (indikasi, tahapan, aftercare)
│   │   └── LuxuryMarquee.astro      # Infinite luxury marquee strip
│   ├── data/
│   │   ├── clinicConfig.ts          # 1-File Clone Ready config (brand, WA, alamat, domain, isDemoMode)
│   │   ├── treatments.ts            # 8 data treatment, kategori, harga satuan, tier diskon 1x/3x/5x, gambar
│   │   ├── doctors.ts               # 3 profil dokter estetika, SIP, spesialisasi, jadwal praktik
│   │   └── beforeAfterPresets.ts    # 3 preset kasus klinis (Melasma, Acne, Glass Skin)
│   ├── layouts/
│   │   └── BaseLayout.astro         # Wrapper HTML, SEO, Open Graph WA, noindex demo flag, Navbar, Footer, Modal, FloatingBar
│   ├── pages/
│   │   ├── index.astro              # Halaman 1: Beranda (Hero, Marquee, Before/After, Concern Switcher, Aurelia Standard, Reviews, CTA)
│   │   ├── layanan.astro            # Halaman 2: Layanan & Mesin Paket Sesi (1x / 3x -15% / 5x -22%, filter kategori, search)
│   │   ├── estimasi.astro           # Halaman 3: Simulator Estimasi Biaya (Pasien baru/lama, checklist & tier adjuster, sticky receipt)
│   │   ├── dokter.astro             # Halaman 4: Tim Dokter Ber-SIP, Standar Keamanan Medis, Milestones, FAQ Accordion
│   │   └── reservasi.astro          # Halaman 5: Form Reservasi WA, Live Preview Bubble, Kode Antrean, Lokasi & Peta
│   ├── scripts/
│   │   └── bookingStore.ts          # Client-side state manager (localStorage + custom events agar 5 halaman 100% sinkron)
│   └── styles/
│       └── global.css               # Tailwind import, color tokens, animasi (marquee, float, sheen, reveal, arch-frame)
├── astro.config.mjs
├── package.json
└── tsconfig.json
```

---

## 4. KONFIGURASI TERPUSAT & CLONE-READINESS (`src/data/clinicConfig.ts`)
Dilarang melakukan *hardcode* nama brand, nomor WhatsApp, alamat, atau URL di komponen mana pun. Tarik seluruhnya dari satu file:

```ts
export const CLINIC_CONFIG = {
  isDemoMode: true, // Set false saat dikloning untuk domain produksi klien asli
  siteUrl: 'https://aesthetic.dibenerin.com',
  brandName: 'Aurelia Skin & Aesthetic Clinic',
  brandShort: 'AURELIA',
  brandSub: 'SKIN & AESTHETIC',
  agencyName: 'dibenerin.com',
  agencyUrl: 'https://dibenerin.com',
  clinicWaNumber: '6289661209500',
  clinicPhoneDisplay: '0896-6120-9500',
  address: 'Jl. Kaliurang KM 5.2 No. 18, Caturtunggal, Kec. Depok, Kabupaten Sleman, Daerah Istimewa Yogyakarta 55281',
  shortAddress: 'Jl. Kaliurang KM 5.2 No. 18, Depok, Sleman, Yogyakarta',
  operatingHours: 'Senin – Minggu: 09.30 – 20.00 WIB',
  mapsUrl: 'https://maps.google.com/?q=Jalan+Kaliurang+KM+5+Yogyakarta',
  googleRating: '4.9',
  googleReviewCount: '480+',
  bookingCodePrefix: 'AUR-2026',
  ogTitle: 'Aurelia Skin & Aesthetic — Sistem Web & Reservasi Klinik Kecantikan',
  ogDescription: 'Simulasi estimasi paket perawatan 3x/5x sesi, jadwal dokter estetika ber-SIP, dan booking otomatis terintegrasi WhatsApp.',
};
```

---

## 5. MIGRASI ROUTING & SINKRONISASI STATE LINTAS 5 HALAMAN (KRUSIAL)
Berbeda dengan prototipe single-file HTML yang memakai `#hash` di memori, pada Astro 5 halaman (`/`, `/layanan`, `/estimasi`, `/dokter`, `/reservasi`) terjadi perpindahan halaman asli.

1. **Multi-Page Routing Asli:**
   * Ganti seluruh `onclick="navigateTo('...')"` dengan `<a href="/">`, `<a href="/layanan">`, `<a href="/estimasi">`, `<a href="/dokter">`, dan `<a href="/reservasi">`.
   * Deteksi menu aktif di `Navbar.astro` menggunakan `Astro.url.pathname`.
2. **State Persistence via `localStorage` (`src/scripts/bookingStore.ts`):**
   * Simpan state `selectedTreatments` (default `{ 'pico-laser': 3 }` saat pertama kali berkunjung), `patientStatus`, `selectedDoctor`, `selectedTimeSlot`, dan `bookingCode` ke `localStorage` dengan key `aurelia_booking_state_v1`.
   * Setiap perubahan (tambah/hapus treatment di Beranda, Layanan, Modal, Estimasi, atau Reservasi) langsung memperbarui `localStorage` dan men-trigger custom event (`aurelia:state-change`) agar **Navbar Counter (`#nav-est-count`)** dan **Floating Estimator Bar** langsung terupdate *real-time* di halaman mana pun.
3. **URL Query Parameters Support:**
   * Klik link perawatan populer di Footer (misal `/layanan?cat=acne&tier=3` atau `/layanan?cat=all&tier=5`) otomatis mengaktifkan filter kategori & tier paket tersebut saat `/layanan` dimuat.
   * Klik *"Booking dengan Dokter Ini"* di `/dokter` menyimpan dokter ke `bookingStore` (atau via `/reservasi?doctor=...`) lalu mengarahkan ke `/reservasi` dengan dokter tersebut otomatis terpilih.
   * Klik *"Simulasikan Paket Ini"* pada Before/After slider di Beranda otomatis memasukkan treatment tersebut dengan paket `3x Sesi` lalu mengarahkan ke `/reservasi` atau `/estimasi`.

---

## 6. AUDIT METADATA, WHATSAPP OPEN GRAPH & SECURITY HARDENING

### A. Pencegahan Indeks Google pada Mode Demo (`noindex`)
* Di `BaseLayout.astro`:
  * Jika `CLINIC_CONFIG.isDemoMode === true`, render `<meta name="robots" content="noindex, nofollow" />`.
  * Jika `false`, render `<meta name="robots" content="index, follow" />`.
* Buat `public/robots.txt` dengan aturan `User-agent: *` dan `Disallow: /` (tambahkan komentar cara membuka akses saat dipakai untuk klien produksi).

### B. WhatsApp Preview (Open Graph)
* Wajib menyertakan tag meta lengkap di `BaseLayout.astro`:
  * `og:site_name`, `og:type="website"`, `og:title`, `og:description`, `og:url={Astro.url.href}`
  * `og:image={`${CLINIC_CONFIG.siteUrl}/og-image.jpg`}` dengan `og:image:width="1200"` dan `og:image:height="630"`
  * `twitter:card="summary_large_image"`
* Generate atau buat file `public/og-image.jpg` (1200x630, ukuran < 250KB, tampilan mewah nuansa Espresso & Champagne Gold bertuliskan *Aurelia Skin & Aesthetic Clinic — Simulasi Paket & Booking WhatsApp*) agar preview saat dikirim ke WA pemilik klinik terlihat sangat premium.

### C. Cloudflare Pages Security Headers (`public/_headers`)
Buat file `public/_headers`:
```text
/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-XSS-Protection: 1; mode=block

/_astro/*
  Cache-Control: public, max-age=31536000, immutable
```

### D. Keamanan Kode, Deprecation & Core Web Vitals
1. **External Links:** Pastikan setiap `<a target="_blank">` memiliki `rel="noopener noreferrer"`.
2. **XSS Prevention:** Semua input pasien (`Nama`, `No WA`, `Catatan Keluhan`) pada `/reservasi` wajib dirender via `.textContent` dan masuk URL `wa.me` via `encodeURIComponent()`. Jangan pernah menyisipkan input mentah ke `innerHTML`.
3. **Zero Deprecation Hints:** Gunakan `navigator.clipboard.writeText()` untuk fitur salin format booking tanpa memicu peringatan TypeScript/linter.
4. **Core Web Vitals:**
   * Gambar utama di Hero (`index.astro`) wajib memakai `loading="eager"` dan `fetchpriority="high"`.
   * Seluruh gambar katalog, dokter, dan slider di bawah lipatan layar wajib memakai `loading="lazy"` dan `decoding="async"` serta memiliki `onerror` fallback aman.
5. **Konfigurasi Astro (`astro.config.mjs`):**
   ```js
   import { defineConfig } from 'astro/config';
   import tailwindcss from '@tailwindcss/vite';

   export default defineConfig({
     site: 'https://aesthetic.dibenerin.com',
     output: 'static',
     vite: {
       plugins: [tailwindcss()],
     },
   });
   ```

---

## 7. VERIFIKASI AKHIR SEBELUM DEPLOY (WAJIB DIJALANKAN AI AGENT)
1. Pindahkan file mentah `aurelia_skin_aesthetic_5_page_smart_system_demo.html` ke folder `_archive/` dan tambahkan `_archive/` ke `.gitignore` agar repo bersih saat di-push ke GitHub.
2. Jalankan `npm run check` (atau `npx astro check`) — **wajib 0 error, 0 warning, 0 hint**.
3. Jalankan `npm run build` — pastikan `dist/` terbentuk bersih beserta `_headers`, `robots.txt`, `favicon.svg`, `og-image.jpg`, dan seluruh 5 rute halaman.
4. Uji coba singkat via `npm run preview` untuk memverifikasi sinkronisasi `localStorage` antar halaman, Before/After slider, simulator 1x/3x/5x, dan generator link `wa.me`.
5. Berikan ringkasan hasil build & daftar file yang dibuat agar developer siap melakukan `git push` dan deploy ke Cloudflare Pages.