# BioWali — Portal Biodata Murid, Absensi Harian, Jurnal Mengajar & Kejadian/Bimbingan

Aplikasi web **Dual-Host Multi-Page** (`v2.9.9`) untuk manajemen keseharian sekolah/SMK berbasis **Google Spreadsheet (14 Sheet)**, **Google Drive**, dan **Google Apps Script Web App**, dengan desain **Minimalist Flat Design + Morph Animation**, kontras tinggi **ramah buta warna**, ekspor **PDF vektor** & **Excel (`.xlsx`)**, serta **Mobile Bottom Navigation Bar** sesuai role akses (`Admin`, `Wali Kelas`, `Guru BK`, `Instruktur PKL`).

---

## Struktur File (21 Halaman HTML Modular + Backend & Aset)

### Halaman Publik
- `index.html` — Beranda Portal Edukasi Publik (informasi layanan, statistik portal langsung, panduan interaktif, tombol menuju Form Murid & `LogIn`)
- `form-murid.html` — Form Biodata Murid Publik 4 Bagian (Kelas & Nama belum `FINAL`/masih `Draf`, Toggle Switch Mengisi vs Preview Dokumen Biodata A4 berkop resmi, Pas Foto ke Drive + opsi hapus, ComboBox Penghasilan, Dropdown Jurusan, Bansos YA/TIDAK, TTD Digital Murid kanvas/upload, Simpan Draf 6 digit, Kirim & auto-download `.PDF`)
- `login.html` — Halaman Login Staf (`Admin`, `Wali Kelas`, `Guru BK`, `Instruktur PKL`)

