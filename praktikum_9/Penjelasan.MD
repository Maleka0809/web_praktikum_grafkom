# Praktikum 09 — Penjelasan Adegan 3D pada Kanvas

## Sumber adegan

Direktori ini menggunakan satu proyek Blender, yaitu `grafkom2.blend`. Berkas `grafkom2.glb` digunakan untuk menampilkan geometri proyek tersebut di peramban. GLB memuat `Cube.002` (senapan), `Object_2` dalam hierarki `Sketchfab_model` (pisau), dan `Plane.001` (bidang dasar). Kanvas mempertahankan transformasi serta material ketiga objek dari GLB. Three.js menyesuaikan beberapa nama node saat pemuatan; sebagai contoh, `Cube.002` menjadi `Cube002`.

Peramban tidak dapat menampilkan berkas `.blend` secara langsung. GLB menyediakan geometri dan tekstur yang dapat diproses oleh penampil web, sedangkan `.blend` merupakan proyek asli yang dibuka dan disunting di Blender.

## Inventaris objek dan kaitannya dengan ketentuan tugas

Pemeriksaan langsung pada `grafkom2.blend` menunjukkan sembilan objek. Tiga objek bertipe Mesh mempunyai geometri pada GLB; objek lainnya memiliki fungsi yang berbeda dalam proyek Blender.

| Objek | Jenis dan data sumber | Peran dalam tugas | Tampilan web |
| --- | --- | --- | --- |
| `Cube.002` | Mesh senapan; 2.549 titik sudut, 2.338 bidang, UVMap, lima material | Model utama untuk ketentuan 1 (pemodelan, UV, material, dan tekstur) serta ketentuan 3 (komposisi) | Geometri dan material ditampilkan |
| `Object_2` | Mesh pisau dalam hierarki `Sketchfab_model`; 1.294 titik sudut, 2.144 bidang, UVMap, tiga material | Model eksternal untuk ketentuan 2 dan pasangan komposisi pada ketentuan 3 | Geometri dan material ditampilkan; peta PBR lengkap belum tersedia |
| `Plane.001` | Mesh bidang dasar; empat titik sudut, satu bidang, ukuran sekitar 100 × 100 unit Blender | Ground pada ketentuan 3 dan penerima bayangan pada ketentuan 4 | Geometri ditampilkan dan dapat disembunyikan |
| `Camera` | Kamera aktif; panjang fokus 50 mm, sensor 36 mm | Sudut pandang pada ketentuan 5 dan bingkai gambar akhir pada ketentuan 6 | Kamera interaktif web membingkai model secara otomatis |
| `Light` | Lampu Point; energi 3.000 W | Pencahayaan bentuk dan material pada ketentuan 4 | Posisi sumber digunakan sebagai dasar pendekatan WebGL |
| `Area` | Lampu Area; energi 4.000 W | Pencahayaan tambahan dan kelembutan bayangan pada ketentuan 4 | Diwakili pendekatan SpotLight untuk bayangan WebGL |
| `Sketchfab_model` | Empty induk hierarki impor | Mengelompokkan dan mentransformasikan model eksternal untuk ketentuan 3 | Hierarki ada; tidak menghasilkan geometri |
| `d35e0ab20f704f5d86917ec6e8cae1ea.obj.cleaner.materialmerger.gles` | Empty anak `Sketchfab_model` dan induk `Object_2` | Meneruskan transformasi model pisau untuk ketentuan 3 | Hierarki ada; tidak menghasilkan geometri |
| `SurfCurve` | Objek Surface terpisah | Dapat dievaluasi sebagai elemen pendukung komposisi pada ketentuan 3 | Tercatat tanpa mesh yang dapat ditampilkan pada GLB |

Keberadaan UV dan material pada `Cube.002` dapat diperiksa melalui proyek. Kepemilikan proses pemodelan dan pembuatan tekstur perlu didukung berkas kerja atau dokumentasi proses; nama objek dan node material saja tidak membuktikan siapa pembuatnya. Ketentuan render akhir perlu dinilai dari hasil render Blender, bukan dari tangkapan kanvas web.

## Pemodelan, pemetaan UV, dan material

`Cube.002` memiliki 2.549 titik sudut, 2.338 bidang, peta UV, dan lima slot material bertekstur. `Object_2` memiliki 1.294 titik sudut, 2.144 bidang, peta UV, dan tiga slot material. Mode **Beauty** pada kanvas menampilkan material GLB. Mode Base Color, Roughness, Metallic, UV checker, dan Wireframe digunakan untuk pemeriksaan sementara tanpa mengubah berkas sumber.

GLB memuat tekstur Base Color serta nilai Roughness dan Metallic. Peta Normal, Ambient Occlusion, dan Emission belum tersedia sebagai kanal tekstur aktif yang terpisah. Untuk memenuhi ketentuan peta PBR lengkap, peta yang sesuai dengan pemetaan UV model perlu dihubungkan pada material proyek Blender, kemudian adegan diekspor kembali ke GLB.

## Komposisi, kamera, dan pencahayaan

Posisi, skala, orientasi, dan bidang dasar berasal dari berkas sumber. Kamera web menyesuaikan bingkai agar `Cube.002` dan `Object_2` terlihat tanpa mengubah transformasi objek. Panjang fokus, jenis proyeksi, elevasi, dan sudut pandang dapat diatur melalui panel. Kamera asli tetap tersimpan dalam `.blend`.

Proyek Blender memiliki dua sumber cahaya: `Light` bertipe Point dan `Area` bertipe Area. Penampil web mengikuti posisi keduanya dan mendekati cahaya Area dengan SpotLight agar bayangan dapat ditampilkan di WebGL. Panel menyediakan pengaturan intensitas serta warna. Pencahayaan ambien berintensitas rendah digunakan sebagai pendekatan terhadap pencahayaan lingkungan Blender.

## Rendering

Kanvas menampilkan adegan 3D melalui perenderan WebGL interaktif. Tombol **Simpan tampilan kanvas** menyimpan pratinjau dari sudut pandang aktif. Untuk menghasilkan gambar tugas akhir, buka `grafkom2.blend` di Blender, lengkapi material, periksa kamera dan pencahayaan, pilih Eevee atau Cycles, lalu tekan **F12**.

## Konsep tipografi dan halaman web

Rancangan mengikuti gaya halaman praktikum lain melalui latar biru gelap dan aksen sian serta ungu. Jenis huruf Inter, dengan cadangan huruf sistem, digunakan untuk teks utama. Angka dan status menggunakan huruf monospace agar nilai parameter mudah dibandingkan. Pada layar kecil, panel kendali tersusun di bawah kanvas.

## Menjalankan

Jalankan `node praktikum_9/serve.cjs` dari direktori utama proyek, kemudian buka `http://127.0.0.1:5173/praktikum_9/index.html`. Berkas `viewer.bundle.js` memuat penampil Three.js lokal. Berkas `modelData.js` menyimpan salinan data yang identik dengan `grafkom2.glb` agar model dapat dimuat tanpa permintaan berkas terpisah. Setelah mengubah `main.js`, jalankan `node praktikum_9/build_web.cjs`. Jika GLB diganti, jalankan `node praktikum_9/build_model_data.cjs` agar data model pada halaman web ikut diperbarui.
