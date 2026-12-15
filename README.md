# Portal Biodata Murid, Absensi Harian & Kejadian/Bimbingan

Aplikasi web dual-host (GitHub Pages / Google Sites / Google Apps Script) berbasis Google Spreadsheet & Google Drive dengan desain **Minimalist Flat Design + Morph Animation** dan navigasi responsif Mobile Bottom Bar sesuai Role Akses.

## Struktur File (1 File HTML per Menu)
- `index.html` — Form Biodata Murid Publik (pilih Kelas & Nama, auto-save draf lokal + cloud berkode 6 digit, auto-download `.PDF`)
- `login.html` — Login Dashboard Admin / Wali Kelas / Guru BK / Instruktur PKL
- `dashboard.html` — Dashboard Informasi, KPI & Early Warning
- `data-murid.html` — Grup Database: Data Murid (CRUD + Import/Export Excel)
- `data-guru.html` — Grup Database: Data Guru (CRUD + Import/Export Excel)
- `absensi-harian.html` — Grup Input Wali: Absensi Harian (default Hadir, bukti foto switch URL Drive / Upload >1)
- `kejadian-bimbingan.html` — Grup Input Wali: Kejadian / Bimbingan (penanganan Sudah/Belum, bukti foto switch URL Drive / Upload >1)
- `rekap-biodata.html` — Grup Hasil Data: Rekap Biodata Murid + Export PDF & Excel
- `rekap-absensi.html` — Grup Hasil Data: Rekap Absen + Galeri Bukti + Export PDF & Excel
- `rekap-kejadian.html` — Grup Hasil Data: Rekap Kejadian / Bimbingan + Export PDF & Excel
- `pengaturan-sistem.html` — Grup Pengaturan: Pengaturan Sistem (Khusus Admin)
- `profil.html` — Grup Pengaturan: Profil Pengguna
- `manajemen-pengguna.html` — Grup Pengaturan: Manajemen Pengguna (Khusus Admin)
- `backend/Code.gs` & `backend/appsscript.json` — Backend Google Apps Script

## Langkah Otorisasi Pertama Kali di Google Apps Script
1. Buka proyek Apps Script: `https://script.google.com/u/0/home/projects/1WcpFS6LpgiUILpMVRP_4PlEa9Dl7j5lFTS8WdJoAZBZMOu5Dbc2MKsl4/edit`
2. Pilih fungsi **`setupSheets`** di toolbar atas lalu klik **Run** satu kali, dan berikan izin akses (*Allow*) ke Google Sheets & Google Drive.
3. Klik **Deploy → Manage deployments**, pastikan Web App aktif dengan **Execute as: Me** dan **Who has access: Anyone**.
4. Login awal di web menggunakan akun Admin default: `admin` / `Admin@2026`, lalu segera ganti password di menu **Profil Saya**.
