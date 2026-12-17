# Catatan.md — Pedoman Arsitektur, Isi Aplikasi & SOP Sebelum Update

> **WAJIB DIBACA SEBELUM MELAKUKAN UPDATE APAPUN** pada proyek **Portal Biodata Murid, Absensi Harian & Kejadian/Bimbingan (`BioWali`)**.

---

## 1. Informasi Proyek & Infrastruktur
* **Versi Aktif**: `v2.8.14` (17 Desember 2026)
* **Arsitektur**: *Dual-Host Multi-Page Static HTML + Google Apps Script REST/RPC* (mengacu pada `Teknik Pembuatan.md`)
* **Repositori GitHub**: `https://github.com/01dell18-gif/20.-Bio-Wali-Kodenya.git` (branch `main`, wajib di-push setiap selesai update)
* **Google Spreadsheet Database ID**: `1y40yUNGl1-dbAiju2kQ0BqNWppqMhHwT11CGpBw-TrE`
* **Google Apps Script Project ID**: `1vaN0bTBHHMLIM-8TBAz-YZCQ_9cpfvLyllxeDBY3jrwjAB3twSsJ_ElO`
* **Deployment ID GAS**: `AKfycbxNw15V26etnYQ1dKExG1QmPsumgbjc-NOBjsf3y5f67WRWc3GBdyjcV-MogHHAIV4Axw`
* **Web App `/exec` URL**: `https://script.google.com/macros/s/AKfycbxNw15V26etnYQ1dKExG1QmPsumgbjc-NOBjsf3y5f67WRWc3GBdyjcV-MogHHAIV4Axw/exec`
* **Google Drive Assets**:
  * Folder Upload Bukti & Pas Foto: `1XuHYpCXdrGwGL5_FcAgMy1jXBFGivdMu`
  * Logo Default: `1_4m0lkw99HvxaPXvOhy0UOudoPmiIRc-`
  * Kop Surat Default: `1QXtnYwIrCc-pihDUoidjkRW5UVWykOn-`
  * TTD Kepala Sekolah Default: `1_4m0lkw99HvxaPXvOhy0UOudoPmiIRc-`
  * Nama Sekolah Default: `SMK Negeri FYJ Channel`

---

## 2. Daftar Lengkap File & Fungsinya

### A. Backend (`backend/`)
* `backend/.clasp.json` — Konfigurasi `clasp` menuju `scriptId` proyek Apps Script.
* `backend/appsscript.json` — Konfigurasi runtime V8, zona waktu `Asia/Makassar`, akses Web App `ANYONE_ANONYMOUS` (`USER_DEPLOYING`), dan *OAuth scopes* (`spreadsheets`, `drive`, `script.external_request`).
* `backend/Code.gs` — Seluruh API `doGet` / `doPost` & `rpcCall`:
  * Keamanan: Token sesi (`Sessions`), *salted SHA-256*, RBAC per role, sanitasi sel anti *formula injection*, pembatasan upload publik hanya gambar ke subfolder `PasFoto`.
  * Performa: `CacheService` 2-tier (`ROWCACHE_*`, `PUB_BOOT`, `SETTINGS_MAP`, `ASSET_*`) + `DATA_VERSION` invalidation via `bumpDataVersion_()` dan `LockService` (`withScriptLock_`).
  * Normalisasi: `padNisn10_()` (otomatis `0` di depan hingga 10 digit), `normalizeGender_()` (`L`/`P` → `Laki-laki`/`Perempuan`), `getAllKelasList_()`, dan sinkronisasi perubahan biodata ke `Data_Murid`.

