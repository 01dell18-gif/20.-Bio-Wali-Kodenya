# BioWali — Portal Biodata Murid, Absensi Harian, Jurnal Mengajar & Kejadian/Bimbingan

Aplikasi web **Dual-Host Multi-Page** (`v2.8.8`) untuk manajemen keseharian sekolah/SMK berbasis **Google Spreadsheet (12 Sheet)**, **Google Drive**, dan **Google Apps Script Web App**, dengan desain **Minimalist Flat Design + Morph Animation**, kontras tinggi **ramah buta warna**, ekspor **PDF vektor** & **Excel (`.xlsx`)**, serta **Mobile Bottom Navigation Bar** sesuai role akses (`Admin`, `Wali Kelas`, `Guru BK`, `Instruktur PKL`).

---

## Struktur File (18 Halaman HTML Modular + Backend & Aset)

### Halaman Publik
- `index.html` — Beranda Portal Edukasi Publik (informasi layanan, statistik portal langsung, panduan interaktif, tombol menuju Form Murid & `LogIn`)
- `form-murid.html` — Form Biodata Murid Publik 4 Bagian (Kelas & Nama belum `FINAL`/masih `Draf`, Toggle Switch Mengisi vs Preview Dokumen Biodata A4 berkop resmi, Pas Foto ke Drive + opsi hapus, ComboBox Penghasilan, Dropdown Jurusan, Bansos YA/TIDAK, TTD Digital Murid kanvas/upload, Simpan Draf 6 digit, Kirim & auto-download `.PDF`)
- `login.html` — Halaman Login Staf (`Admin`, `Wali Kelas`, `Guru BK`, `Instruktur PKL`)

### Halaman Dashboard Admin & Staf
- `dashboard.html` — Ringkasan KPI, grafik/progres biodata per kelas, *Early Warning* Alpa, dan log kejadian terbaru
- `data-murid.html` — Grup **Database**: CRUD Data Murid (`NISN` 10 digit auto-pad, `NIS`, `Nama`, `JenisKelamin`, `Kelas`), Template/Import/Export Excel
- `data-guru.html` — Grup **Database**: CRUD Data Guru (`NamaGuru`, `NIP`, `WaliKelas` ComboBox, `Jabatan`, `NoWA`), auto-filter role, Template/Import/Export Excel
- `data-jurusan.html` — Grup **Database**: CRUD Data Jurusan / Kompetensi Keahlian, Template/Import/Export Excel
- `data-mapel.html` — Grup **Database**: Data Mata Pelajaran (semua role bisa `+ Tambah Mapel`, kolom Aksi tetap Pelihat/Read-only untuk non-Admin; Edit/Hapus/Impor/Ekspor khusus Admin)
- `absensi-harian.html` — Grup **Input Wali**: Absensi Harian (default Hadir + pil cepat `H/S/I/A`, kunci Wali Kelas & kelas sesuai role, ComboBox Konteks Kegiatan, bukti foto toggle Tautan URL Drive / Upload >1 + hapus langsung di Drive)
- `jurnal-mengajar.html` — Grup **Input Wali**: Jurnal Mengajar Guru (sinkron Tahun Ajaran & Semester sistem, Jam Ke ketik bebas, Pertemuan Ke otomatis, sinkronisasi Murid Tidak Hadir dari Absensi, bukti kegiatan Drive & TTD Elektronik kanvas/profil/upload)
- `kejadian-bimbingan.html` — Grup **Input Wali**: Pencatatan Kejadian/Bimbingan (1 atau multi murid, ComboBox Lokasi/Kategori, Penanganan `Belum`/`Berlanjut`/`Sudah`, bukti foto toggle URL Drive / Upload >1 + hapus langsung di Drive)
- `rekap-biodata.html` — Grup **Hasil Data**: Rekap Biodata Murid (`FINAL`, `DRAF`, `BELUM MENGISI`), Detail Modal, Edit, Buka Edit (`reopenBiodata`), Hapus + Preview PDF tab baru & Excel
- `rekap-absensi.html` — Grup **Hasil Data**: Rekap Per Murid (`H/S/I/A/%`), Laporan Per Hari (PDF khusus harian berkop + bukti foto & TTD Kepsek/Guru + NIP, Edit sesi & Hapus sesi+bukti Drive), dan Riwayat Sesi + Excel
- `rekap-jurnal.html` — Grup **Hasil Data**: Rekap Jurnal Mengajar, Kartu Efektivitas KBM, Detail & pratinjau TTD, tautan bukti `Bukti <Tanggal>`, Ekspor PDF berkop + kolom **TTD Guru** + tautan klik utuh + blok TTD Kepsek & Guru berserta NIP, serta Excel
- `rekap-kejadian.html` — Grup **Hasil Data**: Rekap Kejadian / Bimbingan, ubah status cepat, Edit, Hapus, Preview PDF berlampiran foto bukti & TTD Kepsek/Guru + NIP, serta Excel
- `pengaturan-sistem.html` — Grup **Pengaturan** *(Khusus Admin)*: Identitas sekolah, Nama & NIP Kepala Sekolah, Semester/Tahun Ajaran aktif, Preview & Toggle Tautan/Upload Logo, Kop Surat & TTD Kepsek, Folder Drive, sinkronisasi 12 sheet & bersihkan cache, serta pengaturan URL `/exec`
- `profil.html` — Grup **Pengaturan**: Profil akun sesuai role, ubah password dengan ikon mata tampil/sembunyikan, dan TTD Digital Guru
- `manajemen-pengguna.html` — Grup **Pengaturan** *(Khusus Admin)*: CRUD akun pengguna, kolom tabel Password dengan tombol mata lihat password, & ComboBox Data Guru otomatis mengisi NIP & Kelas Binaan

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
1. Buka proyek Apps Script: `https://script.google.com/u/0/home/projects/1WcpFS6LpgiUILpMVRP_4PlEa9Dl7j5lFTS8WdJoAZBZMOu5Dbc2MKsl4/edit`
2. Pilih fungsi **`setupSheets`** di toolbar atas lalu klik **Run** satu kali, dan berikan izin akses (*Allow*) ke Google Sheets & Google Drive.
3. Pastikan Web App di-deploy dengan **Execute as: Me** dan **Who has access: Anyone**.
4. Login awal di web memakai akun Admin default (`admin` / `Admin@2026`), lalu segera ubah password di menu **Profil Saya**.
