# Praktikum 09 — Isi grafkom2.blend pada Canvas

## Sumber scene

Folder ini memakai satu proyek Blender asli, `grafkom2.blend`, dan `grafkom2.glb` yang diberikan pengguna untuk menampilkan mesh di browser. GLB berisi `Cube.002` (senapan), `Object_2` dalam hierarki `Sketchfab_model` (pisau), dan `Plane.001`. Canvas memakai ketiga objek tersebut beserta transform dan material dari GLB. Tidak ada pedestal, cincin, atau ground yang dibuat oleh aplikasi. Three.js menormalkan beberapa nama node saat memuatnya, misalnya `Cube.002` menjadi `Cube002`.

Browser tidak dapat membaca berkas `.blend` secara langsung. GLB adalah format runtime untuk geometri dan tekstur dari scene Blender; `.blend` tetap proyek yang dibuka di Blender.

## Modeling, UV, dan material

`Cube.002` memiliki 2.549 vertex, 2.338 face, UVMap, dan lima slot material bertekstur. `Object_2` memiliki 1.294 vertex, 2.144 face, UVMap, dan tiga slot material. Mode **Beauty** pada canvas mempertahankan material GLB. Mode Base Color, Roughness, Metallic, UV checker, dan Wireframe adalah alat inspeksi sementara; mode tersebut tidak menambah objek ke scene atau mengubah berkas sumber.

GLB yang diberikan memuat tekstur Base Color serta nilai Roughness dan Metallic. Peta Normal, Ambient Occlusion, dan Emission tidak tersedia sebagai channel tekstur terpisah dalam GLB tersebut. Karena canvas sekarang harus setia pada sumber, aplikasi tidak memasang peta PBR buatan di atas model. Untuk memenuhi ketentuan tugas tentang peta PBR lengkap, peta yang benar perlu ditambahkan ke material pada proyek Blender sumber lalu diekspor kembali.

## Komposisi, kamera, dan pencahayaan

Posisi, skala, orientasi, dan plane berasal dari sumber. Kamera web otomatis membingkai `Cube.002` dan `Object_2` agar keduanya terlihat tanpa mengubah transform objek. Pengguna dapat mengubah focal length, proyeksi, elevasi, orbit, zoom, dan preset sudut pandang. Kamera asli tetap tersimpan dalam `.blend`.

Sumber Blender memiliki dua lampu: `Light` bertipe Point dan `Area` bertipe Area. Viewer memakai posisi kedua lampu tersebut. Area Light diaproksimasi sebagai SpotLight pada WebGL agar bayangannya dapat ditampilkan. Panel mengatur intensitas dan warna dua lampu itu; Ambient Light rendah mendekati pencahayaan world Blender. Tidak ada mesh lampu tambahan pada canvas.

## Rendering

Canvas adalah render WebGL interaktif dari mesh sumber, bukan gambar PNG. Tombol **Simpan tampilan canvas** menyimpan sudut pandang yang aktif. Untuk render final Eevee atau Cycles, buka `grafkom2.blend` di Blender, atur kamera dan kualitas render sesuai kebutuhan, lalu tekan **F12**.

## Konsep font dan web

Tampilan mengikuti praktikum lain: latar biru gelap, aksen cyan dan ungu, serta canvas besar dengan panel kontrol. Inter dengan fallback font sistem dipakai untuk teks utama. Label angka dan status memakai monospace agar perubahan parameter mudah dibaca. Pada layar kecil, panel kontrol berpindah ke bawah canvas.

## Menjalankan

Jalankan `node praktikum_9/serve.cjs` dari root proyek, lalu buka `http://127.0.0.1:5173/praktikum_9/index.html`. `viewer.bundle.js` berisi runtime Three.js lokal. `modelData.js` menyimpan byte yang identik dengan `grafkom2.glb`, sehingga viewer tidak perlu melakukan `fetch` terhadap file GLB. `main.js` adalah sumber viewer; setelah mengubahnya, jalankan `node praktikum_9/build_web.cjs` untuk membangun ulang bundle. Jika GLB diganti, jalankan `node praktikum_9/build_model_data.cjs` agar salinan byte tertanam ikut diperbarui.