### B. Shared Frontend Assets (`assets/`)
* `assets/config.js` — `APP_VERSION`, `VERSION_NOTES`, `DEFAULT_WEB_APP_URL`, ID Drive default, struktur grup menu desktop (`ADMIN_MENU_GROUPS`), dan navigasi bawah mobile per role (`MOBILE_NAV_BY_ROLE`).
* `assets/app-theme.css` — Tema *Minimalist Flat Design + Morph Animation*, pola *dot-grid* edukasi (`.edu-hero-surface`), input ramah buta warna (latar `#F8FAFC`, border kontras tinggi, aksen kiri biru `#0284C7` / amber `#D97706` untuk kolom wajib), `.combo-wrap` / `.combo-dropdown`, `.app-main-wrap` *sticky footer*, dan `.mobile-bottom-nav`.
* `assets/app-core.js` — Klien API *Dual-Mode* (`Content-Type: text/plain;charset=utf-8`, `redirect: 'follow'`, anti-cache `&_t=`, `AbortController`), SWR *cache* `localStorage`, *Auth Guard*, renderer Sidebar Akordion (otomatis menutup grup lain) + tombol ikon **Hapus Cache & Muat Ulang** di header sebelah badge Semester/Tahun + *Sticky Footer* + modal info versi, `createComboBox()`, `createEvidenceManager()` (switch URL Drive vs Upload >1), `compressImageFile()`, `padNisn10()`, `normalizeGender()`, dan `exportToExcel()`.
* `assets/pdf-engine.js` — Generator PDF vektor (`jsPDF 2.5.1` + `autoTable 3.8.2`) dengan Kop Surat & Logo Drive melalui proxy `getAssetDataUrl` (bebas CORS). Mendukung mode `preview` di tab baru untuk seluruh rekap admin dan mode auto-download `.PDF` untuk pengiriman biodata murid publik.

### C. Halaman Publik (3 File HTML)
1. `index.html` — Beranda Portal Publik: Informasi sistem, kartu *Status Portal Langsung* (jumlah kelas, murid, biodata final, draf), 3 pilar layanan, panduan interaktif *morph pill* (Murid vs Wali/BK/PKL), serta tombol menuju `form-murid.html` & `login.html`.
2. `form-murid.html` — Form Biodata Murid Publik: Pilih Kelas & Nama Murid (hanya yang belum `FINAL`/masih `DRAF`), verifikasi kode draf/4 digit NISN, *Toggle Switch* fokus **Mengisi Biodata** vs **Preview Dokumen Biodata (A4)** ber-kop surat resmi, Pas Foto (bisa hapus dari Drive), Perkiraan Penghasilan *ComboBox*, Dropdown Jurusan, Bansos YA/TIDAK, **TTD Digital Murid** (kanvas gambar atau upload gambar, tanpa kolom TTD Orang Tua/Wali), Simpan Draf lokal & *cloud*, Kirim & auto-download `.PDF`.
3. `login.html` — Halaman Login Admin/Staf (tanpa panel konfigurasi URL `/exec` demi keamanan).

