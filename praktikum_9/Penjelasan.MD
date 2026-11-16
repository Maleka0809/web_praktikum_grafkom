# Praktikum 09 — Scene Blender, Camera, dan Lighting

## 1. Konsep scene

Scene menampilkan **senapan hasil modeling sendiri** dari mesh awal `Cube.002` dan **pisau impor** dari mesh awal `Object_2`. Keduanya kini berada dalam **satu proyek Blender, `grafkom2.blend`**, pada pedestal terpisah dengan satu ground. Nama mesh dalam scene final menjadi `Model_Sendiri_UV` dan `Model_Impor_PBR`. Tidak ada proyek `.blend` kedua.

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

`final_render.png` dihasilkan dari `grafkom2.blend` dengan **Eevee**, resolusi **1600 × 900**, dan view transform **AgX**. File PNG ini adalah keluaran render Blender dan tidak digunakan sebagai isi canvas. Untuk mengulangnya:

1. Buka `grafkom2.blend` di Blender.
2. Pastikan kedua model, ground, ketiga Area Light, dan kamera aktif terlihat.
3. Pilih Eevee atau Cycles; untuk Cycles, aktifkan denoise dan sesuaikan samples menurut kemampuan komputer.
4. Tekan **F12**, lalu simpan hasil dari jendela Render Result.

Canvas memuat **`grafkom2.glb` yang diberikan pengguna**. GLB tersebut berisi mesh senapan `Cube.002`, pisau `Object_2`, dan plane asli. Saat dimuat, aplikasi menormalkan skala dan posisi dua model, menyembunyikan plane sangat besar dari ekspor, lalu membuat ground dan pedestal di scene WebGL. Peta Roughness, Metallic, Normal, dan AO pelengkap dipasang pada material pisau saat runtime. Browser tidak dapat membaca format proyek `.blend` secara langsung; `grafkom2.blend` tetap satu proyek Blender untuk dibuka dan dirender di Blender. Canvas menampilkan model 3D yang dapat diorbit dan diterangi ulang, bukan gambar PNG. Pilihan **UV checker** menempelkan pola buatan di atas koordinat UV kedua model; **Wireframe** memperlihatkan topologi mesh. Klik model untuk melihat jumlah vertex, face, dan materialnya. Tombol **Simpan tampilan canvas** mengambil gambar dari sudut kamera dan lighting yang sedang aktif.

## 7. Konsep font dan web

Tampilan mengikuti bahasa visual praktikum lain: latar biru gelap, kartu transparan, aksen cyan dan ungu, navigasi yang sama, dan panel kerja berbasis canvas. **Inter** dengan fallback font sistem dipilih untuk teks utama karena bentuk hurufnya jelas pada ukuran kecil dan tersedia luas di browser. Label parameter, FOV, dan status memakai **monospace** agar angka mudah dibandingkan saat slider berubah. Hierarki dibentuk lewat judul besar, eyebrow huruf kapital, dan teks bantuan berwarna redup.

Canvas berukuran dominan di kiri agar model menjadi fokus. Kontrol kamera, lighting, dan inspeksi PBR diletakkan di kanan seperti panel studio. Pada layar sempit, panel berpindah ke bawah canvas. Semua tombol tetap memakai label teks agar fungsi kontrol tidak bergantung pada warna saja.

## 8. Struktur berkas

| Berkas | Fungsi |
| --- | --- |
| `grafkom2.blend` | Satu proyek Blender final: dua model, UV, material, ground, lampu, dan kamera |
| `build_scene.py` | Skrip satu kali untuk menata sumber awal dan mengekspor model serta render |
| `grafkom2.glb` | File GLB yang diberikan pengguna, dipakai langsung sebagai sumber mesh pada canvas |
| `assets/*.png` | Peta Roughness, Metallic, Normal, dan AO buatan untuk model impor |
| `final_render.png` | Hasil render Eevee |
| `index.html`, `style.css`, `main.js` | Halaman praktikum dan kontrol canvas |
| `vendor/three/` | Runtime Three.js lokal agar canvas tidak membutuhkan CDN |
| `serve.cjs` | Server lokal untuk menjalankan ES modules dan GLB |

Jalankan dari root proyek dengan `node praktikum_9/serve.cjs`, lalu buka `http://127.0.0.1:5173/praktikum_9/index.html`. Bisa juga memakai Live Server. Berkas `.blend` bukan format web; membuka `index.html` langsung melalui `file://` dapat membuat browser memblokir ES modules dan GLB. Runtime Three.js sudah tersedia lokal, jadi koneksi internet tidak diperlukan untuk canvas.
