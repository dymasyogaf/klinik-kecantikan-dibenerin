# Aurelia Skin & Aesthetic Clinic — Sistem Web & Reservasi Klinik Kecantikan

Proyek web statis 5 halaman berbasis **Astro** dan **Tailwind CSS v4** untuk klinik kecantikan/estetika medis, dioptimalkan untuk deployment di **Cloudflare Pages**.

## Fitur Utama

- **5 Rute Statis Asli:**
  - `/` — Beranda (Hero editorial, marquee standar klinik, carousel Before/After interaktif, switcher keluhan kulit, testimoni Google Maps, CTA estimator).
  - `/layanan` — Katalog treatment dengan switcher skema paket `1x Sesi`, `3x Sesi (-15%)`, dan `5x Sesi (-22%)`, pencarian real-time, filter kategori, dan panel *Bantu Pilih Treatment*.
  - `/estimasi` — Simulator estimasi biaya perawatan dengan status pasien (Baru/Lama), pemilihan paket sesi per treatment, dan ringkasan biaya real-time.
  - `/dokter` — Profil dokter ber-SIP aktif, teknologi & protokol sterilitas, tahapan progres sesi, serta FAQ accordion.
  - `/reservasi` — Form reservasi dengan pemilihan dokter, slot jadwal, generator format pesan & link **WhatsApp otomatis**, kode antrean, serta peta lokasi klinik.
- **Sinkronisasi State Lintas Halaman:** Pilihan treatment, status pasien, dokter, slot waktu, dan kode antrean tersimpan di `localStorage` sehingga counter navbar dan ringkasan estimasi tetap sinkron di seluruh halaman.
- **SEO & Keamanan Produksi:** Meta Open Graph & Twitter Card, JSON-LD `MedicalClinic`, `robots.txt` dan `sitemap.xml` dinamis berbasis `CLINIC_CONFIG.isDemoMode`, halaman `404.html` custom, serta header keamanan & caching Cloudflare Pages di `public/_headers`.

## Tech Stack

- **Framework:** Astro (`^7.3.8`, `output: 'static'`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Type Checking:** `@astrojs/check` + TypeScript
- **Client Interactivity:** Vanilla JS (`public/clinic-app.js`)
- **Target Hosting:** Cloudflare Pages

## Struktur Proyek

```text
├── astro.config.mjs
├── package.json
├── tsconfig.json
├── public/
│   ├── _headers                   # Header keamanan & Cache-Control Cloudflare Pages
│   ├── clinic-app.js              # Logika interaktif lintas halaman & kalkulator estimasi
│   ├── favicon.svg                # Ikon emblem tab browser
│   ├── image-fallback.svg         # Gambar fallback aman
│   ├── og-image.jpg               # Preview Open Graph (1200×630)
│   └── images/                    # Logo emblem, aset Before/After, dan avatar testimoni
└── src/
    ├── components/                # Navbar, Footer, BeforeAfterSlider, ProcedureModal, dll.
    ├── data/
    │   ├── clinicConfig.ts        # Konfigurasi terpusat (brand, WA, alamat, domain, isDemoMode)
    │   ├── doctors.ts             # Data profil & jadwal dokter
    │   ├── treatments.ts          # Katalog treatment, harga satuan, durasi, & aftercare
    │   └── beforeAfterPresets.ts  # Preset kasus Before/After
    ├── layouts/
    │   └── BaseLayout.astro       # Layout utama, SEO metadata, preloader, & state injection
    ├── pages/
    │   ├── index.astro
    │   ├── layanan.astro
    │   ├── estimasi.astro
    │   ├── dokter.astro
    │   ├── reservasi.astro
    │   ├── 404.astro
    │   ├── robots.txt.ts
    │   └── sitemap.xml.ts
    └── styles/
        └── global.css             # Token tema Tailwind, animasi, & styling komponen
```

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Perintah verifikasi dan build:

```bash
npm run check     # TypeScript & Astro diagnostics
npm run build     # Build static output ke folder dist/
npm run preview   # Preview hasil build lokal
```

## Konfigurasi & Deploy (Cloudflare Pages)

1. Sesuaikan identitas klinik, nomor WhatsApp, alamat, URL domain, dan mode demo/produksi (`isDemoMode`) di `src/data/clinicConfig.ts`.
2. Perbarui data dokter (`src/data/doctors.ts`), layanan (`src/data/treatments.ts`), preset Before/After (`src/data/beforeAfterPresets.ts`), dan aset gambar di `public/images/`.
3. Deploy ke Cloudflare Pages dengan pengaturan:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
