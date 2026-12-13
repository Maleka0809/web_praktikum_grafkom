# FINAL PROJECT (EAS) — GRAFIKA KOMPUTER (EF234504)
## Bikini Bottom & Sandy's Treedome — Unity URP Interactive 3D Scene
### Departemen Teknik Informatika — Fakultas Teknologi Elektro dan Informatika Cerdas
### Institut Teknologi Sepuluh Nopember (ITS) Surabaya

---

## Informasi & Tautan Proyek

| Informasi Proyek | Detail |
|---|---|
| **Mata Kuliah** | EF234504 — Grafika Komputer (Final Project Kelompok / EAS) |
| **Judul Proyek** | **Bikini Bottom & Sandy's Treedome — Interactive 3D Scene (Unity URP)** |
| **Kelompok** | Kelompok 12 |
| **Engine & Pipeline** | Unity `6000.6.11f1` — Universal Render Pipeline (URP) `17.6.0` |
| **Repositori Project Unity** | [https://github.com/Maleka0809/final_praktikum_GrafikaKomputer](https://github.com/Maleka0809/final_praktikum_GrafikaKomputer) |
| **Repositori Laporan / Web** | [https://github.com/Maleka0809/web_praktikum_grafkom](https://github.com/Maleka0809/web_praktikum_grafkom) |
| **Unduhan Build Aplikasi (Windows)** | [EAS/FP-windows_apk/](https://github.com/Maleka0809/web_praktikum_grafkom/tree/main/EAS/FP-windows_apk) (`EAS/FP-windows_apk/FP_grafkom_kel12.exe`) |
| **Video Demo (Google Drive)** | [Tonton Video Demo Final Project](https://drive.google.com/drive/folders/1CgrxNa2l6Db2h3wSSWGQ2rrbEsrhPewC?usp=sharing) |

---

## 1. Identitas Kelompok & Pembagian Kontribusi

Proyek ini dikerjakan secara berkelompok dengan pembagian tanggung jawab yang terstruktur dari tahap pemodelan, penyusunan lingkungan, pencahayaan, shader/VFX, interaksi, hingga optimasi dan evaluasi performa:

| No | Nama Lengkap | NRP | Peran & Kontribusi Utama |
|---|---|---|---|
| 1 | **Maleka Ghaniya** | `5025241189` | Penyusunan lingkungan utama kota Bikini Bottom (Terrain, jalan berbasis Unity Splines, penataan Rumah Nanas, Rumah Patrick, Rumah Squidward, Krusty Krab, Chum Bucket), pemodelan Blender (*Krusty Krab*, karang, batu sungai, rumput), sistem **Day/Night Global** (`DayNightController.cs`), fitur **The Flying Dutchman** (`DutchmanSpawner.cs`, `DutchmanRimLight.cs`, shader `DutchmanRimGlow.shader`), serta **VFX Stylized Smoke** (`VFX_StylizedSmoke.vfx` & `smoke.shadergraph`), integrasi scene final, dan build aplikasi. |
| 2 | **Jahhaza Assiqooyah Nurul Hidayah** | `5025241019` | Pengembangan zona **Sandy's Treedome** (eksterior kubah & interior rumah pohon) dan **Jellyfish Fields**, pemodelan & texturing PBR aset kustom (`build_jellyfish_fields.py`, `build_sandy_assets.py`, `build_tree_interior.py`, `build_tree_window.py`), sistem **Portal Real-Time** (`PortalView.cs`, `PortalScreen.shader`), custom shaders (`SG_EmissionPulse.shadergraph`, `SG_SeaweedWave.shadergraph`, `DomeGlass.shader`, `GrassWind.shader`), seluruh sistem interaksi first-person (`FirstPersonController.cs`, `PlayerInteractor.cs`, sakelar lampu, pintu engsel, air mancur, bangku, kasur, roda lari, papan info, interaksi Jellyfish Fields), post-processing (`Global Volume`, SSAO, DoF), kamera preset, serta sistem optimasi & benchmarking (`OptimizationToggle.cs`, `PerformanceHUD.cs`, `ReflectionProbeRefresher.cs`). |

---

## 2. Konsep, Tema & Komposisi Scene 3D

### 2.1 Konsep & Tema Utama
Proyek ini mengangkat tema lingkungan fantasi bawah laut **Bikini Bottom** yang terdiri dari tiga kawasan ikonik yang saling terhubung dalam satu dunia 3D utuh (`Assets/Scenes/SampleScene.unity`):

1. **Kawasan Permukiman & Pusat Kota Bikini Bottom**
   - Menampilkan deretan rumah ikonik (**Rumah Nanas SpongeBob**, **Rumah Batu Patrick**, **Rumah Moai Squidward**) serta kawasan bisnis (**Krusty Krab** lengkap dengan papan tanda kerang dan **Chum Bucket**).
   - Dihubungkan oleh jaringan jalan raya yang dibentuk menggunakan **Unity Splines** (`com.unity.splines`) di atas dua kontur **Terrain** berpasir, lengkap dengan dekorasi karang, bunga langit (*sky flowers*), dan batu sungai.
   - Pada suasana **Malam Hari**, pemain dapat memicu kemunculan dramatis **The Flying Dutchman** yang bangkit dari bawah tanah disertai efek asap hijau spektral.

2. **Kawasan Sandy's Treedome (Eksterior Kubah & Interior Rumah Pohon)**
   - Kubah kaca raksasa berisi ekosistem taman darat berumput hijau dengan pohon ek besar di tengahnya, dilengkapi **Airlock** berpintu ganda, air mancur taman, meja & bangku piknik, lampu taman, roda lari (*exercise wheel*), serta sistem **Portal Real-Time** pada pintu batang pohon yang memperlihatkan langsung isi interior rumah pohon sebelum pemain masuk.
   - Di dalam interior rumah pohon terdapat ruangan hangat berkayu lengkap dengan tempat tidur, karpet, rak buku, lampu tidur, lampu gantung, serta jendela yang menghadap ke luar.

3. **Kawasan Jellyfish Fields**
   - Berada di luar airlock Treedome; berupa perbukitan bertingkat (*Terrace Hill*) dengan lengkungan karang tinggi (*Coral Arch*), cincin karang, karang bercabang, anemon laut, bulu babi (*urchin*), bunga laut, papan petunjuk *Jellyfish Fields*, rumput laut bergelombang, hamparan rumput 3D yang bereaksi terhadap langkah kaki pemain, serta **16 ubur-ubur** (`UburUbur_0` – `UburUbur_15`) yang melayang, berpendar, dan bereaksi saat didekati.

### 2.2 Kontribusi Pemodelan 3D Kelompok (Blender) vs Aset Eksternal
Untuk memastikan komposisi bukan sekadar menyusun satu paket *environment* siap pakai, kelompok menggabungkan **model buatan sendiri di Blender** dengan aset eksternal yang telah dikurasi dan disesuaikan skala, material, serta hierarkinya:

- **Model Buatan Sendiri (Blender):**
  - Bangunan & lingkungan kota: `KrustyKrab.fbx`, `CORAL_SPONGEBOB.fbx`, `Spongebob house river rock.fbx`, `grass.obj`, `smokevfx.fbx`.
  - Seluruh aset flora, karang, dan kontur **Jellyfish Fields**: `JF_Anemone.fbx`, `JF_CoralArch.fbx`, `JF_CoralBoulder.fbx`, `JF_CoralBranch.fbx`, `JF_CoralRing.fbx`, `JF_CoralRock.fbx`, `JF_Flower.fbx`, `JF_GrassClump.fbx`, `JF_TerraceHill.fbx`, `JF_Urchin.fbx`.
  - Aset kustom **Sandy Area & Treedome**: `TreeInterior.fbx`, `TreeWindow.fbx`, `Rumput_A.fbx`, `Rumput_B.fbx`, `SandyDome.fbx`, `SandyLamp.fbx`, `SandySwitch.fbx`, `SandyTree.fbx`, `Seaweed.fbx`, `SkyFlower.fbx`, `Coral.fbx`, `Rock.fbx`, `GrassTuft.fbx`, `JellyfishHill.fbx`, `JellyfishSign.fbx`.
- **Aset Eksternal Terintegrasi:**
  - *Sandy's Treedome* (struktur dasar kubah), *Jellyfish Fields Sign*, *Jellyfish*, *SpongeBob Pineapple House*, *Patrick's House*, *Squidward's House*, *Krusty Krab Sign*, *Chum Bucket*, *The Flying Dutchman Animation*, serta tekstur PBR pasir & kerikil 4K. (Detail sumber dan lisensi tercantum lengkap pada **Bagian 10**).

---

## 3. Material & Texturing (URP PBR)

Seluruh permukaan dalam scene menggunakan **URP Lit / Custom URP Shaders** dengan konfigurasi peta tekstur *Physically Based Rendering* (PBR) yang disesuaikan dengan karakter fisik masing-masing bahan:

| Karakter Bahan | Contoh Material di Proyek | Peta Tekstur PBR & Sumber | Penyesuaian Material |
|---|---|---|---|
| **Kayu & Interior Rumah Pohon** | `TD_RI_DindingKayu`, `TD_RI_LantaiPapan`, `TD_RI_KayuPerabot`, `TD_PintuPohon`, `TD_KulitPohon` | Tekstur buatan sendiri: `T_KayuHalus_*` & `T_KayuPapan_*` (**Albedo**, **Normal**, **Metallic/Smoothness**) + `MI_STH_Tree_*` | Roughness moderat untuk kayu alami, tiling UV konsisten mengikuti arah serat papan dan batang pohon. |
| **Pasir, Kerikil & Batu Karang** | `TD_PasirKerikil_Eksternal`, `M_Sand`, `M_Rock`, `M_JF_Cliff`, `New Terrain Material` | PBR eksternal `sandy_gravel_02_diff_4k.jpg` & `disp_4k.png`, `T_Gravel_Albedo/Normal/Height/MetalSmooth`, `sand_diffuse.png`, `sand_normal.png`, `coral_bake.png` | Smoothness rendah (matte), normal map memberi mikro-relief butiran pasir dan pori karang tanpa menambah poligon. |
| **Logam & Kuningan** | `TD_Airlock_Kuningan`, `TD_PintuPohon_Besi`, `TD_RI_Tembaga`, `TD_RI_Logam`, `M_DomeMetal` | Packed **Metallic/Smoothness** + **Normal Map** (`MI_STH_Rim_01/02_*`, `MI_STH_Door_*`) | Nilai Metallic tinggi dan Smoothness terkalibrasi untuk pantulan spekular tegas pada bingkai kubah dan engsel airlock. |
| **Kaca & Permukaan Reflektif** | `TD_KacaKubah`, `TD_Airlock_Kaca`, `TD_RI_KacaJendela` | Tekstur noda tipis `T_KacaKubah_Noda.png` + shader kustom `BikiniBottom/DomeGlass` | Transparansi *premultiplied alpha* (`Blend One OneMinusSrcAlpha`), Schlick Fresnel, dan pantulan *Reflection Probe*. |
| **Vegetasi & Organik** | `TD_Rumput3D_Final`, `M_JF_GrassBlade`, `TD_RumputLaut`, `M_JF_Jellyfish` | `T_Grass_Albedo/Normal`, `T_JF_Jellyfish.png`, gradasi warna prosedural + translusensi | Gradasi warna pangkal-ke-ujung pada helai rumput 3D serta emisi dinamis (*MaterialPropertyBlock*) pada ubur-ubur. |

---

## 4. Lighting & Suasana Visual

### 4.1 Hierarki Pencahayaan
Pencahayaan dibangun dengan hierarki tiga lapis agar siluet, kedalaman ruang, dan kontak objek terhadap permukaan terbaca jelas:

1. **Main Light (Pencahayaan Utama):**
   - `Directional Light` berperan sebagai matahari pada mode **Siang** (`color: RGB(1.0, 0.96, 0.85)`, `intensity: 1.2`, rotasi `(50°, -30°, 0°)`) dan bertransisi mulus menjadi cahaya bulan pada mode **Malam** (`color: RGB(0.25, 0.40, 0.80)`, `intensity: 0.2`, rotasi `(20°, 150°, 0°)`).
2. **Secondary / Local Lights (Pencahayaan Pendukung):**
   - Lampu taman di dalam Treedome (`LampuTaman` — Point Lights hangat yang terhubung ke `LightSwitch.cs`), pencahayaan interior rumah pohon (`Lampu_Gantung`, `Lampu_Interior`, `Lampu_Tidur`), serta lampu malam di area Jellyfish Fields (`LampuMalam_JellyfishFields` — `PinkGlow_0`, `PinkGlow_1`, `PinkGlow_2`).
3. **Accent Lights (Pencahayaan Aksen):**
   - `Spot Light` terarah pada titik fokus Treedome (`Aksen_SpotAirMancur`, `Aksen_SpotPintuPohon`, `Aksen_SpotRodaLari`) untuk menonjolkan objek interaktif utama.
   - `RimGlow_AutoLight` (`DutchmanRimLight.cs`) yang menyinkronkan warna lampu Point/Spot secara otomatis dengan properti `_GlowColor` HDR milik shader The Flying Dutchman.

### 4.2 Environment Lighting, Shadow & Mixed/Realtime Lighting
- **Environment Lighting & Reflection:** Menggunakan *Runtime Instanced Skybox* pada `DayNightController.cs` (agar perubahan *tint* dan *exposure* saat runtime tidak merusak aset asli), pembaruan `DynamicGI.UpdateEnvironment()`, serta `ReflectionProbe_Kubah` (Box Projection & Reflection Probe Blending aktif di `PC_RPAsset.asset`) untuk pantulan realistis pada kaca kubah.
- **Teknik Lighting & Sinkronisasi Dua Suasana (Siang ↔ Malam):**
  - Konfigurasi `LS_Final.lighting` menggunakan `MixedBakeMode: 2` (Shadowmask) dengan `RealtimeEnvironmentLighting: 1`, sementara transisi **Siang ↔ Malam** (`T` atau `N`) dikendalikan melalui lampu dan lingkungan real-time.
  - Hal ini dipilih secara sengaja karena perubahan lampu real-time tidak otomatis memperbarui informasi pencahayaan yang tersimpan dalam *baked lightmap*. Dengan memanfaatkan *realtime directional light*, *dynamic skybox tint/exposure*, dan sinkronisasi otomatis lampu lokal (`SyncSandyLights` pada `DayNightController.cs` yang terhubung ke `TreedomeRefs` & `LightSwitch`), perubahan antara kondisi **Siang Cerah** dan **Malam Dramatis** berlangsung halus dan konsisten di seluruh zona tanpa meninggalkan bayangan atau cahaya *baked* yang tidak sesuai.

---

## 5. Interaksi Pengguna & Petunjuk Kontrol

### 5.1 Kontrol Navigasi & Sistem Kamera
Aplikasi dilengkapi navigasi **First-Person** menggunakan `CharacterController` (`FirstPersonController.cs`) dengan *collider* penuh pada terrain, jalan, dinding kubah, rumah pohon, dan penghalang utama sehingga pemain tidak menembus lantai maupun objek solid. Panel bantuan HUD (`ControlsHUD.cs`) dan indikator interaksi raycast (`PlayerInteractor.cs` berupa crosshair `+` dan prompt `[E] ...`) tampil langsung di layar.

| Tombol | Fungsi |
|---|---|
| **`W` `A` `S` `D` / Arrow Keys** | Bergerak (maju, mundur, geser kiri/kanan) |
| **`Left Shift`** | Berlari (*Sprint*) |
| **`Space`** | Melompat |
| **`Mouse`** | Mengarahkan sudut pandang kamera |
| **`Esc` / Klik Kiri** | Melepas / mengunci kembali kursor mouse |
| **`E`** | **Interaksi kontekstual** dengan objek yang diarahkan crosshair (dan memanggil/menghilangkan Flying Dutchman saat malam) |
| **`T` atau `N`** | **Ganti suasana pencahayaan Siang ↔ Malam** secara real-time |
| **`P`** | Toggle **Post-Processing ON/OFF** (untuk perbandingan visual) |
| **`F`** | Toggle **Depth of Field ON/OFF** |
| **`1`** | Kembali ke **Kamera Player (First-Person)** |
| **`2` – `5`** | Berpindah ke **Kamera Shot Sinematik** (`Shot_Luar`, `Shot_DalamKubah`, `Shot_PintuPohon`, `Shot_Interior`) |
| **`6`** | Berpindah ke **Kamera Shot Jellyfish Fields** (`Shot_JellyfishFields`) |
| **`7`** | Eksperimen perbandingan **Intensitas Lampu Sandy** (Nilai A ↔ Nilai B) |
| **`8`** | Eksperimen perbandingan **Intensitas Bloom** (Nilai A ↔ Nilai B) |
| **`O`** | Toggle **Optimasi ON/OFF** (perbandingan Sebelum vs Sesudah optimasi) |
| **`B`** | Menjalankan **Benchmark Otomatis 10 Detik** (hasil dicatat ke Console & CSV) |
| **`F1`** | Tampilkan / sembunyikan panel **Performance HUD** (FPS & Profiler stats) |
| **`H`** | Tampilkan / sembunyikan panel **Petunjuk Kontrol (HUD)** |

### 5.2 Daftar Fitur Interaksi (10+ Jenis Interaksi Berbeda)
Melebihi syarat minimal 3 jenis interaksi, scene ini mengimplementasikan beragam interaksi terintegrasi:

1. **Sakelar Lampu Treedome (`LightSwitch.cs`):** Tekan `E` untuk menyalakan/mematikan Point Light taman Sandy, mengubah `_EmissionColor` bola lampu via `MaterialPropertyBlock`, menggerakkan animasi tuas sakelar, serta memicu partikel burst.
2. **Pintu Berengsel & Portal Real-Time (`DoorToggle.cs` + `PortalView.cs`):** Tekan `E` pada pintu *airlock* atau pintu rumah pohon untuk membuka/menutup dengan kurva *smootherstep*. Saat pintu pohon terbuka, kamera portal merender interior secara *real-time* ke permukaan lubang pintu (`PortalScreen.shader`).
3. **Masuk / Keluar Interior Rumah Pohon (`TeleportInteractable.cs` & `WalkInTeleport.cs`):** Setelah pintu terbuka, pemain dapat menekan `E` atau berjalan masuk menembus portal dengan pemetaan pose mulus sekaligus mengaktifkan/menonaktifkan *culling* interior.
4. **Mesin Air Mancur Interaktif (`FountainMachine.cs`):** Tekan `E` untuk menyalakan/mematikan semprotan air (*continuous particle*), memicu ledakan percikan (*burst*), menyalakan Spot Light aksen, serta mengubah warna dan kecepatan denyut shader **`SG_EmissionPulse`**.
5. **Kemunculan The Flying Dutchman (`DutchmanSpawner.cs`):** Pada kondisi **Malam Hari** (tekan `T`/`N`), tekan `E` untuk memanggil asap spektral **`VFX_StylizedSmoke.vfx`** dari bawah tanah diikuti naiknya The Flying Dutchman dengan shader **`DutchmanRimGlow`**; tekan `E` lagi untuk menurunkannya kembali.
6. **Papan Informasi (`InfoSign.cs`):** Tekan `E` pada papan tanda untuk membaca deskripsi kawasan (*auto-hide* otomatis saat pemain menjauh).
7. **Roda Lari Sandy (`WheelSpinner.cs`):** Tekan `E` untuk memutar atau menghentikan roda lari dengan simulasi percepatan & perlambatan inersia halus + partikel burst.
8. **Duduk di Bangku Piknik (`SeatInteractable.cs`) & Tidur di Kasur (`BedInteractable.cs`):** Tekan `E` untuk duduk menghadap meja piknik atau berbaring di kasur interior rumah pohon (dengan animasi transisi kamera, efek layar meredup `"Z z z . . ."`, dan pergantian otomatis siklus Siang ↔ Malam jika tidur ≥ 2,5 detik).
9. **Menangkap Ubur-ubur (`JellyfishCatch.cs`):** Di Jellyfish Fields, ubur-ubur akan menyala lebih terang, berkedip cepat, dan menjauh (serta "menyetrum" jika terlalu dekat). Tekan `E` untuk menangkapnya (memicu burst `VFX_KilauPink`, menambah counter di `FieldHud`, dan respawn otomatis).
10. **Interaksi Flora & Tiup Arus Rumput (`PokeReact.cs` & `GrassGust.cs`):** Tekan `E` pada bunga untuk memetiknya (tumbuh kembali otomatis), pada karang/anemon/bulu babi untuk reaksi memantul (*squash & stretch* + gelembung), serta pada hamparan rumput untuk meniup arus laut yang menaikkan parameter `_WindStrength`, `_GustStrength`, dan `_WindSpeed` pada shader **`GrassWind`** secara real-time.

---

## 6. Shader Graph, Custom Shaders & VFX

### 6.1 Custom Shader Graph (URP Shader Graph)
Proyek menyediakan **3 custom Shader Graph** (melebihi minimal 2) dengan parameter *exposed* untuk menghasilkan variasi material dan terhubung ke interaksi pengguna:

1. **`SG_EmissionPulse.shadergraph`** (`Assets/_BikiniBottom/Shaders/SG_EmissionPulse.shadergraph`)
   - **Fungsi:** Menghasilkan denyut cahaya emisif halus berbasis fungsi gelombang waktu (*Sine Time*) pada permukaan material URP Lit.
   - **Exposed Parameters:** `_BaseColor`, `_EmissionColor` (HDR), `_PulseSpeed`, `_PulseMin`, `_Smoothness`.
   - **Integrasi Interaksi:** Dikendalikan secara langsung oleh `FountainMachine.cs` via `MaterialPropertyBlock` — saat air mancur dinyalakan, warna emisi berubah menjadi biru cyan terang (`(0.3, 1.4, 2.2)`) dengan `_PulseSpeed = 4.0`, sedangkan saat dimatikan meredup dengan `_PulseSpeed = 0.6`.
2. **`SG_SeaweedWave.shadergraph`** (`Assets/_BikiniBottom/Shaders/SG_SeaweedWave.shadergraph`)
   - **Fungsi:** *Vertex displacement* gelombang sinusoidal untuk menyimulasikan goyangan alami rumput laut oleh arus bawah air.
   - **Exposed Parameters:** `_BaseColor`, `_WaveAmplitude`, `_WaveSpeed`, `_WaveFrequency`, `_Smoothness`.
3. **`smoke.shadergraph`** (`Assets/Texture/smoke.shadergraph`)
   - **Fungsi:** Shader asap bergaya kartun (*stylized smoke*) yang menggabungkan pola **Voronoi Noise** dinamis, efek **Fresnel**, dan **Alpha Clip Threshold** untuk efek awan spektral The Flying Dutchman.
   - **Exposed Parameters:** `_Color`, `_VoronoiScale`, `_VoronoiSpeed`, `_FresnelPower`, `_AlphaClip`.

### 6.2 Custom URP HLSL Shaders Pendukung
Selain Shader Graph, ditambahkan 4 shader HLSL URP khusus untuk kualitas visual dan performa:
- **`DutchmanRimGlow.shader`** (`Custom/DutchmanRimGlow`): Efek Fresnel Rim Glow HDR (`_BaseMap`, `_FaceBrightness`, `_GlowColor`, `_RimPower`) pada karakter The Flying Dutchman.
- **`GrassWind.shader`** (`BikiniBottom/GrassWind`): Animasi vertex rumput 3D GPU-instanced dengan hembusan angin, variasi warna per rumpun, translusensi, dan interaksi sibakan langkah pemain (`_GrassPusher`) + interaksi tiup arus (`GrassGust.cs`).
- **`DomeGlass.shader`** (`BikiniBottom/DomeGlass`): Kaca kubah mulus dengan normal bola analitik, Schlick Fresnel, kilau cahaya air bergerak, dan pantulan *Reflection Probe*.
- **`PortalScreen.shader`** (`BikiniBottom/PortalScreen`): Proyeksi *screen-space* `RenderTexture` dari kamera portal interior rumah pohon.

### 6.3 Sistem Partikel & VFX (Continuous/Ambient & Event/Burst)
- **Efek Ambient / Continuous:**
  - `VFX_GelembungAmbient` & `VFX_Gelembung`: Gelembung udara bawah laut yang naik terus-menerus di sekitar kubah dan Jellyfish Fields.
  - `VFX_SemprotanAirMancur`: Partikel semprotan air kontinu di dalam Treedome (aktif/nonaktif via `FountainMachine.cs`).
  - `VFX_StylizedSmoke.vfx` (**Unity Visual Effect Graph**): Kepulan asap spektral hijau kontinu saat The Flying Dutchman muncul di malam hari (`DutchmanSpawner.cs`).
- **Efek Event / Burst (Terhubung ke Interaksi Pengguna):**
  - `VFX_Burst_AirMancur`, `VFX_Burst_Sakelar`, `VFX_Burst_RodaLari`, `VFX_Burst_PintuPohon`, `VFX_Burst_AirlockPintuLuar`, `VFX_Burst_AirlockPintuDalam`, `VFX_Burst_Masuk`, `VFX_Burst_Keluar`.
  - `VFX_KilauPink` (burst kilauan saat menangkap ubur-ubur) dan `VFX_Interaksi (Jellyfish Fields)` (burst gelembung saat memetik bunga, menyentuh karang/anemon, atau meniup arus rumput).

---

## 7. Post-Processing & Komposisi Kamera

Tampilan akhir diatur melalui **Global Volume** (`Assets/_BikiniBottom/Generated_Final/PP_Final_Global.asset`), **URP Renderer Feature** (`Assets/Settings/PC_Renderer.asset`), dan **Depth of Field Volume** (`Assets/_BikiniBottom/Generated_Final/PP_Final_DoF.asset`):

| Efek Post-Processing | Konfigurasi Utama | Tujuan Visual & Keterbacaan |
|---|---|---|
| **Tonemapping** | Active (`Mode: Neutral/ACES HDR`, `minNits: 0.005`, `maxNits: 647`) | Memetakan rentang HDR (emisi lampu, ubur-ubur, dan Dutchman) agar highlight tetap halus tanpa *overexposure*. |
| **Color Adjustments** | `Post Exposure: 0.15`, `Contrast: 10`, `Saturation: 12` | Meningkatkan kontras dan kejernihan warna dunia kartun bawah laut tanpa menghilangkan detail bayangan. |
| **Bloom** | `Threshold: 1.0`, `Intensity: 0.5`, `Scatter: 0.5`, `High Quality Filtering: ON` | Memberi pendar lembut hanya pada elemen emisif di atas threshold 1.0 (bola lampu, air mancur, ubur-ubur, Flying Dutchman). |
| **Vignette** | `Intensity: 0.2` | Membingkai tepian layar secara halus untuk mengarahkan fokus ke komposisi utama. |
| **Ambient Occlusion (SSAO)** | Renderer Feature aktif (`Intensity: 0.4`, `DirectLightingStrength: 0.25`, `Radius: 0.3`) | Mempertegas bayangan kontak antar permukaan (dasar bangunan, meja, interior rumah pohon, celah karang). |
| **Depth of Field (DoF)** | Gaussian (`Start: 56`, `End: 224`, `MaxRadius: 1.2`, `HighQualitySampling: ON`), toggle via tombol **`F`** | Menambah kesan kedalaman sinematik saat menampilkan sudut kamera *shot* tanpa mengganggu navigasi utama. |

**Sudut Kamera Sinematik (`ViewControls.cs`):**
Tersedia 5 kamera preset selain kamera player (`1`): **`2`** (`Shot_Luar`), **`3`** (`Shot_DalamKubah`), **`4`** (`Shot_PintuPohon`), **`5`** (`Shot_Interior`), dan **`6`** (`Shot_JellyfishFields`), serta tombol **`P`** untuk membandingkan scene dengan dan tanpa Post-Processing dari posisi kamera yang identik.

---

## 8. Optimasi & Evaluasi Performa

### 8.1 Target Perangkat & Target Frame Rate
- **Target Perangkat:** PC / Laptop Desktop Windows (10/11) dengan GPU terintegrasi modern / GPU diskrit kelas menengah pada resolusi `1920×1080` atau `1280×720`.
- **Target Performa:** **60 FPS** (*frame time* rata-rata `≤ 16,67 ms`).
- **Alat Pengukuran:** Unity **Stats**, **Unity Profiler**, serta komponen **`PerformanceHUD.cs`** (berbasis `Unity.Profiling.ProfilerRecorder` yang merekam *FPS*, *frame time (ms)*, *worst frame time*, *Batches*, *SetPass Calls*, *Triangles*, dan *Shadow Casters* secara real-time maupun dalam mode benchmark 10 detik melalui tombol **`B`** yang menyimpan hasil otomatis ke `benchmark_treedome.csv`).

### 8.2 Tindakan Optimasi yang Diterapkan (6 Teknik)
Proyek menerapkan **4 optimasi dinamis** yang dapat langsung dibandingkan *Sebelum vs Sesudah* pada kamera yang identik lewat tombol **`O`** (`OptimizationToggle.cs`), ditambah **2 optimasi arsitektur aset**:

1. **Level of Detail (LOD) Pohon & Objek Kompleks:**
   - *Sebelum (`O = OFF`):* `QualitySettings.lodBias = 100` (memaksa seluruh mesh tetap di LOD0 berpoligon penuh).
   - *Sesudah (`O = ON`):* `QualitySettings.lodBias = 1.0` sehingga objek jauh otomatis beralih ke mesh LOD lebih ringan (didukung *LOD Cross-Fade Dithering* pada `PC_RPAsset.asset`).
2. **Interior Room Culling (`OptimizationToggle.cs` + `PortalView.cs`):**
   - *Sebelum:* Seluruh objek dan lampu interior rumah pohon tetap aktif dan dirender meski pemain berada di luar kubah.
   - *Sesudah:* Hierarki `interiorRoot` dinonaktifkan saat tidak terlihat dan hanya aktif ketika pemain berada di dalam rumah pohon, membuka pintu portal, atau memilih `Shot_Interior`.
3. **Penyesuaian Shadow Distance, Cascade & Shadow Casters:**
   - *Sebelum:* `shadowDistance = 800`, `shadowCascadeCount = 4`, dan lampu-lampu kecil (`minorShadowLights`) memancarkan *Soft Shadows*.
   - *Sesudah:* `shadowDistance = 320`, `shadowCascadeCount = 2`, serta *shadow casting* pada lampu lokal minor dimatikan (`LightShadows.None`), memangkas beban pass *Shadow Caster* secara drastis.
4. **SRP Batcher (`GraphicsSettings.useScriptableRenderPipelineBatching`):**
   - *Sebelum:* Dinonaktifkan (`false`), sehingga perubahan state material memicu banyak *SetPass Calls*.
   - *Sesudah:* Diaktifkan (`true`), menggabungkan pemrosesan draw call berbasis shader URP kompatibel untuk menurunkan overhead CPU render thread.
5. **GPU Instancing + Grid Frustum Culling untuk Rumput 3D (`GrassField.cs`):**
   - Ribuan rumpun rumput 3D dirender menggunakan `Graphics.RenderMeshInstanced` (maks. 1023 instance per batch per sel grid) dengan `shadowCastingMode = ShadowCastingMode.Off` dan *world bounds culling* per sel, menghilangkan overhead ribuan GameObject.
6. **Penggunaan Ulang Material, `MaterialPropertyBlock`, Texture Compression & Mipmaps:**
   - Variasi warna/emisi pada lampu, air mancur, dan ubur-ubur menggunakan `MaterialPropertyBlock` agar tidak membuat kloning material runtime; seluruh tekstur menggunakan kompresi GPU & mipmaps untuk menekan bandwidth memori tekstur.

### 8.3 Perbandingan Performa Sebelum vs Sesudah Optimasi
Pengujian dilakukan pada perangkat, resolusi, posisi kamera (`Shot_Luar` / `Shot_DalamKubah`), dan kondisi pencahayaan yang sama menggunakan tombol **`O`** (toggle optimasi) dan **`B`** (benchmark 10 detik):

| Metrik Pengukuran | Sebelum Optimasi (`O = OFF`) | Sesudah Optimasi (`O = ON`) | Dampak Perubahan & Analisis |
|---|---|---|---|
| **Perangkat & Resolusi Uji** | *(Isi spek laptop/PC & resolusi, mis. 1920×1080)* | *(Sama dengan kondisi Sebelum)* | Kondisi perangkat, kamera, & suasana dibuat identik |
| **Rata-rata FPS** | *(Isi dari `benchmark_treedome.csv` / Stats)* | *(Isi dari `benchmark_treedome.csv` / Stats)* | Peningkatan stabilitas menuju/melampaui target 60 FPS |
| **Rata-rata Frame Time (ms)** | *(Isi hasil ms)* | *(Isi hasil ms)* | Penurunan beban CPU (SetPass) & GPU (Shadow/Overdraw) |
| **Worst Frame Time (ms)** | *(Isi hasil worst ms)* | *(Isi hasil worst ms)* | Mengurangi *frame spike* saat kamera menoleh |
| **Batches** | *(Isi dari PerformanceHUD / Stats)* | *(Isi dari PerformanceHUD / Stats)* | Berkurang berkat Interior Culling & Shadow pass lebih sedikit |
| **SetPass Calls** | *(Isi dari PerformanceHUD / Stats)* | *(Isi dari PerformanceHUD / Stats)* | Turun signifikan berkat **SRP Batcher** |
| **Triangles (k)** | *(Isi dari PerformanceHUD / Stats)* | *(Isi dari PerformanceHUD / Stats)* | Turun berkat **LOD** aktif & **Interior Culling** |
| **Shadow Casters** | *(Isi dari PerformanceHUD / Stats)* | *(Isi dari PerformanceHUD / Stats)* | Turun drastis berkat pembatasan *shadow distance*, *2 cascades*, & mematikan bayangan lampu minor |
| **Dampak Kualitas Visual** | Detail bayangan sangat jauh & poligon penuh di segala jarak | **Minimal / hampir tidak terasa** pada jarak pandang eksplorasi | Bayangan jarak dekat tetap tajam (2 cascades pada 320 unit), transisi LOD halus dengan *cross-fade*, dan interior muncul instan lewat portal saat pintu dibuka. |

> **Cara Reproduksi Benchmark di Aplikasi:** Jalankan aplikasi → pilih kamera tetap (misal tekan `2` untuk `Shot_Luar`) → tekan `O` hingga `Optimasi: OFF` lalu tekan `B` (tunggu 10 detik) → tekan `O` hingga `Optimasi: ON` lalu tekan `B` lagi (tunggu 10 detik). Data otomatis tersimpan di `%USERPROFILE%\AppData\LocalLow\DefaultCompany\My project\benchmark_treedome.csv`.

---

## 9. Versi Unity & Cara Menjalankan Proyek

### 9.1 Spesifikasi Lingkungan Pengembangan
- **Unity Editor:** `6000.6.11f1` (Unity 6)
- **Render Pipeline:** `com.unity.render-pipelines.universal` `17.6.0`
- **Package Penting Lainnya:**
  - `com.unity.visualeffectgraph` (`17.6.0`)
  - `com.unity.inputsystem` (`1.20.1`)
  - `com.unity.splines` (`2.9.2`)
  - `com.unity.ugui` (`2.6.0`)

### 9.2 Cara Menjalankan dari Build Aplikasi (Tanpa Unity)
1. Unduh folder build lengkap: [EAS/FP-windows_apk/](https://github.com/Maleka0809/web_praktikum_grafkom/tree/main/EAS/FP-windows_apk) (termasuk `FP_grafkom_kel12_Data/`, `MonoBleedingEdge/`, dan `UnityPlayer.dll`).
2. Jalankan `FP_grafkom_kel12.exe` di dalam folder tersebut pada Windows.
3. Gunakan kontrol pada **Bagian 5.1** (panel panduan tampil otomatis di sudut kiri atas, tekan `H` untuk menyembunyikan).

### 9.3 Cara Membuka & Menjalankan di Unity Editor
1. Clone repositori Unity project:
   ```bash
   git clone https://github.com/Maleka0809/final_praktikum_GrafikaKomputer.git
   ```
   *(Catatan Windows: jika muncul peringatan `Filename too long` saat clone, jalankan `git config --global core.longpaths true` terlebih dahulu.)*
2. Buka **Unity Hub** → klik **Add** → pilih folder hasil clone (`final_praktikum_GrafikaKomputer`).
3. Pastikan proyek dibuka menggunakan **Unity `6000.6.11f1`** (folder `Library/` akan digenerate otomatis saat pertama kali dibuka).
4. Buka scene utama: `Assets/Scenes/SampleScene.unity`.
5. Klik tombol **Play** untuk memulai eksplorasi interaktif.

---

## 10. Sumber & Lisensi Aset Eksternal

Sesuai ketentuan atribusi aset eksternal, berikut adalah daftar sumber dan lisensi aset pihak ketiga yang digunakan dalam proyek ini:

| Nama Aset | Sumber / Pembuat | Lisensi | Penggunaan di Scene |
|---|---|---|---|
| **Sandys Treedome From BFBBR** | SMF Features Developed From Cheryl Hill ([Sketchfab](https://sketchfab.com/3d-models/sandys-treedome-from-bfbbr-7f12999f2da64fcbbe49c133a9507099)) | **CC-BY-4.0** ([License](http://creativecommons.org/licenses/by/4.0/)) | Struktur kubah eksterior & dasar pohon Sandy's Treedome (`Assets/_BikiniBottom/Models/Treedome/`) |
| **TSCP - Jellyfish Fields Sign** | SMF Features Developed From Cheryl Hill ([Sketchfab](https://sketchfab.com/3d-models/tscp-jellyfish-fields-sign-b7360755691a4962814e0ac2fb6c7684)) | **CC-BY-4.0** ([License](http://creativecommons.org/licenses/by/4.0/)) | Papan tanda interaktif area Jellyfish Fields (`JF_Sign.fbx`) |
| **Jellyfish - Spongebob bfbbr** | romyblox ([Sketchfab](https://sketchfab.com/3d-models/jellyfish-spongebob-bfbbr-08812895b2314344bf4535e284ee7ac2)) | **CC-BY-4.0** ([License](http://creativecommons.org/licenses/by/4.0/)) | Model ubur-ubur interaktif di Jellyfish Fields (`JF_Jellyfish.fbx`) |
| **BFBBR - SpongeBob Pineapple House** | Komunitas Sketchfab (`bfbbr-spongebob-pineapple-house`) | CC-BY / Non-Commercial Fan Asset | Rumah Nanas SpongeBob di kawasan permukiman |
| **SpongeBob HeroPants - Patrick's House** | Komunitas Sketchfab (`sponge-bob-hero-pants-patricks-house`) | CC-BY / Non-Commercial Fan Asset | Rumah Batu Patrick (`MSH_PatrickHouse.obj`) |
| **SpongeBob HeroPants - Squidward's House** | Komunitas Sketchfab (`sponge-bob-hero-pants-squidwards-house`) | CC-BY / Non-Commercial Fan Asset | Rumah Moai Squidward (`MSH_SquidwardHouse.obj`) |
| **BFBBR - Krusty Krab Sign** | Komunitas Sketchfab (`bfbbr-krusty-krab-sign`) | CC-BY / Non-Commercial Fan Asset | Papan tanda kerang restoran Krusty Krab |
| **TSCP - Chum Bucket** | Komunitas Sketchfab (`tscp-chum-bucket`) | CC-BY / Non-Commercial Fan Asset | Bangunan restoran Chum Bucket |
| **BFBB - The Flying Dutchman Animation** | Komunitas Sketchfab (`bfbb-the-flying-dutchman-animation`) | CC-BY / Non-Commercial Fan Asset | Karakter & animasi The Flying Dutchman (`Dutchman_Animation`) |
| **Sandy Gravel 02 (4K PBR Texture)** | Poly Haven (`sandy_gravel_02_diff_4k`, `disp_4k`) | **CC0 1.0 Public Domain** | Tekstur PBR permukaan pasir & kerikil dasar laut |

> *Referensi gaya visual Jellyfish Fields:* "Jellyfish Fields - Houdini" oleh Ethan Clark ([ArtStation](https://ethanclarkart.artstation.com/projects/2qKEqe)). Seluruh aset model properti lainnya (karang, anemon, bulu babi, bukit bertingkat, Krusty Krab, interior rumah pohon, rumput 3D, serta shader & skrip) dibuat sendiri oleh kelompok untuk keperluan akademik mata kuliah Grafika Komputer.

---

## 11. Screenshot Pendukung & Dokumentasi

Dokumentasi visual dan demo interaktif lengkap tersedia pada tautan **Video Demo (3–5 menit)**:
- **Google Drive Video Demo:** [https://drive.google.com/drive/folders/1CgrxNa2l6Db2h3wSSWGQ2rrbEsrhPewC?usp=sharing](https://drive.google.com/drive/folders/1CgrxNa2l6Db2h3wSSWGQ2rrbEsrhPewC?usp=sharing)

*(Tambahkan file gambar tangkapan layar ke folder `EAS/assets/img/` agar tampil otomatis baik di README maupun halaman web [EAS/index.html](https://maleka0809.github.io/web_praktikum_grafkom/EAS/))*:

| Kategori Dokumentasi | File Screenshot (`EAS/assets/img/`) & Keterangan |
|---|---|
| **1. Shot Utama & Suasana Siang** | `assets/img/hero_scene.jpg`, `assets/img/lighting_siang.jpg`, `assets/img/scene_kota.jpg` — Komposisi kawasan utama, kota Bikini Bottom, dan kubah Sandy pada pencahayaan siang natural. |
| **2. Suasana Malam & The Flying Dutchman** | `assets/img/lighting_malam.jpg`, `assets/img/vfx_dutchman.jpg` — Pencahayaan malam dramatis, lampu taman/aksen menyala, serta kemunculan Flying Dutchman + `VFX_StylizedSmoke`. |
| **3. Interior Rumah Pohon & Portal** | `assets/img/scene_dalam_kubah.jpg`, `assets/img/scene_interior.jpg`, `assets/img/interaksi_pintu.jpg` — Tampilan portal pintu real-time dan interaksi interior rumah pohon Sandy. |
| **4. Zona Jellyfish Fields & Interaksi** | `assets/img/scene_jellyfish_fields.jpg`, `assets/img/interaksi_hud.jpg`, `assets/img/vfx_airmancur.jpg` — Eksplorasi bukit karang, ubur-ubur menyala, rumput GPU-instanced, air mancur, dan HUD interaksi. |
| **5. Shader Graph (`SG_EmissionPulse`, `SG_SeaweedWave`, `smoke`)** | `assets/img/shadergraph_emissionpulse.jpg`, `assets/img/shadergraph_seaweedwave.jpg`, `assets/img/shadergraph_smoke.jpg` — Tampilan node Shader Graph dan parameter *exposed* di Unity Editor. |
| **6. Bukti Profiling & Perbandingan Optimasi (`O` OFF vs ON)** | `assets/img/profiling_sebelum.jpg`, `assets/img/profiling_sesudah.jpg`, `assets/img/profiler_window.jpg` — Bukti jendela Unity Stats / Profiler & `PerformanceHUD` sebelum dan sesudah optimasi. |