### Halaman Dashboard Admin & Staf
- `dashboard.html` — Ringkasan KPI, grafik/progres **Kelengkapan Biodata Per Kelas** & **Kelengkapan Biodata Guru Wali**, *Early Warning* Alpa, dan log kejadian terbaru
- `data-murid.html` — Grup **Database**: CRUD Data Murid (`NISN` 10 digit auto-pad, `NIS`, `Nama`, `JenisKelamin`, `Kelas`, `StatusAktif`), tombol popup **Kelola Status Aktif/Nonaktif** per Kelas & Nama, akses cepat filter/toggle Status tabel, Template/Import/Export Excel
- `data-guru.html` — Grup **Database**: CRUD Data Guru (`NamaGuru`, `NIP`, `WaliKelas` ComboBox, `GuruWali` tersinkron dari Manajemen Pengguna, `Jabatan`, `NoWA`), auto-filter role, Template/Import/Export Excel
- `data-guru-wali.html` — Grup **Database**: Data Guru Wali (daftar murid binaan per Guru Wali berfoto klik-popup lengkap dengan aksi **Pelihat** informasi murid, `Jenis Kelamin`, `No. WA Murid`, `Nama Ortu`, & `Kontak Ortu`; Filter Kelas & Kelas modal dapat diketik ComboBox; bisa memilih dari Data Murid maupun `+ Input Murid Baru`; terkoneksi penuh **3 menu** `Data Murid` ↔ `Data Guru Wali` ↔ `Form Murid`, sinkronisasi Wali Kelas, & Template/Import/Export Excel)
- `data-jurusan.html` — Grup **Database**: CRUD Data Jurusan / Kompetensi Keahlian, Template/Import/Export Excel
- `data-mapel.html` — Grup **Database**: Data Mata Pelajaran (semua role bisa `+ Tambah Mapel`, kolom Aksi tetap Pelihat/Read-only untuk non-Admin; Edit/Hapus/Impor/Ekspor khusus Admin)
- `absensi-harian.html` — Grup **Input Wali**: Absensi Harian (default Hadir + tombol pil cepat `H/S/I/A`, kunci Wali Kelas & kelas sesuai role, ComboBox Konteks Kegiatan, bukti foto toggle Tautan URL Drive / Upload >1 + hapus langsung di Drive)
- `jurnal-mengajar.html` — Grup **Input Wali**: Jurnal Mengajar Guru (sinkron Tahun Ajaran & Semester sistem, Jam Ke ketik bebas, Pertemuan Ke otomatis, sinkronisasi Murid Tidak Hadir dari Absensi, bukti kegiatan Drive & TTD Elektronik kanvas/profil/upload)
- `kejadian-bimbingan.html` — Grup **Input Wali**: Pencatatan Kejadian/Bimbingan (1 atau multi murid, ComboBox Lokasi/Kategori, Penanganan `Belum`/`Berlanjut`/`Sudah`, bukti foto toggle URL Drive / Upload >1 + hapus langsung di Drive)
- `kegiatan-guru-wali.html` — Grup **Input Wali**: Form Input Kegiatan Pendampingan Guru Wali (multi-pilih murid binaan, Kategori, Topik/Masalah, Tindak Lanjut, Keterangan ComboBox, Bukti Foto Drive, & TTD Elektronik)
- `rekap-biodata.html` — Grup **Hasil Data**: Rekap Biodata Murid (`FINAL`, `DRAF`, `BELUM MENGISI`), filter & kolom **Status Guru Wali** (sesuai `Data_Guru_Wali` dan izin `GuruWali` di Manajemen Pengguna), Detail Modal, Edit, Buka Edit (`reopenBiodata`), Hapus + Preview PDF tab baru & Excel
- `rekap-absensi.html` — Grup **Hasil Data**: Rekap Per Murid (`H/S/I/A/%`), Laporan Per Hari (PDF khusus harian berkop + bukti foto & TTD Kepsek/Guru + NIP, Edit sesi & Hapus sesi+bukti Drive), dan Riwayat Sesi + Excel
- `rekap-jurnal.html` — Grup **Hasil Data**: Rekap Jurnal Mengajar, Kartu Efektivitas KBM, Detail & pratinjau TTD, tautan bukti `Bukti <Tanggal>`, Ekspor PDF berkop + kolom **TTD Guru** + tautan klik utuh + blok TTD Kepsek & Guru berserta NIP, serta Excel
- `rekap-kejadian.html` — Grup **Hasil Data**: Rekap Kejadian / Bimbingan, ubah status cepat, Edit, Hapus, Preview PDF berlampiran foto bukti & TTD Kepsek/Guru + NIP, serta Excel
- `rekap-guru-wali.html` — Grup **Hasil Data**: Rekap Kegiatan Guru Wali (filter lengkap, KPI, Detail Modal & foto bukti, Edit & Hapus + Drive cleanup, Excel, serta Preview PDF berkop, tanggal `dd mmmm yyyy`, bukti link aktif, & TTD Kepsek/Guru Wali berserta NIP)
- `pengaturan-sistem.html` — Grup **Pengaturan** *(Khusus Admin)*: Identitas sekolah (`SMK Negeri FYJ Channel`), Nama & NIP Kepala Sekolah, Semester/Tahun Ajaran aktif, Preview & Toggle Tautan/Upload Logo, Kop Surat & TTD Kepsek, Folder Drive, sinkronisasi 14 sheet & bersihkan cache, pengaturan URL `/exec`, serta menu **Hapus Data Database (Kecuali Data Admin)** berpopup peringatan konfirmasi
- `profil.html` — Grup **Pengaturan**: Profil akun sesuai role (dapat mengubah & menyimpan Wali Kelas dan status Guru Wali ke database), ubah password dengan ikon mata tampil/sembunyikan, dan TTD Digital Guru
- `manajemen-pengguna.html` — Grup **Pengaturan** *(Khusus Admin)*: CRUD akun pengguna, pengaturan status **Guru Wali (`YA`/`TIDAK`)**, kolom tabel Password dengan tombol mata lihat password, & ComboBox Data Guru otomatis mengisi NIP, Kelas Binaan, & status Guru Wali

### Aset, Backend & Utilitas Deploy
- `assets/config.js`, `assets/app-core.js`, `assets/app-theme.css`, `assets/pdf-engine.js`
- `backend/Code.gs`, `backend/appsscript.json`, `backend/.clasp.json`
- `push-otomatis.cmd` — Script Windows CMD interaktif untuk memperbarui tautan Apps Script / GitHub dan langsung push kode + deploy otomatis
- `Catatan.md`, `Teknik Pembuatan.md` — Dokumentasi arsitektur, struktur sheet, dan pedoman update