### D. Halaman Dashboard Admin & Staf (15 File HTML)
1. `dashboard.html` — Ringkasan KPI, *Welcome Hero Banner* edukasi, progres biodata per kelas, *Early Warning* Alpa ≥ 2, dan log kejadian terbaru.
2. `data-murid.html` — Grup **Database**: CRUD Data Murid (`NISN` 10 digit, `NIS`, `Nama`, `JenisKelamin`, `Kelas`, `StatusAktif`), tombol popup **Kelola Status Aktif/Nonaktif** berdasarkan Kelas & Nama Murid, akses cepat pil & toggle Status langsung di tabel, *auto-filter* kelas binaan untuk `Wali Kelas`, ComboBox kelas, Import/Export & Template Excel.
3. `data-guru.html` — Grup **Database**: CRUD Data Guru (`NamaGuru`, `NIP`, `WaliKelas` ComboBox dari `Data_Murid`, `Jabatan`, `NoWA`), otomatis menampilkan data guru sesuai akun/kelas untuk non-Admin (dengan tombol toggle "Tampilkan Semua Guru").
4. `data-jurusan.html` — Grup **Database**: CRUD Data Jurusan (`KodeJurusan`, `NamaJurusan`, `Keterangan`, `StatusAktif`) yang terhubung langsung ke dropdown Jurusan di `form-murid.html`.
5. `data-mapel.html` — Grup **Database**: Data Mata Pelajaran (`KodeMapel`, `NamaMapel`, `Kelompok`, `Keterangan`, `StatusAktif`) yang terhubung ke `jurnal-mengajar.html` & `rekap-jurnal.html` (seluruh role bisa `+ Tambah Mapel`, kolom Aksi tetap **Pelihat** bagi non-Admin; Edit, Hapus & Impor/Ekspor Excel khusus Admin).
6. `absensi-harian.html` — Grup **Input Wali**: Input Absensi Harian (Tanggal, Kelas auto-fill Wali Kelas, Konteks KBM Sekolah / PKL DUDI, Semester, Tahun Ajaran, dropdown `Hadir`[default]/`Sakit`/`Ijin`/`Alpa` + tombol 1-ketuk `H/S/I/A`, bukti foto *switch* Tautan URL Drive >1 vs Upload File >1).
7. `jurnal-mengajar.html` — Grup **Input Wali**: Input Jurnal Mengajar (Tanggal, Nama Guru, Semester, Tahun Ajaran, Mata Pelajaran ComboBox, Kelas, Jam Ke, Pertemuan Ke, Model Pembelajaran, Materi Pembelajaran, Murid Tidak Hadir + Cek Data Absen otomatis, Ketuntasan Materi, Bukti Kegiatan Drive, serta TTD Elektronik kanvas/profil/upload).
8. `kejadian-bimbingan.html` — Grup **Input Wali**: Pencatatan Kejadian/Bimbingan (Tanggal, Kelas, 1 atau >1 Murid sekaligus, Konteks Lokasi Sekolah/PKL/Luar, Kategori, Urgensi, Uraian Masalah, Penanganan `Belum`/`Sudah`, Tindak Lanjut, bukti foto *switch* URL Drive vs Upload >1).
9. `rekap-biodata.html` — Grup **Hasil Data**: Filter Kelas/Status (`FINAL`, `DRAF`, `BELUM MENGISI`)/Bansos/Cari + Modal Detail, Edit & Hapus + Preview PDF Individual/Rekap di tab baru + Excel + tombol aksi ikon.
10. `rekap-absensi.html` — Grup **Hasil Data**: Filter tanggal/Kelas/Semester/Tahun Ajaran + Tab Rekap Per Murid (`H/S/I/A/%`), Tab Laporan Per Hari, & Riwayat Harian (Edit/Hapus sesi) + Galeri Bukti + Preview PDF di tab baru + Excel + tombol aksi ikon.
11. `rekap-jurnal.html` — Grup **Hasil Data**: Filter Semester/Tahun Ajaran/Kelas/Guru/Mapel/Tanggal + Kartu Efektivitas KBM (Target Pertemuan, Total Jurnal, %) + Modal Detail & TTD + Edit/Hapus + Cetak/Ekspor PDF (dengan bukti foto & TTD Kiri Kepsek / Kanan Guru) + Excel.
12. `rekap-kejadian.html` — Grup **Hasil Data**: Filter tanggal/Kelas/Lokasi/Status Penanganan + Modal Detail & Bukti + Ubah Status Penanganan cepat, Edit & Hapus + Preview PDF di tab baru + Excel + tombol aksi ikon.
13. `pengaturan-sistem.html` — Grup **Pengaturan** (*Admin only*): Identitas sekolah, kepala sekolah, semester/tahun ajaran aktif, Preview & *Toggle Switch* (Tautan URL / Upload File) untuk Logo, Kop Surat Default & TTD Kepsek, Folder Drive, status form publik, bersihkan cache server, sinkronkan sheet, override URL `/exec`, serta menu **Hapus Data Database (Kecuali Data Admin)** lengkap dengan popup peringatan konfirmasi.
14. `profil.html` — Grup **Pengaturan**: Profil akun sesuai role + ganti password dengan ikon mata tampil/sembunyikan + TTD Digital Guru.
15. `manajemen-pengguna.html` — Grup **Pengaturan** (*Admin only*): CRUD akun pengguna (`Admin`, `Wali Kelas`, `Guru BK`, `Instruktur PKL`), kolom tabel **Password** dengan tombol mata lihat/sembunyikan (`PasswordEnc`), serta ComboBox `Nama Lengkap` dari `Data_Guru` yang otomatis mengisi `NIP`, `Kelas Binaan`, `Role`, dan saran `Username`.

### E. Utilitas Deployment (`root`)
* `push-otomatis.cmd` — Script Windows CMD interaktif yang meminta tautan URL proyek/deployment Google Apps Script dan URL repositori GitHub, memperbarui `backend/.clasp.json` / remote Git bila diperlukan, lalu menjalankan `clasp push --force`, `clasp deploy`, serta `git commit` & `git push` otomatis.

---

