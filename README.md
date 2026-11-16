# Website Praktikum Grafika Komputer A

Website praktikum interaktif menggunakan HTML, CSS, dan JavaScript tanpa React.

## Anggota Kelompok

### Member 01
- **Nama**: Maleka Ghaniya
- **NRP**: 5025241189
- **Email**: malekaghaniya0809@gmail.com
- **Phone**: 085774650914
- **WhatsApp**: [https://wa.me/6285774650914](https://wa.me/6285774650914)

### Member 02
- **Nama**: Jahhaza Assiqooyah Nurul Hidayah
- **NRP**: 5025241019
- **Email**: jahhazaassiqooyah123@gmail.com
- **Phone**: 081336810488
- **WhatsApp**: [https://api.whatsapp.com/send/?phone=6281336810488&text&type=phone_number&app_absent=0](https://api.whatsapp.com/send/?phone=6281336810488&text&type=phone_number&app_absent=0)

---

## Struktur
- `index.html` — halaman Home (Interactive Canvas, 3D Hero, & modul praktikum)
- `halaman_awal/halaman_praktikum.html` — daftar praktikum
- `halaman_awal/kontak_kami.html` — informasi anggota kelompok
- `halaman_awal/praktikum1.html` — Interactive Canvas
- `halaman_awal/praktikum.css` — styling utama dan animasi interaktif
- `halaman_awal/state-based.js` — implementasi State-Based terpisah
- `halaman_awal/event-based.js` — implementasi Event-Based terpisah
- `praktikum-webgl-02/` — Praktikum 02 (WebGL Primitives & Shaders)
- `praktikum_Transformasi_dan_Sistem_Koordinat_03/` — Praktikum 03 (Transformasi & Sistem Koordinat)
- `praktikum_Kamera dan Proyeksi 3D_04/` — Praktikum 04 (Kamera dan Proyeksi 3D)
- `praktikum_Lighting, Shading & Texture_05/` — Praktikum 05 (Lighting, Shading & Texture)
- `praktikum_6/` — Praktikum 06 (Framework WebGL / Three.js)
- `praktikum_7/` — Praktikum 07 (Animasi Kompleks & Hierarchical Scene 3D)
- `praktikum_8/` — Praktikum 08 (Blender Fundamental & 3D Modeling)
- `praktikum_9/` — Praktikum 09 (isi scene Blender asli, dua model, plane, inspeksi material, serta kontrol kamera dan dua lampu)
- `ETS/` — Evaluasi Tengah Semester (All-in-One Studio: WebGL 2.0 Native, GLSL Shader Lab, & Three.js 3D Studio)

## Cara Menjalankan
Buka `index.html` di browser. Untuk hasil terbaik gunakan VS Code + Live Server.

Untuk Praktikum 09, jalankan `node praktikum_9/serve.cjs` dari folder proyek, lalu buka `http://127.0.0.1:5173/praktikum_9/index.html`. Canvas memuat mesh 3D dari GLB sumber melalui `modelData.js` lokal; model tidak bergantung pada permintaan jaringan dari browser.

## Kontrol Praktikum 1
### State-Based
- W/A/S/D atau Arrow: menggerakkan player
- P: Pause/Resume
- R: Reset
- C: ganti warna bola
- Klik Canvas: membuat lingkaran
- Speed: mengatur kecepatan
- Trail Effect: efek jejak

### Event-Based
- W/A/S/D atau Arrow: menggerakkan player melalui event keyboard
- P: Pause/Resume
- R: Reset
- C: ganti warna bola
- Klik Canvas: membuat lingkaran

State-Based dan Event-Based berada pada file JavaScript yang berbeda dan tidak digabungkan.