---

## Panduan Push Otomatis ke Apps Script & GitHub (`push-otomatis.cmd`)
1. Pastikan `git`, Node.js, dan login `clasp` (`npx @google/clasp login`) sudah aktif di Windows.
2. Klik ganda file **`push-otomatis.cmd`** di folder utama proyek.
3. Masukkan URL proyek / Script ID Apps Script, URL Web App `/exec` (atau Deployment ID) bila berubah, serta URL repositori GitHub Anda (cukup tekan `Enter` bila ingin memakai konfigurasi aktif saat ini).
4. Script otomatis melakukan `clasp push --force`, `clasp deploy`, `git add -A`, `git commit`, dan `git push`.

## Langkah Otorisasi Pertama Kali di Google Apps Script
1. Buka proyek Apps Script: `https://script.google.com/u/0/home/projects/1vaN0bTBHHMLIM-8TBAz-YZCQ_9cpfvLyllxeDBY3jrwjAB3twSsJ_ElO/edit`
2. Pilih fungsi **`setupSheets`** di toolbar atas lalu klik **Run** satu kali, dan berikan izin akses (*Allow*) ke Google Sheets & Google Drive.
3. Pastikan Web App di-deploy dengan **Execute as: Me** dan **Who has access: Anyone**.
4. Login awal di web memakai akun Admin default (`admin` / `Admin@2026`), lalu segera ubah password di menu **Profil Saya**.

---

## Panduan Lengkap Jika Ingin Mengganti Database, Apps Script, Drive & GitHub Baru

Bagian ini menjelaskan langkah sederhana apabila di kemudian hari Anda ingin menyalin atau memindahkan aplikasi ini ke **Google Spreadsheet baru**, **Folder Drive baru**, **Apps Script baru**, maupun **repositori GitHub baru**.

### 1. Siapkan ID / Link Proyek Baru
Salin masing-masing kode ID dari URL Google Anda:
- **ID Spreadsheet**: Bagian tengah dari `https://docs.google.com/spreadsheets/d/`**`[ID_SPREADSHEET]`**`/edit`
- **ID Folder Drive Upload**: Bagian akhir dari `https://drive.google.com/drive/folders/`**`[ID_FOLDER_DRIVE]`**
- **ID Proyek Apps Script**: Bagian tengah dari `https://script.google.com/u/0/home/projects/`**`[ID_SCRIPT]`**`/edit`
- **URL Deploy `/exec`**: Link Web App yang berakhiran `/exec` (`https://script.google.com/macros/s/`**`[ID_DEPLOY]`**`/exec`)
- **URL GitHub Baru**: Alamat `.git` repo baru Anda (misalnya `https://github.com/username/nama-repo.git`)

### 2. File Kode yang Perlu Diubah (Hanya 3 File Konfigurasi — File `.html` Tidak Perlu Diubah!)

> **Penting:** **Tidak ada satupun file `.html`** (`index.html`, `form-murid.html`, `dashboard.html`, dst.) yang perlu diubah saat mengganti database. Seluruh 21 halaman `.html` otomatis membaca konfigurasi dari `assets/config.js`.

Cukup ubah 3 file berikut:

1. **`backend/Code.gs`** *(Pengaturan Database di Server Apps Script)*
   Buka bagian paling atas `var CONFIG = { ... }` lalu ganti:
   - `SPREADSHEET_ID`: isi dengan **`ID Spreadsheet baru`** Anda.
   - `UPLOAD_FOLDER_ID`: isi dengan **`ID Folder Drive baru`** untuk menyimpan foto upload.
   - *(Opsional)* `DEFAULT_LOGO_ID`, `DEFAULT_KOP_ID`, `DEFAULT_TTD_KEPSEK_ID`: ganti jika ingin memakai gambar Logo, Kop Surat, atau TTD Kepala Sekolah yang berbeda (jika tetap, biarkan seperti semula).