## 3. Struktur Database Google Spreadsheet (12 Sheet)
1. `Pengaturan` — Konfigurasi key-value sekolah & sistem.
2. `Users` — Akun staf (`UserID`, `Username`, `PasswordHash`, `Salt`, `NamaLengkap`, `Role`, `NIP`, `WaliKelas`, `NoWA`, `Status`, `CreatedAt`, `LastLogin`, `TtdDataUrl`, `PasswordEnc`).
3. `Data_Murid` — Master murid (`MuridID`, `NISN`, `NIS`, `Nama`, `JenisKelamin`, `Kelas`, `StatusAktif`, `UpdatedAt`).
4. `Data_Guru` — Master guru (`GuruID`, `NamaGuru`, `NIP`, `WaliKelas`, `NoWA`, `Jabatan`, `StatusAktif`, `UpdatedAt`).
5. `Data_Jurusan` — Master jurusan (`JurusanID`, `KodeJurusan`, `NamaJurusan`, `Keterangan`, `StatusAktif`, `UpdatedAt`).
6. `Data_Mapel` — Master mata pelajaran (`MapelID`, `KodeMapel`, `NamaMapel`, `Kelompok`, `Keterangan`, `StatusAktif`, `UpdatedAt`).
7. `Biodata_Murid` — Data lengkap 4 bagian formulir + pas foto + `TtdDataUrl` (TTD digital murid) + status `DRAF`/`FINAL` + `KodeDraf`.
8. `Absensi_Harian` — Baris absensi per murid per sesi.
9. `Absensi_Bukti` — Ringkasan sesi absensi (`H/S/I/A`, `KonteksKegiatan`, `BuktiMode`, `BuktiJson`).
10. `Kejadian_Bimbingan` — Catatan kasus, tindak lanjut, penanganan, dan bukti foto.
11. `Jurnal_Mengajar` — Log kegiatan mengajar (`JurnalID`, `Tanggal`, `NamaGuru`, `Semester`, `TahunAjaran`, `MataPelajaran`, `JamKe`, `Kelas`, `PertemuanKe`, `ModelPembelajaran`, `MateriPembelajaran`, `MuridTidakHadir`, `KetuntasanMateri`, `BuktiMode`, `BuktiJson`, `TtdDataUrl`, `DiinputOleh`, `CreatedAt`, `UpdatedAt`).
12. `Sessions` — Token login aktif staf.

---

## 4. Pedoman & Aturan Wajib Sebelum Melakukan Update
1. **Baca `Catatan.md` & `Teknik Pembuatan.md` terlebih dahulu** sebelum mengubah struktur API, kolom sheet, atau layout halaman.
2. **Jangan pernah mengubah nama kolom header sheet** tanpa menyertakan migrasi non-destruktif di `ensureSheet_()` pada `backend/Code.gs`.
3. **Komunikasi GitHub Pages ↔ GAS**:
   * `POST` wajib memakai `Content-Type: text/plain;charset=utf-8` dan `redirect: 'follow'` (hindari CORS preflight `OPTIONS`).
   * `GET` wajib memakai parameter anti-cache `&_t=Date.now()`.
4. **Input Dropdown + Ketik**: Gunakan `AppCore.createComboBox(...)` daripada `<datalist>` bawaan browser agar daftar opsi langsung tampil saat diklik di modal maupun di halaman utama.
5. **NISN & Kode Angka**: Selalu lewatkan `AppCore.padNisn10()` / `padNisn10_()` dan prefix `'` di sheet agar angka `0` di depan tidak hilang.
6. **Footer & Layout**: Pastikan halaman publik memakai `min-h-[100dvh] flex flex-col` dengan `<main class="flex-1 ...">` dan `<div id="pub-footer"></div>`; halaman admin memakai `AppCore.renderAdminShell()`. Setiap pembaruan versi wajib memperbarui `APP_VERSION` & `VERSION_NOTES` di `assets/config.js` serta bagian Riwayat Versi di `Catatan.md`.
7. **Export PDF Admin**: Gunakan `outputPdf(..., true)` untuk membuka *preview* di tab baru sebelum cetak/simpan.
8. **Checklist Deploy Wajib Setelah Update**:
   * Jalankan validasi sintaks JS/HTML (`vm.Script` + cek link relatif + cek ID DOM).
   * Jika `backend/Code.gs` berubah: jalankan `npx.cmd --yes @google/clasp push --force` dan `npx.cmd --yes @google/clasp deploy -i AKfycbxNw15V26etnYQ1dKExG1QmPsumgbjc-NOBjsf3y5f67WRWc3GBdyjcV-MogHHAIV4Axw -d "<versi>"` (atau jalankan `push-otomatis.cmd`).
   * Selalu `git add -A && git commit && git push origin main` ke `https://github.com/01dell18-gif/20.-Bio-Wali-Kodenya.git`.
