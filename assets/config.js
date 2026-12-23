/**
 * Konfigurasi Global Frontend (Dual-Host: GitHub Pages / Google Sites / Apps Script)
 */
window.APP_CONFIG = {
  APP_VERSION: 'v2.9.9',
  VERSION_DATE: '23 Des 2026',
  VERSION_NOTES: [
    'Menu dropdown profil pada header kanan atas lengkap dengan info akun, akses cepat Profil/Keamanan, dan tombol Keluar',
    'Penyederhanaan status kehadiran Absensi Harian menjadi tombol pil cepat H/S/I/A tanpa dropdown'
  ],
  VERSION_HISTORY: [
    {
      version: 'v2.9.9',
      date: '23 Des 2026',
      notes: [
        'Menambahkan menu dropdown pada ikon profil di header untuk akses cepat profil, keamanan password, dan keluar akun.',
        'Menghilangkan dropdown status kehadiran pada Absensi Harian sehingga cukup menggunakan tombol cepat H, S, I, A.'
      ]
    },
    {
      version: 'v2.9.8',
      date: '20 Des 2026',
      notes: [
        'Menambahkan tombol aksi Pelihat (Detail Murid) dan popup foto murid saat foto diklik di menu Data Guru Wali.'
      ]
    },
    {
      version: 'v2.9.7',
      date: '20 Des 2026',
      notes: [
        'Menambahkan grafik progres Kelengkapan Biodata Guru Wali pada menu Dashboard Informasi.'
      ]
    },
    {
      version: 'v2.9.6',
      date: '20 Des 2026',
      notes: [
        'Filter Kelas dan Status Guru Wali di Rekap Biodata Murid otomatis terisi serta terkunci sesuai role akses pengguna.'
      ]
    },
    {
      version: 'v2.9.5',
      date: '20 Des 2026',
      notes: [
        'Menu Profil Saya kini dapat mengubah dan menyimpan data Wali Kelas serta Status Guru Wali ke database.',
        'Filter Kelas + Guru Wali (YA) di Rekap Biodata Murid menampilkan gabungan data kelas dan murid perwalian Guru Wali.'
      ]
    },
    {
      version: 'v2.9.4',
      date: '20 Des 2026',
      notes: [
        'Menampilkan informasi Wali Kelas dan status Guru Wali pada halaman Profil Saya.',
        'Memindahkan keterangan panduan ke menu Petunjuk agar tampilan halaman lebih rapi.',
        'Menampilkan ringkasan beberapa pembaruan versi terakhir pada popup info versi.'
      ]
    },
    {
      version: 'v2.9.3',
      date: '20 Des 2026',
      notes: [
        'Menambahkan pengaturan status Guru Wali pada Manajemen Pengguna dan Data Guru.',
        'Menambahkan filter dan keterangan status Guru Wali pada Rekap Biodata Murid.'
      ]
    },
    {
      version: 'v2.9.2',
      date: '19 Des 2026',
      notes: [
        'Menyelaraskan data antara menu Data Murid, Data Guru Wali, dan Form Biodata Murid.',
        'Menambahkan pilihan kelas yang dapat diketik serta input murid baru pada Data Guru Wali.'
      ]
    },
    {
      version: 'v2.9.1',
      date: '19 Des 2026',
      notes: [
        'Melengkapi data kontak murid dan orang tua pada tabel Data Guru Wali.',
        'Meningkatkan penyelarasan data saat pengisian biodata murid.'
      ]
    }
  ],
  DEFAULT_WEB_APP_URL: 'https://script.google.com/macros/s/AKfycbxNw15V26etnYQ1dKExG1QmPsumgbjc-NOBjsf3y5f67WRWc3GBdyjcV-MogHHAIV4Axw/exec',
  SPREADSHEET_ID: '1y40yUNGl1-dbAiju2kQ0BqNWppqMhHwT11CGpBw-TrE',
  UPLOAD_FOLDER_ID: '1XuHYpCXdrGwGL5_FcAgMy1jXBFGivdMu',
  DEFAULT_NAMA_SEKOLAH: 'SMK Negeri FYJ Channel',
  DEFAULT_LOGO_ID: '1_4m0lkw99HvxaPXvOhy0UOudoPmiIRc-',
  DEFAULT_KOP_ID: '1QXtnYwIrCc-pihDUoidjkRW5UVWykOn-',
  DEFAULT_TTD_KEPSEK_ID: '1_4m0lkw99HvxaPXvOhy0UOudoPmiIRc-',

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
        { label: 'Data Guru Wali', href: 'data-guru-wali.html', icon: 'students', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] },
        { label: 'Data Jurusan', href: 'data-jurusan.html', icon: 'recap', roles: ['Admin', 'Wali Kelas', 'Guru BK'] },
        { label: 'Data Mata Pelajaran', href: 'data-mapel.html', icon: 'book', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] }
      ]
    },
    {
      group: 'Input Wali',
      items: [
        { label: 'Absensi Harian', href: 'absensi-harian.html', icon: 'attendance', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] },
        { label: 'Kegiatan Guru Wali', href: 'kegiatan-guru-wali.html', icon: 'form', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] },
        { label: 'Jurnal Mengajar', href: 'jurnal-mengajar.html', icon: 'book', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] },
        { label: 'Kejadian / Bimbingan', href: 'kejadian-bimbingan.html', icon: 'incident', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] }
      ]
    },
    {
      group: 'Hasil Data',
      items: [
        { label: 'Rekap Biodata Murid', href: 'rekap-biodata.html', icon: 'recap', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] },
        { label: 'Rekap Absen', href: 'rekap-absensi.html', icon: 'recap', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] },
        { label: 'Rekap Guru Wali', href: 'rekap-guru-wali.html', icon: 'recap', roles: ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL'] },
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