2. **`assets/config.js`** *(Penghubung Halaman Web ke Server Apps Script)*
   Buka bagian atas `window.APP_CONFIG = { ... }` lalu ganti:
   - `DEFAULT_WEB_APP_URL`: isi lengkap dengan **URL `/exec` baru** dari hasil deploy Apps Script Anda.
   - `SPREADSHEET_ID`: isi dengan **`ID Spreadsheet baru`** (harus sama persis dengan yang di `Code.gs`; sistem memakai ID ini untuk memisahkan sesi login dan cache browser agar tidak bentrok dengan proyek lama).
   - `UPLOAD_FOLDER_ID`: isi dengan **`ID Folder Drive baru`** (harus sama persis dengan `Code.gs`).
   - *(Opsional)* `DEFAULT_LOGO_ID`, `DEFAULT_KOP_ID`, `DEFAULT_TTD_KEPSEK_ID` bila aset default ikut diganti.

3. **`backend/.clasp.json`** *(Khusus bila memakai CLI `clasp` atau `push-otomatis.cmd`)*
   - Ganti nilai `"scriptId"` dengan **`ID Proyek Apps Script baru`** (atau cukup tempel URL proyek Apps Script saat menjalankan `push-otomatis.cmd`, file ini otomatis terisi).

*(Catatan: File dokumentasi `Catatan.md` & `README.md` dapat ikut disesuaikan sebagai catatan proyek, namun kode aplikasi tidak bergantung pada dua file `.md` ini.)*

### 3. Urutan Langkah Aktivasi Setelah Mengubah File
1. **Pastikan Izin Aset Drive**: Pastikan akun Google pemilik Apps Script baru memiliki akses ke file Spreadsheet baru, Folder Upload Drive baru, serta file gambar Logo/Kop/TTD Default (minimal akses *Viewer* untuk gambar default dan *Editor* untuk Folder Upload & Spreadsheet).
2. **Masukkan Kode ke Apps Script**:
   - **Cara Otomatis**: Jalankan **`push-otomatis.cmd`**, masukkan URL Apps Script & GitHub baru bila diminta.
   - **Cara Manual**: Salin seluruh isi `backend/Code.gs` ke file `Code.gs` di editor Apps Script baru Anda (dan aktifkan tampilan file manifes `appsscript.json` di *Project Settings* lalu samakan isinya dengan `backend/appsscript.json`).
3. **Buat 14 Sheet Otomatis di Spreadsheet Baru**:
   - Di editor Apps Script, pilih fungsi **`setupSheets`** di bagian atas lalu klik **Run** satu kali.
   - Klik **Review Permissions → Allow** jika muncul jendela otorisasi Google. Langkah ini otomatis membuat 14 tab sheet beserta header lengkap dan akun awal `admin` (`Admin@2026`).
4. **Deploy Apps Script sebagai Web App**:
   - Klik **Deploy → New deployment** (atau **Manage deployments** → ikon pensil → **New version**).
   - Pilih tipe **Web app**, atur **Execute as: Me**, dan **Who has access: Anyone** *(penting agar halaman publik & GitHub Pages bisa terhubung)*.
   - Salin URL `/exec` yang muncul dan pastikan sudah terpasang pada `DEFAULT_WEB_APP_URL` di `assets/config.js`.
5. **Upload ke GitHub & Aktifkan GitHub Pages**:
   - Push seluruh file proyek ke repositori GitHub baru Anda (bisa lewat `push-otomatis.cmd` atau `git remote set-url origin <URL_REPO_BARU>` lalu `git push -u origin main`).
   - Di GitHub buka **Settings → Pages**, pada bagian **Source** pilih **Deploy from a branch**, pilih branch **`main`** folder **`/ (root)`**, lalu klik **Save**.
6. **Uji Login & Cek Pengaturan**:
   - Buka website GitHub Pages baru Anda, klik **LogIn**, masuk dengan `admin` / `Admin@2026`.
   - Buka menu **Pengaturan Sistem** untuk mengecek identitas sekolah, logo, kop surat, TTD Kepsek, dan folder Drive sudah tampil normal, lalu segera ganti password admin di menu **Profil Saya**.