9. **Migrasi Database / Apps Script / Drive Baru**: **Tidak ada file `.html`** yang perlu diedit saat mengganti database; seluruh halaman `.html` membaca pengaturan secara terpusat dari `assets/config.js`. Cukup perbarui `backend/Code.gs`, `assets/config.js`, `backend/.clasp.json`, serta dokumentasi `.md`.

---

## 5. Riwayat Versi
* **`v1.0.0`**: Rilis awal arsitektur dual-host 13 halaman HTML + Apps Script + PDF Engine.
* **`v2.0.0`**: Pemisahan beranda edukasi (`index.html`) dan formulir (`form-murid.html`), validasi & hardening upload Drive, tombol cepat absensi `H/S/I/A`, multi-murid kejadian.
* **`v2.2.0`**: Penambahan menu `Data Jurusan`, auto-padding NISN 10 digit, sinkronisasi biodata ke `Data_Murid`, preview PDF di tab baru, accordion sidebar, footer versi, input ramah buta warna.
* **`v2.4.0`**: Penggantian `<datalist>` dengan `AppCore.createComboBox`, sinkronisasi `kelasList` master ke semua filter rekap/input, filter `BELUM MENGISI` pada Rekap Biodata, normalisasi gender `L/P`, perbaikan sticky footer publik & admin, penyempurnaan UI/UX edukasi, serta pembuatan pedoman `Catatan.md`.
* **`v2.5.0`**: Hapus bukti foto otomatis menghapus file di Google Drive (`deleteFileFromDrive`) + reset formulir setelah simpan absensi/kejadian; ComboBox ketik+dropdown untuk Konteks Kegiatan Absensi, Lokasi & Kategori Kejadian; status penanganan 3 opsi (`Belum`, `Berlanjut`, `Sudah`); penyembunyian murid berstatus `FINAL` di `form-murid.html` (Draf tetap bisa dilanjutkan); tombol `Buka Edit` (`reopenBiodata`) di `rekap-biodata.html` untuk Admin/Wali/BK; serta Live Preview Dokumen Biodata (A4) real-time di samping `form-murid.html`.
* **`v2.6.0`**: Penyempurnaan penghapusan file Drive rekursif hingga 5 level subfolder + tombol hapus/ganti Pas Foto (`deletePublicPasFoto`); pemasangan Kop Surat resmi pada semua PDF & Preview A4; *Pengaturan Sistem* dilengkapi preview gambar Logo & Kop Surat + *toggle switch* Tautan URL vs Upload File; *Form Biodata* dilengkapi *toggle switch* **Mengisi Biodata** vs **Preview Dokumen Biodata (A4)**, penghapusan TTD Orang Tua/Wali, serta penambahan **TTD Digital Murid** (gambar di kanvas atau upload gambar) yang tersimpan di `TtdDataUrl` dan tercetak ke PDF.
* **`v2.7.0`**: Penyembunyian konfigurasi URL `/exec` dan petunjuk kredensial default dari `login.html` (dipusatkan di `pengaturan-sistem.html` & tersimpan ke sheet `Pengaturan`); penguncian filter & akses kelas untuk role `Wali Kelas` di seluruh dashboard admin dan backend `Code.gs`; penambahan aksi Edit & Hapus pada seluruh menu Grup Hasil Data (`rekap-biodata.html`, `rekap-absensi.html`, `rekap-kejadian.html`); serta konversi seluruh tombol aksi baris menjadi tombol ikon SVG.
* **`v2.7.1`**: Penambahan tab **Laporan Per Hari** di `rekap-absensi.html` (tabel harian jumlah hadir/tidak hadir, PDF khusus harian, popup modal edit absensi & bukti foto, serta hapus semua absen hari itu beserta file bukti di Drive); serta penyertaan gambar file bukti foto pada ekspor/cetak PDF di `rekap-absensi.html` dan `rekap-kejadian.html`.
* **`v2.7.2`**: Akselerasi performa baca/upload/hapus (`sessionStorage` cache + auto-invalidasi mutasi di `app-core.js`, upload foto paralel, `deleteRowsBatch_` & cache folder Drive di `Code.gs`); perbaikan popup preview PDF sinkron (`openPendingPreviewTab`) & fetch gambar bukti paralel di `pdf-engine.js` agar Ekspor PDF Laporan Harian selalu tampil; serta pemberian aksen warna per grup pada navbar sidebar (`app-theme.css`).
* **`v2.7.3`**: Penambahan **TTD Kepala Sekolah** (`TTD_KEPSEK_FILE_ID`, default `12KTwz7FbhtOq1SOkN0bJP3HEKxu_qkQS`) di `pengaturan-sistem.html` dengan preview + toggle Tautan/Upload; penambahan **TTD Digital Guru** (`TtdDataUrl` di sheet `Users`) pada `profil.html` (kanvas gambar / upload file); serta pencetakan blok TTD **Kiri: Kepala Sekolah** & **Kanan: Guru/Wali Kelas** pada seluruh PDF Laporan Absen dan Kejadian.
* **`v2.8.0`**: Penambahan menu **Data Mata Pelajaran** (`data-mapel.html`, sheet `Data_Mapel`), input **Jurnal Mengajar** (`jurnal-mengajar.html`, sheet `Jurnal_Mengajar` + Cek Data Absen otomatis + Bukti Kegiatan Drive + TTD Elektronik), **Rekap Jurnal** (`rekap-jurnal.html` + Kartu Efektivitas KBM + Ekspor PDF ber-TTD Kepsek/Guru + Excel), pengubahan tombol Login publik menjadi **LogIn**, dan penyesuaian navigasi & tampilan responsif **Mode Mobile** (bottom nav berikon Jurnal & Menu Drawer di semua role).
* **`v2.8.1`**: Evaluasi skeptis & perbaikan bug kritis: perbaikan pergeseran kolom `Users`/`Biodata_Murid` melalui `buildRowArray_` berbasis nama header aktual + `ensureSheet_` berbasis nama kolom, `autoSyncSchemaAndHeal_()` yang otomatis membuat 12 sheet & memperbaiki baris `Users` yang sempat tergeser (`Status` kosong/`Akun dinonaktifkan`), guru pengampu dapat mengisi/mereview `Jurnal Mengajar` lintas kelas miliknya, pembersihan `sip_apicache_*` otomatis saat login/logout/upgrade versi, serta tombol tampil/sembunyikan password di `login.html`.
* **`v2.8.2`**: Penguncian `Wali Kelas / Pembimbing` di `absensi-harian.html` serta penguncian `Nama Guru` & `Rombel/Kelas` di `jurnal-mengajar.html` dan `rekap-jurnal.html` sesuai role; sinkronisasi live `Tahun Ajaran` & `Semester` dari Pengaturan Sistem di `jurnal-mengajar.html` tanpa dropdown statis; `Jam Ke` ketik bebas tanpa dropdown; `Pertemuan Ke` otomatis berdasarkan pengecekan 5 kolom (`NamaGuru`, `Semester`, `TahunAjaran`, `MataPelajaran`, `Kelas`); `Murid Tidak Hadir` otomatis sinkron dari data absensi tanggal tersebut (otomatis terisi `"Hadir Semua"` bila semua hadir); serta peningkatan tema kontras tinggi **ramah buta warna** di seluruh menu termasuk kartu Bukti Foto (`.evidence-card`), TTD Elektronik (`.ttd-card`), pil H/S/I/A (`.att-pill-*`), header tabel, dan tombol aksi.
* **`v2.8.3`**: Penambahan tombol **Template Excel** khusus Admin pada `data-guru.html`, serta **Template Excel**, **Import Excel**, dan **Export Excel** khusus Admin pada `data-jurusan.html` (`bulkImportMajors` di `Code.gs`) dan `data-mapel.html`; perbaikan bug `Rekap Jurnal` kosong melalui invalidasi menyeluruh `ROWCACHE_*` per sheet di `bumpDataVersion_()`, kolom teks `TahunAjaran`, dan auto-fallback filter Tahun Ajaran di `rekap-jurnal.html`; serta penyempurnaan blok **TTD Kepala Sekolah & Stempel** di `pdf-engine.js` menggunakan proporsi gambar alami (`getImageProperties`), garis bawah nama tebal, dan penyembunyian NIP kosong/`-`.
* **`v2.8.4`**: Perbaikan tautan bukti pada PDF (`drawEvidenceImagesGrid` & tabel `Rekap Jurnal Mengajar`) agar selalu aktif diklik tanpa terpotong ke URL utuh menggunakan `doc.link()`, penambahan kolom **TTD** guru tepat di sebelah kolom **Bukti** pada PDF `Rekap Jurnal Mengajar`, penggantian judul kartu lampiran dari `"Bukti 1"` menjadi `"Bukti <Tanggal>"` (`formatBuktiDateCaption`) di semua PDF bukti, serta penyesuaian proporsi **Kop Surat** di `drawKopSurat` (`getImageProperties`) & `form-murid.html` agar tidak melebar pada halaman *Landscape* maupun *Portrait*.
* **`v2.8.5`**: Perbaikan bug kritis `.hidden { display: none !important; }` di `assets/app-theme.css` yang sebelumnya menyembunyikan kontainer responsif `hidden md:block`, `hidden sm:block`, `hidden md:inline-flex`, dan `hidden sm:table-cell` di desktop (mengembalikan tabel `rekap-jurnal.html` dan header info pengguna/semester di topbar); penyelarasan tampilan tabel `data-mapel.html` agar tampil langsung seperti `data-murid.html` dan `data-guru.html`; serta penambahan tautan berlabel `Bukti <Tanggal>` dan pratinjau mini TTD pada baris tabel `rekap-jurnal.html`.
* **`v2.8.6`**: Penambahan peta NIP guru (`getTeacherNipsMap_()` dari `Users` & `Data_Guru` pada `getJournals`, `getAttendanceRecap`, dan `getIncidents`) serta kewajiban cetak **`NIP. <nomor>`** atau **`NIP. -`** pada TTD Kepala Sekolah dan Guru di seluruh dokumen PDF (`drawKepsekAndTeacherSignatures`); perbaikan audit database (`upsertUser` kini mempertahankan `TtdDataUrl` & `NoWA`, `bumpDataVersion_()` pada mutasi akun/profil, serta *hoisting* `openIncidentForEdit` pada `kejadian-bimbingan.html` agar fitur Edit dari Rekap Kejadian berjalan); penambahan script interaktif **`push-otomatis.cmd`** untuk deploy ke Apps Script & GitHub; serta sinkronisasi seluruh file `.md` (`Catatan.md`, `README.md`, `Teknik Pembuatan.md`).
* **`v2.8.7`**: Pembukaan hak **Tambah Mapel** pada menu `Data Mata Pelajaran` untuk seluruh role yang login (`Admin`, `Wali Kelas`, `Guru BK`, `Instruktur PKL` di `config.js`, `data-mapel.html`, & `upsertSubject` di `Code.gs` dengan proteksi tolak edit dan cek duplikat nama mapel), sementara kolom **Aksi** tetap bersifat **Pelihat (`Read-only`)** serta tombol Edit, Hapus & Impor/Ekspor Excel tetap khusus Admin.
* **`v2.8.8`**: Penambahan ikon mata tampil/sembunyikan pada `Password Saat Ini` & `Password Baru` di `profil.html` serta modal `u-Password` di `manajemen-pengguna.html`; serta penambahan kolom tabel **Password** lengkap dengan tombol mata lihat password di `manajemen-pengguna.html` yang membaca dekripsi `PasswordEnc` (`VAULT_SECRET_V1` di `ScriptProperties`, otomatis terisi saat membuat/mengedit/mengganti password dan saat login akun lama).
* **`v2.8.9`**: Migrasi infrastruktur penuh ke Database Spreadsheet baru (`1y40yUNGl1-dbAiju2kQ0BqNWppqMhHwT11CGpBw-TrE`), Google Apps Script Project ID baru (`1vaN0bTBHHMLIM-8TBAz-YZCQ_9cpfvLyllxeDBY3jrwjAB3twSsJ_ElO`), Folder Drive Upload baru (`1XuHYpCXdrGwGL5_FcAgMy1jXBFGivdMu`), Web App `/exec` baru (`AKfycbxNw15V26etnYQ1dKExG1QmPsumgbjc-NOBjsf3y5f67WRWc3GBdyjcV-MogHHAIV4Axw`), dan Repositori GitHub `https://github.com/01dell18-gif/20.-Bio-Wali-Kodenya.git` (aset default Logo, Kop Surat & TTD Kepsek dipertahankan); serta isolasi otomatis `localStorage` per `SPREADSHEET_ID` (`DB_SCOPE`) di `app-core.js` agar sesi database lama tidak bentrok di origin `github.io` yang sama.
* **`v2.8.10`**: Penyelarasan kembali target Database Spreadsheet (`1DDeF2_NFgz0pM-vOn1X3KfXYJVotKvRRkwGk6I4iBfs`), Apps Script (`1WcpFS6LpgiUILpMVRP_4PlEa9Dl7j5lFTS8WdJoAZBZMOu5Dbc2MKsl4`), Folder Drive (`1XV1vNg7Ki_52pGx_bbK2D-ToNuup6bQl`), Web App `/exec` (`AKfycbxFYy4DtZmx8deClKgcElAE9b36JnIQ7SmWenC30iDX9RJDAtP9GTutGhylX4fMhjwa`), dan GitHub (`https://github.com/01dell18-gif/20.-BioWali-dipakai.git`) dengan membawa seluruh pembaruan fitur (`v2.8.8`–`v2.8.9`) serta panduan lengkap migrasi di `README.md`.
* **`v2.8.11`**: Pembaruan sistem peringatan, informasi, dan pemberitahuan (`AppCore.showToast` & `AppCore.confirmPopup`) menjadi **Popup Modal** terpusat dengan animasi morph, ikon status ramah buta warna, tombol `OK` / `Batal` / `Ya, Hapus`, serta penggantian seluruh 13 dialog `confirm()` bawaan browser.
* **`v2.8.12`**: Pemindahan koneksi Database Spreadsheet (`1y40yUNGl1-dbAiju2kQ0BqNWppqMhHwT11CGpBw-TrE`), Apps Script (`1vaN0bTBHHMLIM-8TBAz-YZCQ_9cpfvLyllxeDBY3jrwjAB3twSsJ_ElO`), Folder Drive Upload (`1XuHYpCXdrGwGL5_FcAgMy1jXBFGivdMu`), Web App `/exec` (`AKfycbxNw15V26etnYQ1dKExG1QmPsumgbjc-NOBjsf3y5f67WRWc3GBdyjcV-MogHHAIV4Axw`), dan GitHub `https://github.com/01dell18-gif/20.-Bio-Wali-Kodenya.git`; serta penambahan tombol popup **Kelola Status Aktif/Nonaktif** berdasarkan Kelas & Nama Murid (`setStudentsActiveStatus` batch write di `Code.gs`), pil filter status cepat, dan kolom toggle cepat Status `AKTIF`/`NONAKTIF` pada tabel `data-murid.html`.
* **`v2.8.13`**: Perbaikan otomatis pembacaan database `Data_Murid` melalui `ensureStudentsSheetAndHeal_()` (migrasi otomatis tab data siswa bila tab berbeda, normalisasi alias header seperti `Nama Murid`/`Jenis Kelamin`/`Rombel`, auto-pengisian `MuridID` & `StatusAktif` baris tempel manual), pencegahan cache kosong di `readSheetCached_` & `getPublicBootstrap`, hardening `Import Excel` (`data-murid.html` mendukung alias `Nama Murid`/`Rombel`/`StatusAktif` & deteksi baris header otomatis + `StatusAktif` pada Template Excel), serta tombol `Muat Ulang` pada `data-murid.html` yang menembus cache langsung ke database.
* **`v2.8.14`**: Penambahan tombol ikon **Hapus Cache & Muat Ulang Web** di header tepat di sebelah badge Semester & Tahun Ajaran (`clearAllWebCacheAndReload` + akses `clearServerCache` untuk seluruh role login), penambahan menu **Hapus Data Database (Kecuali Data Admin)** pada `pengaturan-sistem.html` (`resetDataExceptAdmin` di `Code.gs` dengan pilihan dataset & popup peringatan konfirmasi sebelum menghapus sambil menjaga akun Admin & Pengaturan Sistem tetap aman), pembaruan default **TTD Kepala Sekolah** (`1_4m0lkw99HvxaPXvOhy0UOudoPmiIRc-`), dan pembaruan default **Nama Sekolah** ke **`SMK Negeri FYJ Channel`** beserta migrasi otomatis pengaturan default lama via `migrateLegacyDefaultSettings_()`.
