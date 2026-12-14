# Rencana Perbaikan Tampilan — Anti-Slop

## Tujuan

Rapikan tampilan seluruh halaman klinik agar terasa terarah, khas, dan dikerjakan dengan sengaja. Dokumen ini hanya mengatur pekerjaan visual yang akan dilakukan setelah ada instruksi mulai.

**Status saat ini:** Perbaikan awal pada `src/components/BeforeAfterSlider.astro` (reflow mobile, preset `flex-wrap`, dan pemindahan hint geser keluar foto) sudah diterapkan. Untuk bagian lain halaman, tetap lakukan audit dahulu, laporkan temuan bernomor, lalu tunggu persetujuan sebelum mengubah tampilan.

## Panduan yang dipakai

- [anti-slop core](https://github.com/miqdadbadjuber/anti-slop/blob/main/antislop.md)
- [antislop-ui](https://github.com/miqdadbadjuber/anti-slop/tree/main/skills/antislop-ui)
- [antislop-layoutmobile](https://github.com/miqdadbadjuber/anti-slop/tree/main/skills/antislop-layoutmobile)
- [antislop-human](https://github.com/miqdadbadjuber/anti-slop/tree/main/skills/antislop-human)
- Arah merek dan desain yang sudah diberikan: [PRD migrasi](prd_migrasi_astro_pre_deploy_cloudflare_klinik_kecantikan.md)

Pakai anti-slop sebagai filter kualitas, bukan sebagai style guide yang menciptakan identitas baru. Pertahankan arah editorial luxury boutique dalam PRD. Jangan menambahkan gaya atau pola dekoratif tanpa alasan yang jelas.

## Batasan mutlak

- Jangan mengubah, menulis ulang, menghapus, menambah, atau memindahkan **teks dan konten**. Termasuk judul, label, CTA, angka, testimoni, metadata, alt text, dan copywriting.
- Jangan mengubah alur, perilaku kontrol, routing, formulir, state booking, data treatment/dokter, URL, atau logika bisnis.
- Jangan mengganti atau membuat aset gambar baru tanpa persetujuan eksplisit. Perubahan crop, ukuran, atau posisi melalui styling hanya boleh dilakukan bila diperlukan untuk memperbaiki komposisi. *(Catatan: aset simulasi Before/After di `public/images/ba/` dan `public/clinic-app.js` sudah digenerate sebagai pasangan foto Before/After terpisah tanpa trik filter CSS.)*
- Jangan mengganti identitas visual yang ditentukan PRD. Warna, tipografi, dan karakter editorial tetap menjadi sumber arah.
- Jangan menerapkan pola generik secara merata: tumpukan kartu berulang, semua sudut pill, bayangan/glow di semua elemen, glassmorphism berlebihan, gradient/glow latar tanpa fungsi, dan dekorasi yang tidak membantu hierarki.
- Jangan mengorbankan keterbacaan, kontras, focus state keyboard, ukuran target sentuh, atau reflow mobile demi estetika.
- Jika perubahan visual membutuhkan perubahan teks, pola kontrol/interaksi, fungsi, atau aset (termasuk opsi mengubah kontrol preset Before/After menjadi carousel slide `←` `→`), hentikan bagian itu dan minta persetujuan terpisah.

## Catatan Keputusan Desain & Aset (Before/After Showcase)

- [x] Perbaikan reflow mobile awal di `src/components/BeforeAfterSlider.astro` (`order-*` mobile, tombol preset `flex-wrap`, dan drag hint di bawah slider).
- [x] Ubah pola navigasi kasus Before/After menjadi carousel 3-kartu terpusat (`src/components/BeforeAfterSlider.astro` & `public/clinic-app.js`) dengan tombol `←` `→`, kartu preview kiri/kanan yang bisa diklik, indikator dot, serta deskripsi + metrik + CTA di bawah (tanpa swipe horizontal pada area foto agar tidak bentrok dengan drag Before/After).
- [x] Evaluasi ulang dan ganti gambar simulasi `BA_PRESETS` di `public/clinic-app.js` & `src/components/BeforeAfterSlider.astro` dengan pasangan foto Before/After khusus (`/images/ba/*.jpg`) agar tidak lagi mengandalkan 1 foto + filter CSS.

## Todo

### 1. Audit visual — tanpa mengedit

- [ ] Baca ulang PRD serta komponen dan stylesheet yang terkait.
- [ ] Tinjau semua rute: Beranda, Layanan, Estimasi, Dokter, dan Reservasi.
- [ ] Periksa tampilan desktop, rentang tablet, dan mobile; catat bagian yang tidak reflow, terlalu padat, terlalu berulang, atau kehilangan hierarki.
- [ ] Kelompokkan temuan berdasarkan pola visual bersama dan dampaknya; jangan mengubah copy atau fungsi.
- [ ] Sampaikan temuan sebagai daftar bernomor dengan bukti lokasi/halaman dan usulan perubahan visual.
- [ ] Tunggu persetujuan pengguna atas temuan sebelum mulai mengedit.

### 2. Tetapkan arah visual — sebelum implementasi

- [ ] Gunakan arah dalam PRD sebagai dasar: editorial luxury boutique, palet warm ivory/champagne/deep espresso dengan aksen gold dan rose, serta Playfair Display dan Plus Jakarta Sans.
- [ ] Periksa apakah sudah ada `DESIGN.md`/`design.md`. Jika belum, turunkan ringkasan aturan visual hanya dari PRD dan temuan yang disetujui; jangan menciptakan arah merek baru.
- [ ] Minta konfirmasi atas ringkasan arah visual bila audit menunjukkan keputusan desain yang belum ditentukan.

### 3. Perbaikan tampilan — setelah persetujuan

- [ ] Rapikan hirarki layout, ritme jarak, lebar baca, skala tipografi visual, dan komposisi per bagian tanpa mengubah teks.
- [ ] Kurangi pengulangan kartu, radius, border, shadow, glow, blur, dan aksen; gunakan hanya saat membantu fungsi atau hierarki.
- [ ] Pertahankan elemen khas yang memang mendukung identitas: frame arch, paper grain, marquee, sheen, dan reveal—atur intensitas serta penggunaannya secara selektif.
- [ ] Pastikan navbar satu baris pada lebar yang dituju dan menu mobile tetap jelas serta mudah digunakan.
- [ ] Rancang ulang reflow mobile dan tablet berdasarkan titik saat konten mulai tidak muat, bukan sekadar mengecilkan tampilan desktop.
- [ ] Jaga kontras teks dan kontrol, focus-visible, state interaktif, target sentuh, dan ruang untuk zoom/keyboard.
- [ ] Batasi perubahan pada stylesheet, kelas visual, dan struktur presentasi yang diperlukan. Pertahankan markup semantik dan interaksi yang sudah ada.

### 4. Pemeriksaan hasil

- [ ] Bandingkan semua rute pada desktop, tablet, dan mobile; periksa lebar di antara breakpoint serta overflow horizontal.
- [ ] Pastikan semua teks tetap sama sebelum dan sesudah perubahan.
- [ ] Pastikan seluruh kontrol, navigasi, estimator, slider, modal, dan form masih bekerja.
- [ ] Jalankan `npm run check` dan `npm run build` setelah perubahan visual.
- [ ] Sampaikan laporan akhir berisi temuan yang diperbaiki, bukti pemeriksaan visual/responsif, hasil check/build, dan daftar item PASS/FAIL dari anti-slop Delivery Gate.

## Kriteria selesai

- Semua halaman punya hierarki dan ritme visual yang konsisten tanpa terlihat seperti template generik.
- Layout beradaptasi pada desktop, tablet, dan mobile tanpa overflow atau elemen penting terjepit.
- Konten, tulisan, copywriting, fungsi, dan aset tetap sesuai batasan di atas.
- Pemeriksaan aksesibilitas visual serta `npm run check` dan `npm run build` selesai, dan laporan PASS/FAIL disertakan.
