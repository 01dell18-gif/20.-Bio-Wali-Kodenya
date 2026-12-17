/**
 * Konfigurasi Global Frontend (Dual-Host: GitHub Pages / Google Sites / Apps Script)
 */
window.APP_CONFIG = {
  APP_VERSION: 'v2.8.6',
  VERSION_DATE: '17 Des 2026',
  VERSION_NOTES: [
    'Seluruh dokumen PDF Kepala Sekolah & Guru kini selalu menyertakan baris NIP (otomatis menarik NIP dari Data Guru/Users atau menampilkan "NIP. -" bila kosong)',
    'Audit penuh Dashboard Admin & Database: perbaikan upsertUser agar tidak menghapus TtdDataUrl/NoWA saat edit akun, invalidasi cache profil/pengguna, serta perbaikan edit Kejadian via tautan ?edit=',
    'Penambahan script push-otomatis.cmd (interaktif meminta URL Apps Script & GitHub) serta pembaruan lengkap seluruh dokumentasi Markdown (Catatan.md, README.md, Teknik Pembuatan.md)'
  ],
  DEFAULT_WEB_APP_URL: 'https://script.google.com/macros/s/AKfycbxFYy4DtZmx8deClKgcElAE9b36JnIQ7SmWenC30iDX9RJDAtP9GTutGhylX4fMhjwa/exec',
  SPREADSHEET_ID: '1DDeF2_NFgz0pM-vOn1X3KfXYJVotKvRRkwGk6I4iBfs',
  UPLOAD_FOLDER_ID: '1XV1vNg7Ki_52pGx_bbK2D-ToNuup6bQl',
  DEFAULT_LOGO_ID: '1_4m0lkw99HvxaPXvOhy0UOudoPmiIRc-',
  DEFAULT_KOP_ID: '1QXtnYwIrCc-pihDUoidjkRW5UVWykOn-',
  DEFAULT_TTD_KEPSEK_ID: '12KTwz7FbhtOq1SOkN0bJP3HEKxu_qkQS',

  ADMIN_MENU_GROUPS: [
    {
      group: 'Utama',
      items: [
        { label: 'Dashboard', href: 'dashboard.html', icon: 'dashboard', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] }
      ]
    },
    {
      group: 'Database',
      items: [
        { label: 'Data Murid', href: 'data-murid.html', icon: 'students', roles: ['Admin', 'Wali Kelas', 'Guru BK'] },
        { label: 'Data Guru', href: 'data-guru.html', icon: 'teachers', roles: ['Admin', 'Wali Kelas', 'Guru BK'] },
        { label: 'Data Jurusan', href: 'data-jurusan.html', icon: 'recap', roles: ['Admin', 'Wali Kelas', 'Guru BK'] },
        { label: 'Data Mata Pelajaran', href: 'data-mapel.html', icon: 'book', roles: ['Admin', 'Wali Kelas', 'Guru BK'] }
      ]
    },
    {
      group: 'Input Wali',
      items: [
        { label: 'Absensi Harian', href: 'absensi-harian.html', icon: 'attendance', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] },
        { label: 'Jurnal Mengajar', href: 'jurnal-mengajar.html', icon: 'book', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] },
        { label: 'Kejadian / Bimbingan', href: 'kejadian-bimbingan.html', icon: 'incident', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] }
      ]
    },
    {
      group: 'Hasil Data',
      items: [
        { label: 'Rekap Biodata Murid', href: 'rekap-biodata.html', icon: 'recap', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] },
        { label: 'Rekap Absen', href: 'rekap-absensi.html', icon: 'recap', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] },
        { label: 'Rekap Jurnal', href: 'rekap-jurnal.html', icon: 'recap', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] },
        { label: 'Rekap Kejadian / Bimbingan', href: 'rekap-kejadian.html', icon: 'recap', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] }
      ]
    },
    {
      group: 'Pengaturan',
      items: [
        { label: 'Pengaturan Sistem', href: 'pengaturan-sistem.html', icon: 'settings', roles: ['Admin'] },
        { label: 'Profil Saya', href: 'profil.html', icon: 'profile', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] },
        { label: 'Manajemen Pengguna', href: 'manajemen-pengguna.html', icon: 'users', roles: ['Admin'] }
      ]
    }
  ],

  MOBILE_NAV_BY_ROLE: {
    'Admin': [
      { label: 'Dashboard', href: 'dashboard.html', icon: 'dashboard' },
      { label: 'Murid', href: 'data-murid.html', icon: 'students' },
      { label: 'Absen', href: 'absensi-harian.html', icon: 'attendance' },
      { label: 'Jurnal', href: 'jurnal-mengajar.html', icon: 'book' },
      { label: 'Menu', action: 'drawer', icon: 'menu' }
    ],
    'Wali Kelas': [
      { label: 'Dashboard', href: 'dashboard.html', icon: 'dashboard' },
      { label: 'Absensi', href: 'absensi-harian.html', icon: 'attendance' },
      { label: 'Jurnal', href: 'jurnal-mengajar.html', icon: 'book' },
      { label: 'Rekap', href: 'rekap-jurnal.html', icon: 'recap' },
      { label: 'Menu', action: 'drawer', icon: 'menu' }
    ],
    'Guru BK': [
      { label: 'Dashboard', href: 'dashboard.html', icon: 'dashboard' },
      { label: 'Bimbingan', href: 'kejadian-bimbingan.html', icon: 'incident' },
      { label: 'Jurnal', href: 'jurnal-mengajar.html', icon: 'book' },
      { label: 'Rekap BK', href: 'rekap-kejadian.html', icon: 'recap' },
      { label: 'Menu', action: 'drawer', icon: 'menu' }
    ],
    'Instruktur PKL': [
      { label: 'Dashboard', href: 'dashboard.html', icon: 'dashboard' },
      { label: 'Absen PKL', href: 'absensi-harian.html', icon: 'attendance' },
      { label: 'Jurnal', href: 'jurnal-mengajar.html', icon: 'book' },
      { label: 'Kejadian', href: 'kejadian-bimbingan.html', icon: 'incident' },
      { label: 'Menu', action: 'drawer', icon: 'menu' }
    ]
  }
};
