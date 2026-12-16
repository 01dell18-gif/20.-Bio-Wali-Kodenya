/**
 * Konfigurasi Global Frontend (Dual-Host: GitHub Pages / Google Sites / Apps Script)
 */
window.APP_CONFIG = {
  APP_VERSION: 'v2.7.2',
  VERSION_DATE: '16 Des 2026',
  VERSION_NOTES: [
    'Performa Cepat: Client-side cache (sessionStorage) untuk baca data instan, kompresi & upload foto paralel, serta batch delete baris absensi & cache folder Drive di backend',
    'Perbaikan Ekspor PDF Laporan Harian & Rekap agar tab preview dibuka sinkron tanpa terblokir popup blocker + ambil gambar bukti secara paralel',
    'Navbar Sidebar Berwarna: Aksen warna pembeda untuk setiap grup menu (Database, Input Wali, Hasil Data, Pengaturan)',
    'Tab Laporan Per Hari di Rekap Absen lengkap dengan PDF harian, Edit Popup, dan Hapus sesi & bukti Drive'
  ],
  DEFAULT_WEB_APP_URL: 'https://script.google.com/macros/s/AKfycbxFYy4DtZmx8deClKgcElAE9b36JnIQ7SmWenC30iDX9RJDAtP9GTutGhylX4fMhjwa/exec',
  SPREADSHEET_ID: '1DDeF2_NFgz0pM-vOn1X3KfXYJVotKvRRkwGk6I4iBfs',
  UPLOAD_FOLDER_ID: '1XV1vNg7Ki_52pGx_bbK2D-ToNuup6bQl',
  DEFAULT_LOGO_ID: '1_4m0lkw99HvxaPXvOhy0UOudoPmiIRc-',
  DEFAULT_KOP_ID: '1QXtnYwIrCc-pihDUoidjkRW5UVWykOn-',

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
        { label: 'Data Jurusan', href: 'data-jurusan.html', icon: 'recap', roles: ['Admin', 'Wali Kelas', 'Guru BK'] }
      ]
    },
    {
      group: 'Input Wali',
      items: [
        { label: 'Absensi Harian', href: 'absensi-harian.html', icon: 'attendance', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] },
        { label: 'Kejadian / Bimbingan', href: 'kejadian-bimbingan.html', icon: 'incident', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] }
      ]
    },
    {
      group: 'Hasil Data',
      items: [
        { label: 'Rekap Biodata Murid', href: 'rekap-biodata.html', icon: 'recap', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] },
        { label: 'Rekap Absen', href: 'rekap-absensi.html', icon: 'recap', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] },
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
      { label: 'Rekap', href: 'rekap-absensi.html', icon: 'recap' },
      { label: 'Menu', action: 'drawer', icon: 'menu' }
    ],
    'Wali Kelas': [
      { label: 'Dashboard', href: 'dashboard.html', icon: 'dashboard' },
      { label: 'Absensi', href: 'absensi-harian.html', icon: 'attendance' },
      { label: 'Kejadian', href: 'kejadian-bimbingan.html', icon: 'incident' },
      { label: 'Rekap', href: 'rekap-absensi.html', icon: 'recap' },
      { label: 'Profil', href: 'profil.html', icon: 'profile' }
    ],
    'Guru BK': [
      { label: 'Dashboard', href: 'dashboard.html', icon: 'dashboard' },
      { label: 'Bimbingan', href: 'kejadian-bimbingan.html', icon: 'incident' },
      { label: 'Rekap BK', href: 'rekap-kejadian.html', icon: 'recap' },
      { label: 'Biodata', href: 'rekap-biodata.html', icon: 'students' },
      { label: 'Profil', href: 'profil.html', icon: 'profile' }
    ],
    'Instruktur PKL': [
      { label: 'Dashboard', href: 'dashboard.html', icon: 'dashboard' },
      { label: 'Absen PKL', href: 'absensi-harian.html', icon: 'attendance' },
      { label: 'Kejadian', href: 'kejadian-bimbingan.html', icon: 'incident' },
      { label: 'Rekap', href: 'rekap-kejadian.html', icon: 'recap' },
      { label: 'Profil', href: 'profil.html', icon: 'profile' }
    ]
  }
};
