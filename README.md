# Portal Biodata Murid, Absensi Harian & Kejadian/Bimbingan

Aplikasi web dual-host (GitHub Pages / Google Sites / Google Apps Script) berbasis Google Spreadsheet & Google Drive dengan desain **Minimalist Flat Design + Morph Animation** dan navigasi responsif Mobile Bottom Bar sesuai Role Akses.

## Struktur File (1 File HTML per Menu)
- `index.html` — Beranda Portal Edukasi Publik (informasi portal, status langsung, panduan interaktif)
- `form-murid.html` — Form Biodata Murid Publik (pilih Kelas & Nama belum FINAL/Draf, Toggle Switch Mengisi vs Preview Dokumen A4, Pas Foto, TTD Digital Murid, Simpan Draf kode 6 digit, auto-download `.PDF`)
- `login.html` — Login Dashboard Admin / Wali Kelas / Guru BK / Instruktur PKL
- `dashboard.html` — Dashboard Informasi, KPI & Early Warning
- `data-murid.html` — Grup Database: Data Murid (CRUD NISN 10 digit + Import/Export Excel)
- `data-guru.html` — Grup Database: Data Guru (CRUD + ComboBox Wali Kelas + Import/Export Excel)
- `data-jurusan.html` — Grup Database: Data Jurusan / Kompetensi Keahlian
- `data-mapel.html` — Grup Database: Data Mata Pelajaran (CRUD + Impor Massal)
- `absensi-harian.html` — Grup Input Wali: Absensi Harian (default Hadir + 1-ketuk H/S/I/A, ComboBox Konteks, bukti foto switch URL Drive / Upload >1 + hapus Drive)
- `jurnal-mengajar.html` — Grup Input Wali: Jurnal Mengajar (agenda KBM, Cek Data Absen otomatis, bukti kegiatan Drive & TTD Elektronik)
- `kejadian-bimbingan.html` — Grup Input Wali: Kejadian / Bimbingan (ComboBox Lokasi/Kategori, penanganan Belum/Berlanjut/Sudah, bukti foto switch URL Drive / Upload >1 + hapus Drive)
- `rekap-biodata.html` — Grup Hasil Data: Rekap Biodata Murid + Aksi Ikon (Detail, PDF, Edit, Buka Edit, Hapus) & Excel
- `rekap-absensi.html` — Grup Hasil Data: Rekap Absen + Laporan Per Hari + Galeri Bukti + Aksi Ikon + Preview PDF tab baru & Excel
- `rekap-jurnal.html` — Grup Hasil Data: Rekap Jurnal Mengajar + Efektivitas KBM + Ekspor PDF ber-TTD & Excel
- `rekap-kejadian.html` — Grup Hasil Data: Rekap Kejadian / Bimbingan + Aksi Ikon (Detail, Edit, Hapus) + Preview PDF tab baru & Excel
- `pengaturan-sistem.html` — Grup Pengaturan: Pengaturan Sistem + Preview & Toggle URL/Upload Logo & Kop Surat (Khusus Admin)
- `profil.html` — Grup Pengaturan: Profil Pengguna
- `manajemen-pengguna.html` — Grup Pengaturan: Manajemen Pengguna + ComboBox Data Guru (Khusus Admin)
- `Catatan.md` — Pedoman arsitektur, daftar isi web, dan SOP sebelum update
- `backend/Code.gs` & `backend/appsscript.json` — Backend Google Apps Script

## Langkah Otorisasi Pertama Kali di Google Apps Script
1. Buka proyek Apps Script: `https://script.google.com/u/0/home/projects/1WcpFS6LpgiUILpMVRP_4PlEa9Dl7j5lFTS8WdJoAZBZMOu5Dbc2MKsl4/edit`
2. Pilih fungsi **`setupSheets`** di toolbar atas lalu klik **Run** satu kali, dan berikan izin akses (*Allow*) ke Google Sheets & Google Drive.
3. Klik **Deploy → Manage deployments**, pastikan Web App aktif dengan **Execute as: Me** dan **Who has access: Anyone**.
4. Login awal di web menggunakan akun Admin default: `admin` / `Admin@2026`, lalu segera ganti password di menu **Profil Saya**.
