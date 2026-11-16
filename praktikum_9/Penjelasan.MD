# Praktikum 09 — Scene Blender, Camera, dan Lighting

## 1. Konsep scene

Scene menampilkan **senapan hasil modeling sendiri** dari mesh `Cube.002` dan **pisau impor** dari mesh `Object_2` di `grafkom2.blend`. Keduanya ditempatkan pada pedestal terpisah dengan satu ground, sehingga siluet dan perbedaan material dapat dibaca dalam satu frame. `grafkom2.blend` dipertahankan sebagai sumber; `grafkom2_studio.blend` adalah scene final yang sudah dirapikan.

## 2. Modeling, UV, material, dan tekstur

- Senapan sumber memiliki 2.549 vertex, 2.338 face, satu `UVMap`, dan lima slot material. Tekstur warna pada lima slot tersebut sudah tertanam dalam berkas sumber.
- Pisau impor memiliki 1.294 vertex, 2.144 face, dan satu `UVMap`. Hierarki sumbernya bernama `Sketchfab_model`. Nama pembuat dan lisensi tidak tersimpan dalam berkas, sehingga provenance perlu dilengkapi sebelum aset dipublikasikan ulang di luar tugas ini.
- Dua referensi tekstur warna pisau yang putus diarahkan ke gambar logam dan kayu yang sudah tertanam dalam berkas sumber. Detail tambahan `roughness.png`, `metallic.png`, `normal.png`, dan `ambient_occlusion.png` dibuat secara prosedural untuk praktikum ini, lalu dipetakan melalui UV pisau. Peta ini adalah pelengkap buatan pada aset impor, bukan peta PBR asli dari penyedia model.
- Base Color menentukan warna permukaan; Roughness mengatur lebar kilau; Metallic menentukan respons logam; Normal menambah detail semu pada permukaan; AO menegaskan area cekung dan kontak. AO dikalikan dengan warna dasar pada shader Blender dan dipasang sebagai `aoMap` terpisah pada preview web. Emission tidak dipasang pada pisau karena peta emission tidak tersedia pada sumber.

## 3. Komposisi dan ground

Skrip `build_scene.py` menormalkan ukuran kedua mesh, memusatkan objek, dan menempatkannya di dua pedestal. Cincin cyan memberi batas visual pada tiap display. Ground datar menerima bayangan sehingga objek tidak terlihat melayang. Fokus visual tetap pada kedua model, sementara pedestal dan warna latar menjadi elemen pendukung.

## 4. Lighting

Scene Blender memakai tiga `Area Light`: **Key** hangat membentuk volume utama, **Fill** dingin membuka area gelap, dan **Rim** cyan memisahkan siluet dari latar. Area light berukuran besar menghasilkan transisi bayangan yang lembut. Canvas memakai tiga lampu real-time yang mengikuti peran yang sama, dengan preset Studio, Golden Hour, dan Cyan/Magenta. Intensitas dan lampu individual dapat diubah di panel kanan.

## 5. Camera

Kamera Blender menggunakan focal length **50 mm**, sensor **36 mm**, sudut tiga perempat, dan target di tengah dua model. Resolusi final **1600 × 900**. Pada canvas, mode Perspective dan Orthographic, focal length 24–85 mm, tinggi kamera, preset ISO/Front/Side/Top, orbit, zoom, dan pan dapat diubah. Nilai FOV horizontal dihitung dari `2 × atan(36 / (2 × focal length))`.

## 6. Final render Blender

`final_render.png` dihasilkan dari `grafkom2_studio.blend` dengan **Eevee**, resolusi **1600 × 900**, dan view transform **AgX**. Untuk mengulangnya:

1. Buka `grafkom2_studio.blend` di Blender.
2. Pastikan kedua model, ground, ketiga Area Light, dan kamera aktif terlihat.
3. Pilih Eevee atau Cycles; untuk Cycles, aktifkan denoise dan sesuaikan samples menurut kemampuan komputer.
4. Tekan **F12**, lalu simpan hasil dari jendela Render Result.

Canvas menggunakan `grafkom2_studio.glb` yang diekspor dari scene sama. Tampilan real-time Three.js dapat berbeda dari Eevee karena model pencahayaan dan pengolahan warna browser tidak identik.

## 7. Konsep font dan web

Tampilan mengikuti bahasa visual praktikum lain: latar biru gelap, kartu transparan, aksen cyan dan ungu, navigasi yang sama, dan panel kerja berbasis canvas. **Inter** dengan fallback font sistem dipilih untuk teks utama karena bentuk hurufnya jelas pada ukuran kecil dan tersedia luas di browser. Label parameter, FOV, dan status memakai **monospace** agar angka mudah dibandingkan saat slider berubah. Hierarki dibentuk lewat judul besar, eyebrow huruf kapital, dan teks bantuan berwarna redup.

Canvas berukuran dominan di kiri agar model menjadi fokus. Kontrol kamera, lighting, dan inspeksi PBR diletakkan di kanan seperti panel studio. Pada layar sempit, panel berpindah ke bawah canvas. Semua tombol tetap memakai label teks agar fungsi kontrol tidak bergantung pada warna saja.

## 8. Struktur berkas

| Berkas | Fungsi |
| --- | --- |
| `grafkom2.blend` | Sumber dua model asli |
| `build_scene.py` | Menyusun scene final, melengkapi PBR, mengekspor GLB, dan merender PNG |
| `grafkom2_studio.blend` | Scene Blender final |
| `grafkom2_studio.glb` | Aset mesh untuk canvas Three.js |
| `assets/*.png` | Peta Roughness, Metallic, Normal, dan AO buatan untuk model impor |
| `final_render.png` | Hasil render Eevee |
| `index.html`, `style.css`, `main.js` | Halaman praktikum dan kontrol canvas |

Jalankan halaman melalui Live Server atau server lokal agar import module Three.js dan file GLB dapat dibaca browser. Koneksi internet diperlukan untuk memuat Three.js dari CDN.
