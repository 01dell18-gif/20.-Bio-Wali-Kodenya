/**
 * Sistem Informasi Biodata Murid, Absensi Harian & Kejadian/Bimbingan
 * Dual-Mode Backend: Google Apps Script Web App (doGet / doPost) & google.script.run
 * Spreadsheet DB: 1DDeF2_NFgz0pM-vOn1X3KfXYJVotKvRRkwGk6I4iBfs
 * Drive Upload Folder: 1XV1vNg7Ki_52pGx_bbK2D-ToNuup6bQl
 */

var CONFIG = {
  SCHEMA_VERSION: '2.9.4',
  SPREADSHEET_ID: '1DDeF2_NFgz0pM-vOn1X3KfXYJVotKvRRkwGk6I4iBfs',
  UPLOAD_FOLDER_ID: '1XV1vNg7Ki_52pGx_bbK2D-ToNuup6bQl',
  DEFAULT_LOGO_ID: '1_4m0lkw99HvxaPXvOhy0UOudoPmiIRc-',
  DEFAULT_KOP_ID: '1QXtnYwIrCc-pihDUoidjkRW5UVWykOn-',
  DEFAULT_TTD_KEPSEK_ID: '1_4m0lkw99HvxaPXvOhy0UOudoPmiIRc-',
  CACHE_TTL_SEC: 300,
  SESSION_TTL_HOURS: 168
};

var SHEETS = {
  PENGATURAN: 'Pengaturan',
  USERS: 'Users',
  MURID: 'Data_Murid',
  GURU: 'Data_Guru',
  GURU_WALI: 'Data_Guru_Wali',
  JURUSAN: 'Data_Jurusan',
  MAPEL: 'Data_Mapel',
  BIODATA: 'Biodata_Murid',
  ABSENSI: 'Absensi_Harian',
  ABSENSI_BUKTI: 'Absensi_Bukti',
  KEJADIAN: 'Kejadian_Bimbingan',
  KEGIATAN_GURU_WALI: 'Kegiatan_Guru_Wali',
  JURNAL: 'Jurnal_Mengajar',
  SESSIONS: 'Sessions'
};

var HEADERS = {
  Pengaturan: ['Key', 'Value', 'Keterangan', 'UpdatedAt'],
  Users: ['UserID', 'Username', 'PasswordHash', 'Salt', 'NamaLengkap', 'Role', 'NIP', 'WaliKelas', 'NoWA', 'Status', 'CreatedAt', 'LastLogin', 'TtdDataUrl', 'PasswordEnc', 'GuruWali'],
  Data_Murid: ['MuridID', 'NISN', 'NIS', 'Nama', 'JenisKelamin', 'Kelas', 'StatusAktif', 'UpdatedAt'],
  Data_Guru: ['GuruID', 'NamaGuru', 'NIP', 'WaliKelas', 'NoWA', 'Jabatan', 'StatusAktif', 'UpdatedAt', 'GuruWali'],
  Data_Guru_Wali: ['GuruWaliID', 'GuruID', 'NamaGuru', 'NIP', 'MuridID', 'NISN', 'NIS', 'NamaMurid', 'JenisKelamin', 'Kelas', 'NoWAMurid', 'NamaOrtu', 'KontakOrtu', 'StatusAktif', 'UpdatedAt'],
  Data_Jurusan: ['JurusanID', 'KodeJurusan', 'NamaJurusan', 'Keterangan', 'StatusAktif', 'UpdatedAt'],
  Data_Mapel: ['MapelID', 'KodeMapel', 'NamaMapel', 'Kelompok', 'Keterangan', 'StatusAktif', 'UpdatedAt'],
  Biodata_Murid: [
    'BiodataID', 'MuridID', 'Kelas', 'NamaLengkap', 'NamaPanggilan', 'NISN', 'NIS', 'NIK',
    'TempatLahir', 'TanggalLahir', 'JenisKelamin', 'Agama', 'Kewarganegaraan', 'AlamatLengkap', 'AlamatMode', 'AlamatMapUrl',
    'KodePos', 'NoWA', 'PasFotoUrl', 'PasFotoFileId',
    'NamaAyah', 'PekerjaanAyah', 'PenghasilanAyah', 'NamaIbu', 'PekerjaanIbu', 'PenghasilanIbu',
    'NamaWali', 'PekerjaanWali', 'PenghasilanWali', 'NoHPOrtu', 'AlamatOrtu', 'AnakKe', 'JumlahSaudara',
    'SekolahAsal', 'Jurusan', 'TahunMasukSMK',
    'GolonganDarah', 'RiwayatPenyakit', 'KondisiKhusus', 'JarakRumah', 'Transportasi',
    'Hobi', 'CitaCita', 'Keahlian', 'Kelebihan', 'Kekurangan', 'Prestasi',
    'BansosStatus', 'BansosJenis', 'BansosNomor',
    'TtdDataUrl',
    'Status', 'TokenDraf', 'KodeDraf', 'CreatedAt', 'UpdatedAt', 'SubmittedAt'
  ],
  Absensi_Harian: ['AbsensiID', 'SesiKey', 'Tanggal', 'Kelas', 'WaliKelas', 'Semester', 'TahunAjaran', 'MuridID', 'NISN', 'NIS', 'NamaMurid', 'Status', 'Keterangan', 'DiinputOleh', 'UpdatedAt'],
  Absensi_Bukti: ['SesiKey', 'Tanggal', 'Kelas', 'WaliKelas', 'Semester', 'TahunAjaran', 'TotalHadir', 'TotalSakit', 'TotalIjin', 'TotalAlpa', 'BuktiMode', 'BuktiJson', 'DiinputOleh', 'UpdatedAt', 'KonteksKegiatan'],
  Kejadian_Bimbingan: ['KejadianID', 'Tanggal', 'Kelas', 'Semester', 'TahunAjaran', 'MuridID', 'NISN', 'NamaMurid', 'KonteksLokasi', 'KategoriMasalah', 'TingkatUrgensi', 'UraianMasalah', 'Penanganan', 'TindakLanjut', 'BuktiMode', 'BuktiJson', 'Pelapor', 'PenanganOleh', 'TanggalSelesai', 'CreatedAt', 'UpdatedAt'],
  Kegiatan_Guru_Wali: ['KegiatanGWID', 'Tanggal', 'Semester', 'TahunAjaran', 'GuruID', 'NamaGuru', 'NIP', 'MuridIdsJson', 'NamaMuridList', 'Kategori', 'TopikMasalah', 'TindakLanjut', 'Keterangan', 'BuktiMode', 'BuktiJson', 'TtdDataUrl', 'DiinputOleh', 'CreatedAt', 'UpdatedAt'],
  Jurnal_Mengajar: ['JurnalID', 'Tanggal', 'NamaGuru', 'Semester', 'TahunAjaran', 'MataPelajaran', 'JamKe', 'Kelas', 'PertemuanKe', 'ModelPembelajaran', 'MateriPembelajaran', 'MuridTidakHadir', 'KetuntasanMateri', 'BuktiMode', 'BuktiJson', 'TtdDataUrl', 'DiinputOleh', 'CreatedAt', 'UpdatedAt'],
  Sessions: ['Token', 'UserID', 'Username', 'NamaLengkap', 'Role', 'WaliKelas', 'ExpiresAt', 'CreatedAt']
};

var TEXT_COLUMNS = {
  Data_Murid: ['NISN', 'NIS'],
  Data_Guru: ['NIP', 'NoWA'],
  Data_Guru_Wali: ['NISN', 'NIS', 'NIP', 'NoWAMurid', 'KontakOrtu'],
  Users: ['NIP', 'NoWA'],
  Biodata_Murid: ['NISN', 'NIS', 'NIK', 'KodePos', 'NoWA', 'NoHPOrtu', 'BansosNomor', 'TahunMasukSMK'],
  Absensi_Harian: ['Tanggal', 'NISN', 'NIS'],
  Absensi_Bukti: ['Tanggal'],
  Kejadian_Bimbingan: ['Tanggal', 'NISN', 'TanggalSelesai'],
  Kegiatan_Guru_Wali: ['Tanggal', 'TahunAjaran', 'NIP'],
  Jurnal_Mengajar: ['Tanggal', 'TahunAjaran', 'JamKe', 'PertemuanKe']
};

function getSpreadsheet_() {
  return SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
}

function nowIso_() {
  return Utilities.formatDate(new Date(), 'Asia/Makassar', "yyyy-MM-dd'T'HH:mm:ssXXX");
}

function todayYmd_() {
  return Utilities.formatDate(new Date(), 'Asia/Makassar', 'yyyy-MM-dd');
}

function createHtmlTemplateSafe_() {
  try {
    return HtmlService.createTemplateFromFile('Index');
  } catch (e) {
    return HtmlService.createTemplateFromFile('index');
  }
}

function doGet(e) {
  var params = (e && e.parameter) ? e.parameter : {};
  var action = params.action || '';
  if (!action) {
    try {
      return createHtmlTemplateSafe_()
        .evaluate()
        .setTitle('Portal Biodata, Absensi & Bimbingan Murid')
        .addMetaTag('viewport', 'width=device-width, initial-scale=1')
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
    } catch (err) {
      return jsonResponse_({ ok: true, service: 'SIP-MURID GAS API', message: 'Frontend dihosting terpisah atau Index.html belum ditambahkan.', timestamp: nowIso_() });
    }
  }
  return handleApiRequest_(action, params);
}

function doPost(e) {
  var payload = {};
  try {
    if (e && e.postData && e.postData.contents) {
      payload = JSON.parse(e.postData.contents);
    }
  } catch (err) {
    return jsonResponse_({ ok: false, error: 'Payload JSON tidak valid: ' + err.message });
  }
  var action = payload.action || (e && e.parameter && e.parameter.action) || '';
  return handleApiRequest_(action, payload);
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function rpcCall(action, payload) {
  return handleApiRaw_(action, payload || {});
}

function handleApiRequest_(action, payload) {
  var res = handleApiRaw_(action, payload);
  return jsonResponse_(res);
}

function handleApiRaw_(action, payload) {
  try {
    switch (action) {
      case 'health':
        autoSyncSchemaAndHeal_(false);
        return {
          ok: true,
          service: 'SIP-MURID GAS API',
          schemaVersion: CONFIG.SCHEMA_VERSION,
          version: getDataVersion_(),
          timestamp: nowIso_(),
          spreadsheetId: CONFIG.SPREADSHEET_ID
        };
      case 'setupSheets':
        return setupSheets(payload.token);
      case 'getDataVersion':
        return { ok: true, version: getDataVersion_() };
      case 'getPublicBootstrap':
        return getPublicBootstrap();
      case 'getAssetDataUrl':
        return getAssetDataUrl(payload.fileId || payload.url || '');
      case 'loadDraftBiodata':
        return loadDraftBiodata(payload);
      case 'saveDraftBiodata':
        return saveDraftBiodata(payload);
      case 'submitBiodata':
        return submitBiodata(payload);
      case 'uploadFileToDrive':
        return uploadFileToDrive(payload);
      case 'deleteFileFromDrive':
        return deleteFileFromDrive(payload);
      case 'deletePublicPasFoto':
        return deletePublicPasFoto(payload);
      case 'login':
        return loginUser(payload);
      case 'logout':
        return logoutUser(payload.token);
      case 'verifySession':
        return verifySessionEndpoint(payload.token);
      case 'getAdminBootstrap':
        return getAdminBootstrap(payload.token);
      case 'getStudents':
        return getStudents(payload.token, payload);
      case 'upsertStudent':
        return upsertStudent(payload.token, payload);
      case 'setStudentsActiveStatus':
        return setStudentsActiveStatus(payload.token, payload);
      case 'bulkImportStudents':
        return bulkImportStudents(payload.token, payload);
      case 'deleteStudent':
        return deleteStudent(payload.token, payload);
      case 'getTeachers':
        return getTeachers(payload.token);
      case 'upsertTeacher':
        return upsertTeacher(payload.token, payload);
      case 'bulkImportTeachers':
        return bulkImportTeachers(payload.token, payload);
      case 'deleteTeacher':
        return deleteTeacher(payload.token, payload);
      case 'getMajors':
        return getMajors(payload.token);
      case 'upsertMajor':
        return upsertMajor(payload.token, payload);
      case 'bulkImportMajors':
        return bulkImportMajors(payload.token, payload);
      case 'deleteMajor':
        return deleteMajor(payload.token, payload);
      case 'getSubjects':
        return getSubjects(payload.token);
      case 'upsertSubject':
        return upsertSubject(payload.token, payload);
      case 'bulkImportSubjects':
        return bulkImportSubjects(payload.token, payload);
      case 'deleteSubject':
        return deleteSubject(payload.token, payload);
      case 'getJournals':
        return getJournals(payload.token, payload);
      case 'saveJournal':
        return saveJournal(payload.token, payload);
      case 'deleteJournal':
        return deleteJournal(payload.token, payload);
      case 'getAttendanceSession':
        return getAttendanceSession(payload.token, payload);
      case 'saveAttendanceSession':
        return saveAttendanceSession(payload.token, payload);
      case 'deleteAttendanceSession':
        return deleteAttendanceSession(payload.token, payload);
      case 'getAttendanceRecap':
        return getAttendanceRecap(payload.token, payload);
      case 'getIncidents':
        return getIncidents(payload.token, payload);
      case 'saveIncident':
        return saveIncident(payload.token, payload);
      case 'updateIncidentStatus':
        return updateIncidentStatus(payload.token, payload);
      case 'deleteIncident':
        return deleteIncident(payload.token, payload);
      case 'getBiodataList':
        return getBiodataList(payload.token, payload);
      case 'getBiodataDetail':
        return getBiodataDetail(payload.token, payload);
      case 'reopenBiodata':
        return reopenBiodata(payload.token, payload);
      case 'updateBiodataAdmin':
        return updateBiodataAdmin(payload.token, payload);
      case 'deleteBiodata':
        return deleteBiodata(payload.token, payload);
      case 'getSettings':
        return getSettingsEndpoint(payload.token);
      case 'saveSettings':
        return saveSettings(payload.token, payload);
      case 'getUsers':
        return getUsers(payload.token);
      case 'upsertUser':
        return upsertUser(payload.token, payload);
      case 'deleteUser':
        return deleteUser(payload.token, payload);
      case 'updateProfile':
        return updateProfile(payload.token, payload);
      case 'clearCache':
        return clearServerCache(payload.token);
      case 'resetDataExceptAdmin':
        return resetDataExceptAdmin(payload.token, payload);
      case 'getGuruWaliList':
        return getGuruWaliList(payload.token, payload);
      case 'saveGuruWaliBatch':
        return saveGuruWaliBatch(payload.token, payload);
      case 'updateGuruWaliRow':
        return updateGuruWaliRow(payload.token, payload);
      case 'deleteGuruWaliRow':
        return deleteGuruWaliRow(payload.token, payload);
      case 'bulkImportGuruWali':
        return bulkImportGuruWali(payload.token, payload);
      case 'syncGuruWaliFromWaliKelas':
        return syncGuruWaliFromWaliKelas(payload.token);
      case 'getKegiatanGuruWali':
        return getKegiatanGuruWali(payload.token, payload);
      case 'saveKegiatanGuruWali':
        return saveKegiatanGuruWali(payload.token, payload);
      case 'deleteKegiatanGuruWali':
        return deleteKegiatanGuruWali(payload.token, payload);
      default:
        return { ok: false, error: 'Action tidak dikenali: ' + action };
    }
  } catch (err) {
    return { ok: false, error: err && err.message ? err.message : String(err) };
  }
}

/* ==================== CONCURRENCY & CACHE ==================== */

function withScriptLock_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) {
    throw new Error('Server sedang sibuk memproses antrean. Silakan coba lagi dalam beberapa detik.');
  }
  try {
    return fn();
  } finally {
    try { SpreadsheetApp.flush(); } catch (e) {}
    lock.releaseLock();
  }
}

function getDataVersion_() {
  var props = PropertiesService.getScriptProperties();
  var v = props.getProperty('DATA_VERSION');
  if (!v) {
    v = String(Date.now());
    props.setProperty('DATA_VERSION', v);
  }
  return v;
}

function bumpDataVersion_(keysToClear) {
  var v = String(Date.now());
  PropertiesService.getScriptProperties().setProperty('DATA_VERSION', v);
  try {
    var cache = CacheService.getScriptCache();
    var allKeys = ['PUB_BOOT', 'SETTINGS_MAP'];
    Object.keys(SHEETS).forEach(function (k) {
      allKeys.push('ROWCACHE_' + SHEETS[k]);
    });
    if (keysToClear && keysToClear.length) {
      allKeys = allKeys.concat(keysToClear);
    }
    cache.removeAll(allKeys);
  } catch (e) {}
  return v;
}

function readSheetCached_(sheetName) {
  var key = 'ROWCACHE_' + sheetName;
  var cached = cacheGetJson_(key);
  if (cached && Array.isArray(cached) && cached.length > 0) return cached;
  var rows = readSheetRows_(sheetName);
  if (rows.length > 0) cachePutJson_(key, rows, CONFIG.CACHE_TTL_SEC);
  return rows;
}

function cacheGetJson_(key) {
  try {
    var raw = CacheService.getScriptCache().get(key);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function cachePutJson_(key, obj, ttl) {
  try {
    var raw = JSON.stringify(obj);
    if (raw.length < 95000) {
      CacheService.getScriptCache().put(key, raw, ttl || CONFIG.CACHE_TTL_SEC);
    }
  } catch (e) {}
}

/* ==================== SHEET HELPERS ==================== */

function padNisn10_(val) {
  var s = String(val || '').trim();
  if (!s) return '';
  if (/^\d+$/.test(s) && s.length < 10) {
    while (s.length < 10) s = '0' + s;
  }
  return s;
}

function normalizeGender_(val) {
  var s = String(val || '').trim().toUpperCase();
  if (s === 'L' || s === 'LAKI-LAKI' || s === 'LAKI' || s === 'PRIA') return 'Laki-laki';
  if (s === 'P' || s === 'PEREMPUAN' || s === 'WANITA') return 'Perempuan';
  return String(val || '').trim();
}

function getAllKelasList_() {
  var students = readSheetCached_(SHEETS.MURID);
  var teachers = readSheetCached_(SHEETS.GURU);
  var gwRows = readSheetCached_(SHEETS.GURU_WALI);
  var map = {};
  students.forEach(function (s) {
    if (s.Kelas && String(s.StatusAktif || 'AKTIF').toUpperCase() !== 'NONAKTIF') {
      map[String(s.Kelas).trim()] = true;
    }
  });
  teachers.forEach(function (t) {
    if (t.WaliKelas && String(t.StatusAktif || 'AKTIF').toUpperCase() !== 'NONAKTIF') {
      map[String(t.WaliKelas).trim()] = true;
    }
  });
  gwRows.forEach(function (g) {
    if (g.Kelas && String(g.StatusAktif || 'AKTIF').toUpperCase() !== 'NONAKTIF') {
      map[String(g.Kelas).trim()] = true;
    }
  });
  return Object.keys(map).sort();
}

function getLockedKelas_(user) {
  if (user && user.role === 'Wali Kelas' && user.waliKelas) {
    return String(user.waliKelas).trim();
  }
  return '';
}

function assertKelasAllowed_(user, targetKelas) {
  var locked = getLockedKelas_(user);
  if (locked && targetKelas && String(targetKelas).trim() !== locked) {
    throw new Error('FORBIDDEN: Anda hanya memiliki akses untuk kelas ' + locked + '.');
  }
}

function normalizeYesNo_(val) {
  return String(val || '').trim().toUpperCase() === 'YA' ? 'YA' : 'TIDAK';
}

function invalidateUserSessionsCache_(userId) {
  if (!userId) return;
  try {
    var cache = CacheService.getScriptCache();
    var sessions = readSheetRows_(SHEETS.SESSIONS);
    sessions.forEach(function (s) {
      if (s.UserID === userId && s.Token) {
        try { cache.remove('SESS_' + s.Token); } catch (e) {}
      }
    });
  } catch (e) {}
}

function isUserGuruWaliMentee_(user, muridId, kelas, namaMurid) {
  if (!user) return false;
  if (user.role !== 'Admin' && normalizeYesNo_(user.guruWali) !== 'YA') return false;
  var gwRows = readSheetCached_(SHEETS.GURU_WALI);
  var kStr = String(kelas || '').trim();
  var nStr = String(namaMurid || '').trim().toLowerCase();
  for (var i = 0; i < gwRows.length; i++) {
    var gw = gwRows[i];
    if (String(gw.StatusAktif || 'AKTIF').toUpperCase() === 'NONAKTIF') continue;
    if (user.role !== 'Admin' && !isSameTeacherUser_(gw, user)) continue;
    if (muridId && gw.MuridID && gw.MuridID === muridId) return true;
    if (kStr && nStr && String(gw.Kelas || '').trim() === kStr && String(gw.NamaMurid || '').trim().toLowerCase() === nStr) return true;
  }
  return false;
}

function assertBiodataAccessAllowed_(user, bioRecord) {
  if (!bioRecord) return;
  if (isUserGuruWaliMentee_(user, bioRecord.MuridID, bioRecord.Kelas, bioRecord.NamaLengkap)) return;
  assertKelasAllowed_(user, bioRecord.Kelas);
}

function trashDriveFilesFromBuktiJson_(buktiJson) {
  if (!buktiJson) return;
  try {
    var arr = typeof buktiJson === 'string' ? JSON.parse(buktiJson) : buktiJson;
    if (!Array.isArray(arr)) return;
    var settings = getSettingsMap_();
    var rootFolderId = settings.UPLOAD_FOLDER_ID || CONFIG.UPLOAD_FOLDER_ID;
    arr.forEach(function (item) {
      var fid = extractDriveFileId_((item && (item.fileId || item.url)) || '');
      if (!fid) return;
      try {
        var f = DriveApp.getFileById(fid);
        if (isFileInsideUploadFolder_(f, rootFolderId, 0)) f.setTrashed(true);
      } catch (e) {}
    });
  } catch (e) {}
}

function sanitizeCellForSheet_(val, isTextCol) {
  if (val === null || val === undefined) return '';
  var s = String(val);
  if (/^[=+\-@\t\r]/.test(s)) {
    return "'" + s;
  }
  if (isTextCol && s !== '') {
    return "'" + s;
  }
  return val;
}

function unsanitizeCell_(val) {
  if (val === null || val === undefined) return '';
  if (val instanceof Date) {
    return Utilities.formatDate(val, 'Asia/Makassar', 'yyyy-MM-dd');
  }
  var s = String(val);
  if (s.charAt(0) === "'") {
    return s.substring(1);
  }
  return s;
}

var SHEET_HDR_CACHE_ = {};

function ensureSheet_(ss, name) {
  var sh = ss.getSheetByName(name);
  var headers = HEADERS[name];
  if (!sh) {
    sh = ss.insertSheet(name);
    if (headers && headers.length) {
      sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
      sh.setFrozenRows(1);
      SHEET_HDR_CACHE_[name] = headers.slice();
    }
  } else if (sh.getLastRow() === 0 && headers && headers.length) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
    SHEET_HDR_CACHE_[name] = headers.slice();
  } else if (headers && headers.length) {
    var existingCols = sh.getLastColumn();
    var curHeaders = existingCols > 0
      ? sh.getRange(1, 1, 1, existingCols).getValues()[0].map(function (h) { return String(h || '').trim(); })
      : [];
    var curMap = {};
    curHeaders.forEach(function (h) { if (h) curMap[h] = true; });
    var missing = [];
    for (var i = 0; i < headers.length; i++) {
      if (!curMap[headers[i]]) missing.push(headers[i]);
    }
    if (missing.length) {
      sh.getRange(1, existingCols + 1, 1, missing.length).setValues([missing]).setFontWeight('bold');
      curHeaders = curHeaders.concat(missing);
    }
    SHEET_HDR_CACHE_[name] = curHeaders;
  }
  return sh;
}

function getSheetActualHeaders_(sheetName) {
  if (SHEET_HDR_CACHE_[sheetName] && SHEET_HDR_CACHE_[sheetName].length) {
    return SHEET_HDR_CACHE_[sheetName];
  }
  var ss = getSpreadsheet_();
  var sh = ensureSheet_(ss, sheetName);
  if (SHEET_HDR_CACHE_[sheetName] && SHEET_HDR_CACHE_[sheetName].length) {
    return SHEET_HDR_CACHE_[sheetName];
  }
  return HEADERS[sheetName] || [];
}

function readSheetRows_(sheetName) {
  var ss = getSpreadsheet_();
  var sh = ensureSheet_(ss, sheetName);
  var lastRow = sh.getLastRow();
  var lastCol = sh.getLastColumn();
  if (lastRow < 2 || lastCol < 1) return [];
  var values = sh.getRange(1, 1, lastRow, lastCol).getValues();
  var hdr = values[0];
  var rows = [];
  for (var r = 1; r < values.length; r++) {
    var rowObj = { _rowIndex: r + 1 };
    var empty = true;
    for (var c = 0; c < hdr.length; c++) {
      var key = String(hdr[c] || '').trim();
      if (!key) continue;
      var v = unsanitizeCell_(values[r][c]);
      if (v !== '') empty = false;
      rowObj[key] = v;
    }
    if (!empty) rows.push(rowObj);
  }
  return rows;
}

function buildRowArray_(sheetName, obj) {
  var hdr = getSheetActualHeaders_(sheetName);
  var textCols = TEXT_COLUMNS[sheetName] || [];
  var arr = [];
  for (var i = 0; i < hdr.length; i++) {
    var col = String(hdr[i] || '').trim();
    if (!col) {
      arr.push('');
      continue;
    }
    var isText = textCols.indexOf(col) !== -1;
    arr.push(sanitizeCellForSheet_(obj[col] !== undefined ? obj[col] : '', isText));
  }
  return arr;
}

function appendSheetRow_(sheetName, obj) {
  var ss = getSpreadsheet_();
  var sh = ensureSheet_(ss, sheetName);
  var arr = buildRowArray_(sheetName, obj);
  sh.appendRow(arr);
}

function updateSheetRow_(sheetName, rowIndex, obj) {
  var ss = getSpreadsheet_();
  var sh = ensureSheet_(ss, sheetName);
  var arr = buildRowArray_(sheetName, obj);
  sh.getRange(rowIndex, 1, 1, arr.length).setValues([arr]);
}

function repairCorruptedUsersRows_() {
  var rows = readSheetRows_(SHEETS.USERS);
  var fixed = 0;
  rows.forEach(function (u) {
    var st = String(u.Status || '').trim().toUpperCase();
    var cAt = String(u.CreatedAt || '').trim().toUpperCase();
    var lLog = String(u.LastLogin || '').trim().toUpperCase();
    if (st !== 'AKTIF' && st !== 'NONAKTIF') {
      var realStatus = (cAt === 'AKTIF' || cAt === 'NONAKTIF')
        ? cAt
        : ((lLog === 'AKTIF' || lLog === 'NONAKTIF') ? lLog : 'AKTIF');
      var realTtd = (String(u.Status || '').indexOf('data:image/') === 0) ? u.Status : (String(u.TtdDataUrl || '').indexOf('data:image/') === 0 ? u.TtdDataUrl : '');
      var realCreatedAt = (lLog !== 'AKTIF' && lLog !== 'NONAKTIF' && String(u.LastLogin || '').indexOf('T') !== -1)
        ? u.LastLogin
        : (String(u.CreatedAt || '').indexOf('T') !== -1 ? u.CreatedAt : nowIso_());
      var realLastLogin = (String(u.TtdDataUrl || '').indexOf('data:image/') !== 0 && String(u.TtdDataUrl || '').indexOf('T') !== -1)
        ? u.TtdDataUrl
        : '';
      u.Status = realStatus;
      u.CreatedAt = realCreatedAt;
      u.LastLogin = realLastLogin;
      u.TtdDataUrl = realTtd;
      updateSheetRow_(SHEETS.USERS, u._rowIndex, u);
      fixed++;
    } else if (String(u.Status || '').trim() !== u.Status) {
      u.Status = st;
      updateSheetRow_(SHEETS.USERS, u._rowIndex, u);
      fixed++;
    }
  });
  return fixed;
}

function repairCorruptedBiodataRows_() {
  var rows = readSheetRows_(SHEETS.BIODATA);
  var fixed = 0;
  rows.forEach(function (b) {
    var st = String(b.Status || '').trim().toUpperCase();
    var td = String(b.TokenDraf || '').trim().toUpperCase();
    if (st !== 'FINAL' && st !== 'DRAF' && (td === 'FINAL' || td === 'DRAF')) {
      var realTtd = String(b.Status || '').indexOf('data:image/') === 0 ? b.Status : (b.TtdDataUrl || '');
      b.TtdDataUrl = realTtd;
      b.Status = td;
      b.TokenDraf = b.KodeDraf || '';
      b.KodeDraf = b.CreatedAt || generateRandomCode_(6);
      b.CreatedAt = b.UpdatedAt || nowIso_();
      b.UpdatedAt = b.SubmittedAt || nowIso_();
      b.SubmittedAt = td === 'FINAL' ? b.UpdatedAt : '';
      updateSheetRow_(SHEETS.BIODATA, b._rowIndex, b);
      fixed++;
    }
  });
  return fixed;
}

function normalizeStudentHeaderAlias_(rawHeader) {
  var h = String(rawHeader || '').trim();
  if (!h) return '';
  var low = h.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (low === 'muridid' || low === 'idmurid' || low === 'idsiswa' || low === 'id') return 'MuridID';
  if (low === 'nisn' || low === 'nonisn') return 'NISN';
  if (low === 'nis' || low === 'nonis' || low === 'noinduk') return 'NIS';
  if (low === 'nama' || low === 'namamurid' || low === 'namalengkap' || low === 'namasiswa') return 'Nama';
  if (low === 'jeniskelamin' || low === 'jk' || low === 'kelamin' || low === 'gender' || low === 'lp') return 'JenisKelamin';
  if (low === 'kelas' || low === 'rombel' || low === 'kelasrombel') return 'Kelas';
  if (low === 'statusaktif' || low === 'status') return 'StatusAktif';
  if (low === 'updatedat') return 'UpdatedAt';
  return h;
}

function ensureStudentsSheetAndHeal_(forceScan) {
  var ss = getSpreadsheet_();
  var sh = ss.getSheetByName(SHEETS.MURID);
  var hasRows = sh && sh.getLastRow() > 1 && sh.getLastColumn() > 0;

  if (!hasRows) {
    var candidateSheets = ss.getSheets();
    for (var si = 0; si < candidateSheets.length; si++) {
      var cand = candidateSheets[si];
      var cName = cand.getName();
      if (cName === SHEETS.MURID) continue;
      if (Object.keys(HEADERS).some(function (k) { return k === cName; })) continue;
      var cLastR = cand.getLastRow();
      var cLastC = cand.getLastColumn();
      if (cLastR < 2 || cLastC < 2) continue;
      var preview = cand.getRange(1, 1, Math.min(3, cLastR), cLastC).getValues();
      var headerRowIdx = -1;
      for (var hr = 0; hr < preview.length; hr++) {
        var mapped = preview[hr].map(normalizeStudentHeaderAlias_);
        if (mapped.indexOf('Nama') !== -1 && (mapped.indexOf('Kelas') !== -1 || mapped.indexOf('NISN') !== -1 || mapped.indexOf('NIS') !== -1)) {
          headerRowIdx = hr;
          break;
        }
      }
      if (headerRowIdx !== -1) {
        var rawAll = cand.getRange(1, 1, cLastR, cLastC).getValues();
        var colHdrs = rawAll[headerRowIdx].map(normalizeStudentHeaderAlias_);
        sh = ensureSheet_(ss, SHEETS.MURID);
        var now = nowIso_();
        var toWrite = [];
        for (var r = headerRowIdx + 1; r < rawAll.length; r++) {
          var rec = {};
          for (var c = 0; c < colHdrs.length; c++) {
            if (colHdrs[c]) rec[colHdrs[c]] = unsanitizeCell_(rawAll[r][c]);
          }
          var nama = String(rec.Nama || '').trim();
          var kelas = String(rec.Kelas || '').trim();
          if (!nama) continue;
          toWrite.push(buildRowArray_(SHEETS.MURID, {
            MuridID: rec.MuridID || ('MRD-' + generateRandomCode_(6)),
            NISN: padNisn10_(rec.NISN),
            NIS: String(rec.NIS || '').trim(),
            Nama: nama,
            JenisKelamin: normalizeGender_(rec.JenisKelamin || 'Laki-laki'),
            Kelas: kelas,
            StatusAktif: String(rec.StatusAktif || 'AKTIF').trim().toUpperCase() === 'NONAKTIF' ? 'NONAKTIF' : 'AKTIF',
            UpdatedAt: now
          }));
        }
        if (toWrite.length) {
          sh.getRange(sh.getLastRow() + 1, 1, toWrite.length, toWrite[0].length).setValues(toWrite);
          bumpDataVersion_();
          return toWrite.length;
        }
      }
    }
    sh = ensureSheet_(ss, SHEETS.MURID);
    return 0;
  }

  // Sheet Data_Murid sudah ada datanya: normalkan header alias & lengkapi MuridID/StatusAktif yang kosong
  var lastR = sh.getLastRow();
  var lastC = sh.getLastColumn();
  var allVals = sh.getRange(1, 1, lastR, lastC).getValues();
  var rawHdr = allVals[0];
  var normHdr = rawHdr.map(normalizeStudentHeaderAlias_);
  var changedHdr = false;
  for (var hc = 0; hc < rawHdr.length; hc++) {
    if (String(rawHdr[hc] || '').trim() !== normHdr[hc] && normHdr[hc]) changedHdr = true;
  }
  if (changedHdr) {
    sh.getRange(1, 1, 1, normHdr.length).setValues([normHdr]).setFontWeight('bold');
    SHEET_HDR_CACHE_[SHEETS.MURID] = normHdr;
  }
  sh = ensureSheet_(ss, SHEETS.MURID);
  normHdr = getSheetActualHeaders_(SHEETS.MURID);
  var idxId = normHdr.indexOf('MuridID');
  var idxStatus = normHdr.indexOf('StatusAktif');
  var idxNisn = normHdr.indexOf('NISN');
  var idxJk = normHdr.indexOf('JenisKelamin');
  var idxNama = normHdr.indexOf('Nama');
  var rowChanged = false;
  var fullRange = sh.getRange(1, 1, lastR, normHdr.length);
  var grid = fullRange.getValues();
  for (var ri = 1; ri < grid.length; ri++) {
    var namaCell = idxNama !== -1 ? String(unsanitizeCell_(grid[ri][idxNama]) || '').trim() : '';
    if (!namaCell) continue;
    if (idxId !== -1 && !String(unsanitizeCell_(grid[ri][idxId]) || '').trim()) {
      grid[ri][idxId] = sanitizeCellForSheet_('MRD-' + generateRandomCode_(6), false);
      rowChanged = true;
    }
    if (idxStatus !== -1 && !String(unsanitizeCell_(grid[ri][idxStatus]) || '').trim()) {
      grid[ri][idxStatus] = 'AKTIF';
      rowChanged = true;
    }
    if (idxNisn !== -1) {
      var curNisn = String(unsanitizeCell_(grid[ri][idxNisn]) || '').trim();
      var padN = padNisn10_(curNisn);
      if (curNisn && padN !== curNisn) {
        grid[ri][idxNisn] = sanitizeCellForSheet_(padN, true);
        rowChanged = true;
      }
    }
    if (idxJk !== -1) {
      var curJk = String(unsanitizeCell_(grid[ri][idxJk]) || '').trim();
      var normJk = normalizeGender_(curJk);
      if (curJk && normJk !== curJk) {
        grid[ri][idxJk] = normJk;
        rowChanged = true;
      }
    }
  }
  if (rowChanged) {
    fullRange.setValues(grid);
    bumpDataVersion_();
  }
  return lastR - 1;
}

function autoSyncSchemaAndHeal_(forceRun) {
  var props = PropertiesService.getScriptProperties();
  if (!forceRun && props.getProperty('SCHEMA_VERSION') === CONFIG.SCHEMA_VERSION) {
    return false;
  }
  return withScriptLock_(function () {
    if (!forceRun && props.getProperty('SCHEMA_VERSION') === CONFIG.SCHEMA_VERSION) {
      return false;
    }
    var ss = getSpreadsheet_();
    var created = [];
    Object.keys(HEADERS).forEach(function (name) {
      var existed = !!ss.getSheetByName(name);
      ensureSheet_(ss, name);
      if (!existed) created.push(name);
    });
    seedDefaultSettingsIfEmpty_();
    migrateLegacyDefaultSettings_();
    seedDefaultAdminIfEmpty_();
    ensureStudentsSheetAndHeal_(true);
    repairCorruptedUsersRows_();
    repairCorruptedBiodataRows_();
    backfillAllGuruWaliRows_();
    props.setProperty('SCHEMA_VERSION', CONFIG.SCHEMA_VERSION);
    bumpDataVersion_();
    return created;
  });
}

function setupSheets(token) {
  var ss = getSpreadsheet_();
  var usersSheet = ss.getSheetByName(SHEETS.USERS);
  var hasUsers = usersSheet && usersSheet.getLastRow() > 1;
  if (hasUsers) {
    requireRole_(token, ['Admin']);
  }

  var created = autoSyncSchemaAndHeal_(true) || [];
  return {
    ok: true,
    message: 'Setup & sinkronisasi sheet selesai (non-destruktif).',
    createdSheets: created,
    totalSheets: Object.keys(HEADERS).length,
    version: getDataVersion_()
  };
}

function seedDefaultSettingsIfEmpty_() {
  var rows = readSheetRows_(SHEETS.PENGATURAN);
  var existingKeys = {};
  rows.forEach(function (r) { existingKeys[r.Key] = true; });
  var now = nowIso_();
  var defaults = [
    ['NAMA_SEKOLAH', 'SMK Negeri FYJ Channel', 'Nama satuan pendidikan pada kop & PDF'],
    ['ALAMAT_SEKOLAH', 'Jl. Pendidikan No. 1, Indonesia', 'Alamat sekolah pada laporan PDF'],
    ['TELEPON_EMAIL', 'Telp. (021) 555-0199 | info@sekolah.sch.id', 'Kontak resmi sekolah'],
    ['SEMESTER_AKTIF', 'Genap', 'Semester berjalan (Ganjil / Genap)'],
    ['TAHUN_AJARAN_AKTIF', '2025/2026', 'Tahun ajaran berjalan'],
    ['LOGO_FILE_ID', CONFIG.DEFAULT_LOGO_ID, 'Google Drive File ID Logo Sekolah'],
    ['KOP_FILE_ID', CONFIG.DEFAULT_KOP_ID, 'Google Drive File ID Kop Surat'],
    ['TTD_KEPSEK_FILE_ID', CONFIG.DEFAULT_TTD_KEPSEK_ID, 'Google Drive File ID TTD Kepala Sekolah'],
    ['UPLOAD_FOLDER_ID', CONFIG.UPLOAD_FOLDER_ID, 'Google Drive Folder ID penyimpanan foto bukti'],
    ['FORM_PUBLIK_AKTIF', 'YA', 'Status akses form biodata murid publik (YA / TIDAK)'],
    ['VERIFIKASI_DRAF_KETAT', 'YA', 'Wajib verifikasi kode draf / 4 digit NISN saat lanjutkan draf'],
    ['IZINKAN_INPUT_MANUAL_MURID', 'TIDAK', 'Tampilkan opsi input manual nama murid di Form Biodata (YA / TIDAK)'],
    ['KEPALA_SEKOLAH', 'Drs. Kepala Sekolah, M.Pd.', 'Nama Kepala Sekolah untuk penandatanganan laporan'],
    ['NIP_KEPALA_SEKOLAH', '197001011998031001', 'NIP Kepala Sekolah']
  ];
  defaults.forEach(function (item) {
    if (!existingKeys[item[0]]) {
      appendSheetRow_(SHEETS.PENGATURAN, {
        Key: item[0],
        Value: item[1],
        Keterangan: item[2],
        UpdatedAt: now
      });
    }
  });
}

function migrateLegacyDefaultSettings_() {
  var rows = readSheetRows_(SHEETS.PENGATURAN);
  var now = nowIso_();
  rows.forEach(function (r) {
    if (r.Key === 'NAMA_SEKOLAH') {
      var curName = String(r.Value || '').trim();
      if (!curName || curName === 'SMK Negeri Teknologi & Vokasi') {
        r.Value = 'SMK Negeri FYJ Channel';
        r.UpdatedAt = now;
        updateSheetRow_(SHEETS.PENGATURAN, r._rowIndex, r);
      }
    } else if (r.Key === 'TTD_KEPSEK_FILE_ID') {
      var curTtd = String(r.Value || '').trim();
      if (!curTtd || curTtd === '12KTwz7FbhtOq1SOkN0bJP3HEKxu_qkQS') {
        r.Value = CONFIG.DEFAULT_TTD_KEPSEK_ID;
        r.UpdatedAt = now;
        updateSheetRow_(SHEETS.PENGATURAN, r._rowIndex, r);
      }
    }
  });
}

function getSettingsMap_() {
  var cached = cacheGetJson_('SETTINGS_MAP');
  if (cached) {
    if (!cached.TTD_KEPSEK_FILE_ID) cached.TTD_KEPSEK_FILE_ID = CONFIG.DEFAULT_TTD_KEPSEK_ID;
    if (!cached.IZINKAN_INPUT_MANUAL_MURID) cached.IZINKAN_INPUT_MANUAL_MURID = 'TIDAK';
    return cached;
  }
  var rows = readSheetRows_(SHEETS.PENGATURAN);
  if (!rows.length) {
    seedDefaultSettingsIfEmpty_();
    rows = readSheetRows_(SHEETS.PENGATURAN);
  }
  var map = {};
  rows.forEach(function (r) {
    if (r.Key) map[r.Key] = r.Value;
  });
  if (!map.TTD_KEPSEK_FILE_ID) map.TTD_KEPSEK_FILE_ID = CONFIG.DEFAULT_TTD_KEPSEK_ID;
  if (!map.IZINKAN_INPUT_MANUAL_MURID) map.IZINKAN_INPUT_MANUAL_MURID = 'TIDAK';
  cachePutJson_('SETTINGS_MAP', map, CONFIG.CACHE_TTL_SEC);
  return map;
}

/* ==================== AUTH & RBAC ==================== */

function hashPassword_(password, salt) {
  var raw = String(salt) + ':' + String(password);
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw, Utilities.Charset.UTF_8);
  return digest.map(function (b) {
    var v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

function getServerVaultKey_() {
  var props = PropertiesService.getScriptProperties();
  var key = props.getProperty('VAULT_SECRET_V1');
  if (!key) {
    key = Utilities.getUuid() + '-' + Utilities.getUuid();
    props.setProperty('VAULT_SECRET_V1', key);
  }
  return key;
}

function xorVaultBytes_(bytes, salt, secret) {
  var out = [];
  var blockIdx = -1;
  var keyBytes = [];
  for (var i = 0; i < bytes.length; i++) {
    var bIdx = Math.floor(i / 32);
    if (bIdx !== blockIdx) {
      blockIdx = bIdx;
      keyBytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, secret + ':' + String(salt || '') + ':' + bIdx, Utilities.Charset.UTF_8);
    }
    var x = (bytes[i] & 255) ^ (keyBytes[i % 32] & 255);
    out.push(x > 127 ? x - 256 : x);
  }
  return out;
}

function encryptVaultText_(plain, salt) {
  if (plain === null || plain === undefined || plain === '') return '';
  var rawBytes = Utilities.newBlob(String(plain), 'text/plain', 'p.txt').getBytes();
  var encBytes = xorVaultBytes_(rawBytes, salt, getServerVaultKey_());
  return 'v1:' + Utilities.base64Encode(encBytes);
}

function decryptVaultText_(cipher, salt) {
  var s = String(cipher || '').trim();
  if (!s || s.indexOf('v1:') !== 0) return '';
  try {
    var encBytes = Utilities.base64Decode(s.substring(3));
    var decBytes = xorVaultBytes_(encBytes, salt, getServerVaultKey_());
    return Utilities.newBlob(decBytes).getDataAsString('UTF-8');
  } catch (e) {
    return '';
  }
}

function generateRandomCode_(len) {
  var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var out = '';
  for (var i = 0; i < len; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

function seedDefaultAdminIfEmpty_() {
  var users = readSheetRows_(SHEETS.USERS);
  if (users.length > 0) return;
  var salt = Utilities.getUuid().replace(/-/g, '').substring(0, 16);
  var hash = hashPassword_('Admin@2026', salt);
  var now = nowIso_();
  appendSheetRow_(SHEETS.USERS, {
    UserID: 'USR-ADMIN-001',
    Username: 'admin',
    PasswordHash: hash,
    Salt: salt,
    NamaLengkap: 'Administrator Utama',
    Role: 'Admin',
    NIP: '-',
    WaliKelas: '',
    NoWA: '',
    Status: 'AKTIF',
    CreatedAt: now,
    LastLogin: '',
    TtdDataUrl: '',
    PasswordEnc: encryptVaultText_('Admin@2026', salt)
  });
}

function loginUser(payload) {
  var username = String(payload.username || '').trim().toLowerCase();
  var password = String(payload.password || '');
  if (!username || !password) {
    return { ok: false, error: 'Username dan password wajib diisi.' };
  }

  autoSyncSchemaAndHeal_(false);
  seedDefaultAdminIfEmpty_();
  var users = readSheetRows_(SHEETS.USERS);
  var found = null;
  for (var i = 0; i < users.length; i++) {
    if (String(users[i].Username || '').trim().toLowerCase() === username) {
      found = users[i];
      break;
    }
  }
  if (!found) {
    return { ok: false, error: 'Username atau password salah.' };
  }
  var rawStatus = String(found.Status || '').trim().toUpperCase();
  if (rawStatus !== 'AKTIF' && rawStatus !== 'NONAKTIF') {
    // Self-heal baris user bila kolom Status pernah tergeser atau kosong
    repairCorruptedUsersRows_();
    users = readSheetRows_(SHEETS.USERS);
    for (var r = 0; r < users.length; r++) {
      if (String(users[r].Username || '').trim().toLowerCase() === username) {
        found = users[r];
        break;
      }
    }
    rawStatus = String(found.Status || '').trim().toUpperCase();
  }
  if (rawStatus !== 'AKTIF') {
    return { ok: false, error: 'Akun dinonaktifkan. Hubungi Administrator.' };
  }
  var calcHash = hashPassword_(password, found.Salt);
  if (calcHash !== found.PasswordHash) {
    return { ok: false, error: 'Username atau password salah.' };
  }

  return withScriptLock_(function () {
    var token = Utilities.getUuid() + '-' + generateRandomCode_(8);
    var now = new Date();
    var exp = new Date(now.getTime() + CONFIG.SESSION_TTL_HOURS * 3600 * 1000);
    var expIso = Utilities.formatDate(exp, 'Asia/Makassar', "yyyy-MM-dd'T'HH:mm:ssXXX");
    var nowIso = nowIso_();

    appendSheetRow_(SHEETS.SESSIONS, {
      Token: token,
      UserID: found.UserID,
      Username: found.Username,
      NamaLengkap: found.NamaLengkap,
      Role: found.Role,
      WaliKelas: found.WaliKelas || '',
      ExpiresAt: expIso,
      CreatedAt: nowIso
    });

    if (!found.PasswordEnc) {
      found.PasswordEnc = encryptVaultText_(password, found.Salt);
    }
    found.LastLogin = nowIso;
    updateSheetRow_(SHEETS.USERS, found._rowIndex, found);

    var userSafe = {
      userId: found.UserID,
      username: found.Username,
      namaLengkap: found.NamaLengkap,
      role: found.Role,
      nip: found.NIP || '',
      waliKelas: found.WaliKelas || '',
      noWA: found.NoWA || '',
      ttdDataUrl: found.TtdDataUrl || '',
      guruWali: normalizeYesNo_(found.GuruWali)
    };
    cachePutJson_('SESS_' + token, { user: userSafe, expiresAt: exp.getTime() }, 3600);

    return {
      ok: true,
      token: token,
      expiresAt: expIso,
      user: userSafe,
      settings: getSettingsMap_()
    };
  });
}

function resolveSession_(token) {
  if (!token) return null;
  var cached = cacheGetJson_('SESS_' + token);
  if (cached && cached.expiresAt && cached.expiresAt > Date.now()) {
    return cached.user;
  }
  var sessions = readSheetRows_(SHEETS.SESSIONS);
  var nowMs = Date.now();
  for (var i = sessions.length - 1; i >= 0; i--) {
    var s = sessions[i];
    if (s.Token === token) {
      var expMs = new Date(s.ExpiresAt).getTime();
      if (isNaN(expMs) || expMs < nowMs) return null;
      var user = {
        userId: s.UserID,
        username: s.Username,
        namaLengkap: s.NamaLengkap,
        role: s.Role,
        waliKelas: s.WaliKelas || '',
        nip: '',
        noWA: '',
        ttdDataUrl: '',
        guruWali: 'TIDAK'
      };
      var uRows = readSheetRows_(SHEETS.USERS);
      for (var j = 0; j < uRows.length; j++) {
        if (uRows[j].UserID === s.UserID) {
          user.nip = uRows[j].NIP || '';
          user.noWA = uRows[j].NoWA || '';
          user.ttdDataUrl = uRows[j].TtdDataUrl || '';
          user.guruWali = normalizeYesNo_(uRows[j].GuruWali);
          break;
        }
      }
      cachePutJson_('SESS_' + token, { user: user, expiresAt: expMs }, 3600);
      return user;
    }
  }
  return null;
}

function requireAuth_(token) {
  var user = resolveSession_(token);
  if (!user) {
    throw new Error('AUTH_REQUIRED: Sesi berakhir atau belum login.');
  }
  return user;
}

function requireRole_(token, allowedRoles) {
  var user = requireAuth_(token);
  if (allowedRoles && allowedRoles.length && allowedRoles.indexOf(user.role) === -1) {
    throw new Error('FORBIDDEN: Role "' + user.role + '" tidak memiliki akses ke fitur ini.');
  }
  return user;
}

function verifySessionEndpoint(token) {
  var user = resolveSession_(token);
  if (!user) return { ok: false, error: 'Sesi tidak valid' };
  return { ok: true, user: user, settings: getSettingsMap_() };
}

function logoutUser(token) {
  if (!token) return { ok: true };
  try { CacheService.getScriptCache().remove('SESS_' + token); } catch (e) {}
  return withScriptLock_(function () {
    var ss = getSpreadsheet_();
    var sh = ensureSheet_(ss, SHEETS.SESSIONS);
    var rows = readSheetRows_(SHEETS.SESSIONS);
    for (var i = rows.length - 1; i >= 0; i--) {
      if (rows[i].Token === token) {
        sh.deleteRow(rows[i]._rowIndex);
      }
    }
    return { ok: true };
  });
}

/* ==================== PUBLIC BOOTSTRAP & BIODATA ==================== */

function getPublicBootstrap() {
  var cached = cacheGetJson_('PUB_BOOT');
  if (cached && Array.isArray(cached.students) && cached.students.length > 0) return cached;

  var settings = getSettingsMap_();
  var students = readSheetRows_(SHEETS.MURID).filter(function (s) {
    return String(s.StatusAktif || 'AKTIF').toUpperCase() !== 'NONAKTIF';
  });
  if (!students.length) {
    ensureStudentsSheetAndHeal_(true);
    students = readSheetRows_(SHEETS.MURID).filter(function (s) {
      return String(s.StatusAktif || 'AKTIF').toUpperCase() !== 'NONAKTIF';
    });
  }
  var majors = readSheetCached_(SHEETS.JURUSAN).filter(function (m) {
    return String(m.StatusAktif || 'AKTIF').toUpperCase() !== 'NONAKTIF';
  }).map(stripRowMeta_);
  var biodata = readSheetRows_(SHEETS.BIODATA);
  var bioByMurid = {};
  var bioByKelasNama = {};
  biodata.forEach(function (b) {
    var info = {
      status: b.Status || 'DRAF',
      updatedAt: b.UpdatedAt || '',
      hasDraft: b.Status === 'DRAF'
    };
    if (b.MuridID) bioByMurid[b.MuridID] = info;
    if (b.Kelas && b.NamaLengkap) {
      bioByKelasNama[(b.Kelas + '|' + b.NamaLengkap).toLowerCase()] = info;
    }
  });

  var classMap = {};
  var publicStudents = students.map(function (s) {
    if (s.Kelas) classMap[s.Kelas] = true;
    var nisnPad = padNisn10_(s.NISN);
    var bio = bioByMurid[s.MuridID] || bioByKelasNama[(s.Kelas + '|' + s.Nama).toLowerCase()] || null;
    return {
      muridId: s.MuridID,
      nama: s.Nama,
      kelas: s.Kelas,
      jenisKelamin: s.JenisKelamin,
      nisnTail: nisnPad ? nisnPad.slice(-4) : '',
      biodataStatus: bio ? bio.status : 'BELUM'
    };
  });

  var kelasList = Object.keys(classMap).sort();
  var res = {
    ok: true,
    version: getDataVersion_(),
    settings: {
      namaSekolah: settings.NAMA_SEKOLAH || 'SMK Negeri FYJ Channel',
      alamatSekolah: settings.ALAMAT_SEKOLAH || '',
      teleponEmail: settings.TELEPON_EMAIL || '',
      semesterAktif: settings.SEMESTER_AKTIF || 'Genap',
      tahunAjaranAktif: settings.TAHUN_AJARAN_AKTIF || '2025/2026',
      logoFileId: settings.LOGO_FILE_ID || CONFIG.DEFAULT_LOGO_ID,
      kopFileId: settings.KOP_FILE_ID || CONFIG.DEFAULT_KOP_ID,
      formPublikAktif: settings.FORM_PUBLIK_AKTIF || 'YA',
      verifikasiDrafKetat: settings.VERIFIKASI_DRAF_KETAT || 'YA',
      izinkanInputManual: String(settings.IZINKAN_INPUT_MANUAL_MURID || 'TIDAK').toUpperCase() === 'YA' ? 'YA' : 'TIDAK'
    },
    kelasList: kelasList,
    jurusanList: majors,
    students: publicStudents
  };
  cachePutJson_('PUB_BOOT', res, CONFIG.CACHE_TTL_SEC);
  return res;
}

function findStudentRecord_(muridId, kelas, nama) {
  var students = readSheetRows_(SHEETS.MURID);
  for (var i = 0; i < students.length; i++) {
    var s = students[i];
    if (muridId && s.MuridID === muridId) return s;
    if (!muridId && kelas && nama &&
      String(s.Kelas).trim().toLowerCase() === String(kelas).trim().toLowerCase() &&
      String(s.Nama).trim().toLowerCase() === String(nama).trim().toLowerCase()) {
      return s;
    }
  }
  return null;
}

function findBiodataRow_(muridId, kelas, nama) {
  var rows = readSheetRows_(SHEETS.BIODATA);
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (muridId && r.MuridID === muridId) return r;
    if (kelas && nama &&
      String(r.Kelas).trim().toLowerCase() === String(kelas).trim().toLowerCase() &&
      String(r.NamaLengkap).trim().toLowerCase() === String(nama).trim().toLowerCase()) {
      return r;
    }
  }
  return null;
}

function loadDraftBiodata(payload) {
  var kelas = String(payload.kelas || '').trim();
  var nama = String(payload.nama || '').trim();
  var muridId = String(payload.muridId || '').trim();
  var tokenDraf = String(payload.tokenDraf || '').trim();
  var kodeDraf = String(payload.kodeDraf || '').trim().toUpperCase();
  var nisnTail = String(payload.nisnTail || '').trim();

  var student = findStudentRecord_(muridId, kelas, nama);
  var existing = findBiodataRow_(student ? student.MuridID : muridId, kelas, nama);
  var gwFallback = findGuruWaliContactForStudent_(student ? student.MuridID : muridId, student ? student.NISN : '', student ? student.Kelas : kelas, student ? student.Nama : nama);

  if (!existing) {
    return {
      ok: true,
      found: false,
      prefill: student ? {
        MuridID: student.MuridID,
        Kelas: student.Kelas,
        NamaLengkap: student.Nama,
        NISN: padNisn10_(student.NISN || ''),
        NIS: student.NIS || '',
        JenisKelamin: normalizeGender_((gwFallback && gwFallback.JenisKelamin) || student.JenisKelamin || ''),
        NoWA: (gwFallback && gwFallback.NoWAMurid) || '',
        NamaAyah: (gwFallback && gwFallback.NamaOrtu) || '',
        NoHPOrtu: (gwFallback && gwFallback.KontakOrtu) || ''
      } : null
    };
  }

  var settings = getSettingsMap_();
  var strict = String(settings.VERIFIKASI_DRAF_KETAT || 'YA').toUpperCase() === 'YA';
  var tokenMatch = tokenDraf && existing.TokenDraf && tokenDraf === existing.TokenDraf;
  var kodeMatch = kodeDraf && existing.KodeDraf && kodeDraf === String(existing.KodeDraf).toUpperCase();
  var nisnSource = existing.NISN || (student ? student.NISN : '');
  var nisnMatch = nisnTail && nisnSource && nisnSource.slice(-4) === nisnTail;

  if (strict && !(tokenMatch || kodeMatch || nisnMatch)) {
    return {
      ok: true,
      found: true,
      requiresVerification: true,
      status: existing.Status,
      updatedAt: existing.UpdatedAt,
      message: 'Biodata/draf sudah ada di server. Masukkan Kode Draf atau 4 digit terakhir NISN untuk membukanya secara aman.'
    };
  }

  var bioOut = stripRowMeta_(existing);
  if (gwFallback) {
    if (!bioOut.JenisKelamin && gwFallback.JenisKelamin) bioOut.JenisKelamin = normalizeGender_(gwFallback.JenisKelamin);
    if (!bioOut.NoWA && gwFallback.NoWAMurid) bioOut.NoWA = gwFallback.NoWAMurid;
    if (!bioOut.NamaAyah && !bioOut.NamaIbu && !bioOut.NamaWali && gwFallback.NamaOrtu) bioOut.NamaAyah = gwFallback.NamaOrtu;
    if (!bioOut.NoHPOrtu && gwFallback.KontakOrtu) bioOut.NoHPOrtu = gwFallback.KontakOrtu;
  }

  return {
    ok: true,
    found: true,
    requiresVerification: false,
    biodata: bioOut
  };
}

function saveDraftBiodata(payload) {
  return upsertBiodataInternal_(payload, 'DRAF');
}

function submitBiodata(payload) {
  return upsertBiodataInternal_(payload, 'FINAL');
}

function upsertBiodataInternal_(payload, statusTarget) {
  var settings = getSettingsMap_();
  if (String(settings.FORM_PUBLIK_AKTIF || 'YA').toUpperCase() !== 'YA' && !payload.adminToken) {
    return { ok: false, error: 'Pengisian form publik sedang ditutup oleh Admin.' };
  }
  var data = payload.data || payload;
  var kelas = String(data.Kelas || '').trim();
  var nama = String(data.NamaLengkap || '').trim();
  if (!kelas || !nama) {
    return { ok: false, error: 'Kelas dan Nama Lengkap wajib diisi.' };
  }

  return withScriptLock_(function () {
    var student = findStudentRecord_(data.MuridID, kelas, nama);
    if (!student && !payload.adminToken && String(settings.IZINKAN_INPUT_MANUAL_MURID || 'TIDAK').toUpperCase() !== 'YA') {
      return { ok: false, error: 'Input manual nama murid dinonaktifkan oleh Admin untuk mencegah data ganda. Pilih Kelas dan Nama Murid dari daftar.' };
    }
    var muridId = student ? student.MuridID : (data.MuridID || ('MRD-' + generateRandomCode_(6)));
    var existing = findBiodataRow_(muridId, kelas, nama);
    var now = nowIso_();

    var record = {};
    HEADERS.Biodata_Murid.forEach(function (col) {
      if (data[col] !== undefined) {
        record[col] = data[col];
      } else if (existing && existing[col] !== undefined) {
        record[col] = existing[col];
      } else {
        record[col] = '';
      }
    });

    record.BiodataID = existing ? existing.BiodataID : ('BIO-' + Utilities.getUuid().substring(0, 8).toUpperCase());
    record.MuridID = muridId;
    record.Kelas = kelas;
    record.NamaLengkap = nama;
    record.NISN = padNisn10_(record.NISN);
    record.JenisKelamin = normalizeGender_(record.JenisKelamin);
    record.Status = statusTarget;
    record.TokenDraf = data.TokenDraf || (existing && existing.TokenDraf) || Utilities.getUuid();
    record.KodeDraf = (existing && existing.KodeDraf) || generateRandomCode_(6);
    record.CreatedAt = (existing && existing.CreatedAt) || now;
    record.UpdatedAt = now;
    record.SubmittedAt = statusTarget === 'FINAL' ? now : (existing ? existing.SubmittedAt : '');

    if (existing) {
      updateSheetRow_(SHEETS.BIODATA, existing._rowIndex, record);
    } else {
      appendSheetRow_(SHEETS.BIODATA, record);
    }

    // Sinkronkan perubahan data murid kembali ke sheet Data_Murid
    if (student) {
      var updatedStudent = {
        MuridID: student.MuridID,
        NISN: record.NISN || padNisn10_(student.NISN),
        NIS: record.NIS || student.NIS || '',
        Nama: record.NamaLengkap || student.Nama,
        JenisKelamin: record.JenisKelamin || student.JenisKelamin || 'Laki-laki',
        Kelas: record.Kelas || student.Kelas,
        StatusAktif: student.StatusAktif || 'AKTIF',
        UpdatedAt: now
      };
      updateSheetRow_(SHEETS.MURID, student._rowIndex, updatedStudent);
    } else {
      appendSheetRow_(SHEETS.MURID, {
        MuridID: muridId,
        NISN: record.NISN || '',
        NIS: record.NIS || '',
        Nama: record.NamaLengkap,
        JenisKelamin: record.JenisKelamin || 'Laki-laki',
        Kelas: record.Kelas,
        StatusAktif: 'AKTIF',
        UpdatedAt: now
      });
    }

    syncGuruWaliFromBiodataRecord_(record, student);
    bumpDataVersion_();
    return {
      ok: true,
      status: statusTarget,
      kodeDraf: record.KodeDraf,
      tokenDraf: record.TokenDraf,
      biodata: record
    };
  });
}

/* ==================== DRIVE UPLOAD & ASSET PROXY ==================== */

function uploadFileToDrive(payload) {
  var base64 = String(payload.base64 || '');
  var fileName = String(payload.fileName || ('upload_' + Date.now() + '.jpg')).replace(/[^a-zA-Z0-9._-]/g, '_');
  var mimeType = String(payload.mimeType || 'image/jpeg').toLowerCase();
  var subFolderName = String(payload.subFolder || 'PasFoto').trim();
  if (!base64) return { ok: false, error: 'Data file kosong.' };

  var allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowedMimes.indexOf(mimeType) === -1) {
    return { ok: false, error: 'Hanya file gambar (JPG, PNG, WEBP) yang diizinkan.' };
  }

  // Keamanan: unggahan publik tanpa login hanya diizinkan ke folder PasFoto
  if (subFolderName !== 'PasFoto') {
    requireRole_(payload.token, ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL']);
  }

  if (base64.indexOf(',') !== -1) {
    base64 = base64.split(',')[1];
  }
  if (base64.length > 3500000) {
    return { ok: false, error: 'Ukuran foto terlalu besar (maks ~2.5 MB setelah kompresi).' };
  }

  var settings = getSettingsMap_();
  var rootFolderId = settings.UPLOAD_FOLDER_ID || CONFIG.UPLOAD_FOLDER_ID;
  var rootFolder = DriveApp.getFolderById(rootFolderId);

  var targetFolder = rootFolder;
  if (subFolderName) {
    var cache = CacheService.getScriptCache();
    var subKey = 'SUBFOLDER_' + rootFolderId + '_' + subFolderName;
    var cachedSubId = cache.get(subKey);
    if (cachedSubId) {
      try {
        targetFolder = DriveApp.getFolderById(cachedSubId);
      } catch (e) {
        cachedSubId = null;
      }
    }
    if (!cachedSubId) {
      var iter = rootFolder.getFoldersByName(subFolderName);
      targetFolder = iter.hasNext() ? iter.next() : rootFolder.createFolder(subFolderName);
      try { cache.put(subKey, targetFolder.getId(), 21600); } catch (e) {}
    }
  }

  var bytes = Utilities.base64Decode(base64);
  var blob = Utilities.newBlob(bytes, mimeType, fileName);
  var file = targetFolder.createFile(blob);
  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (e) {}

  var fileId = file.getId();
  return {
    ok: true,
    fileId: fileId,
    fileName: file.getName(),
    url: 'https://drive.google.com/file/d/' + fileId + '/view?usp=sharing',
    thumbnailUrl: 'https://lh3.googleusercontent.com/d/' + fileId + '=w800'
  };
}

function isFileInsideUploadFolder_(file, rootFolderId, depth) {
  depth = depth || 0;
  if (depth > 5) return false;
  var cache = CacheService.getScriptCache();
  try {
    var fid = file.getId();
    if (depth > 0 && fid === rootFolderId) return true;
    var cKey = 'IN_UP_' + rootFolderId + '_' + fid;
    if (depth > 0) {
      var cached = cache.get(cKey);
      if (cached === '1') return true;
      if (cached === '0') return false;
    }
    var parents = file.getParents();
    while (parents.hasNext()) {
      var p = parents.next();
      var pid = p.getId();
      if (pid === rootFolderId || isFileInsideUploadFolder_(p, rootFolderId, depth + 1)) {
        if (depth > 0) { try { cache.put(cKey, '1', 21600); } catch (e) {} }
        return true;
      }
    }
    if (depth > 0) { try { cache.put(cKey, '0', 3600); } catch (e) {} }
  } catch (e) {}
  return false;
}

function isFileDirectlyInNamedSubfolder_(file, rootFolderId, folderName) {
  try {
    var parents = file.getParents();
    while (parents.hasNext()) {
      var p = parents.next();
      if (p.getName() === folderName && isFileInsideUploadFolder_(p, rootFolderId, 0)) {
        return true;
      }
    }
  } catch (e) {}
  return false;
}

function deleteFileFromDrive(payload) {
  requireRole_(payload.token, ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL']);
  var fileId = extractDriveFileId_(payload.fileId || payload.url || '');
  if (!fileId) return { ok: false, error: 'File ID Drive tidak valid.' };

  var settings = getSettingsMap_();
  var rootFolderId = settings.UPLOAD_FOLDER_ID || CONFIG.UPLOAD_FOLDER_ID;
  try {
    var file = DriveApp.getFileById(fileId);
    if (!isFileInsideUploadFolder_(file, rootFolderId, 0)) {
      return { ok: false, error: 'File berada di luar folder bukti sekolah dan tidak boleh dihapus.' };
    }
    file.setTrashed(true);
    return { ok: true, trashed: true, fileId: fileId };
  } catch (err) {
    return { ok: false, error: 'Gagal menghapus file di Drive: ' + err.message };
  }
}

function deletePublicPasFoto(payload) {
  var fileId = extractDriveFileId_(payload.fileId || payload.url || '');
  if (!fileId) return { ok: false, error: 'File ID PasFoto tidak valid.' };
  var settings = getSettingsMap_();
  var rootFolderId = settings.UPLOAD_FOLDER_ID || CONFIG.UPLOAD_FOLDER_ID;
  try {
    var file = DriveApp.getFileById(fileId);
    if (!isFileDirectlyInNamedSubfolder_(file, rootFolderId, 'PasFoto')) {
      return { ok: false, error: 'Hanya file di dalam folder PasFoto yang dapat dihapus dari form publik.' };
    }
    file.setTrashed(true);
    return { ok: true, trashed: true, fileId: fileId };
  } catch (err) {
    return { ok: false, error: 'Gagal menghapus PasFoto di Drive: ' + err.message };
  }
}

function extractDriveFileId_(input) {
  var s = String(input || '').trim();
  if (!s) return '';
  var m = s.match(/\/d\/([a-zA-Z0-9_-]{10,})/) || s.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (m && m[1]) return m[1];
  if (/^[a-zA-Z0-9_-]{15,}$/.test(s)) return s;
  return '';
}

function getAssetDataUrl(fileIdOrUrl) {
  var fileId = extractDriveFileId_(fileIdOrUrl);
  if (!fileId) return { ok: false, error: 'File ID Drive tidak valid.' };
  var cacheKey = 'ASSET_' + fileId;
  var cached = cacheGetJson_(cacheKey);
  if (cached) return cached;

  try {
    var file = DriveApp.getFileById(fileId);
    var blob = file.getBlob();
    var bytes = blob.getBytes();
    if (bytes.length > 750000) {
      var thumbResp = UrlFetchApp.fetch('https://drive.google.com/thumbnail?id=' + fileId + '&sz=w1000', {
        headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
        muteHttpExceptions: true
      });
      if (thumbResp.getResponseCode() === 200) {
        blob = thumbResp.getBlob();
        bytes = blob.getBytes();
      }
    }
    var mime = blob.getContentType() || 'image/png';
    var dataUrl = 'data:' + mime + ';base64,' + Utilities.base64Encode(bytes);
    var res = { ok: true, fileId: fileId, mimeType: mime, dataUrl: dataUrl };
    cachePutJson_(cacheKey, res, 3600);
    return res;
  } catch (err) {
    return { ok: false, error: 'Gagal memuat aset Drive (' + fileId + '): ' + err.message };
  }
}

/* ==================== ADMIN BOOTSTRAP ==================== */

function getAdminBootstrap(token) {
  var user = requireAuth_(token);
  var lockedKelas = getLockedKelas_(user);
  var settings = getSettingsMap_();
  var students = readSheetCached_(SHEETS.MURID);
  var teachers = readSheetCached_(SHEETS.GURU);
  var subjects = readSheetCached_(SHEETS.MAPEL);
  var isAdmin = (user.role === 'Admin');
  var isGuruWaliEnabled = isAdmin || (normalizeYesNo_(user.guruWali) === 'YA');
  var allBiodata = readSheetCached_(SHEETS.BIODATA);
  var gwRowsAll = readSheetCached_(SHEETS.GURU_WALI);
  var biodata = allBiodata;
  var absBukti = readSheetCached_(SHEETS.ABSENSI_BUKTI);
  var absRows = readSheetRows_(SHEETS.ABSENSI);
  var incidents = readSheetCached_(SHEETS.KEJADIAN);

  if (lockedKelas) {
    students = students.filter(function (s) { return s.Kelas === lockedKelas; });
    biodata = biodata.filter(function (b) { return b.Kelas === lockedKelas; });
    absBukti = absBukti.filter(function (a) { return a.Kelas === lockedKelas; });
    absRows = absRows.filter(function (r) { return r.Kelas === lockedKelas; });
    incidents = incidents.filter(function (i) { return i.Kelas === lockedKelas; });
  }

  var classMap = {};
  if (lockedKelas) {
    classMap[lockedKelas] = true;
  } else {
    students.forEach(function (s) { if (s.Kelas) classMap[s.Kelas] = true; });
    teachers.forEach(function (t) { if (t.WaliKelas) classMap[t.WaliKelas] = true; });
  }
  var kelasList = Object.keys(classMap).sort();

  var bioFinal = 0;
  var bioDraf = 0;
  var bioByClass = {};
  biodata.forEach(function (b) {
    if (!bioByClass[b.Kelas]) bioByClass[b.Kelas] = { final: 0, draf: 0 };
    if (b.Status === 'FINAL') { bioFinal++; bioByClass[b.Kelas].final++; }
    else { bioDraf++; bioByClass[b.Kelas].draf++; }
  });

  var today = todayYmd_();
  var todaySessions = absBukti.filter(function (a) { return a.Tanggal === today; });
  var todayH = 0, todayS = 0, todayI = 0, todayA = 0;
  todaySessions.forEach(function (a) {
    todayH += Number(a.TotalHadir || 0);
    todayS += Number(a.TotalSakit || 0);
    todayI += Number(a.TotalIjin || 0);
    todayA += Number(a.TotalAlpa || 0);
  });

  var alpaMap = {};
  absRows.forEach(function (r) {
    if (r.Status === 'Alpa') {
      var k = r.MuridID || (r.Kelas + '|' + r.NamaMurid);
      if (!alpaMap[k]) alpaMap[k] = { nama: r.NamaMurid, kelas: r.Kelas, alpa: 0 };
      alpaMap[k].alpa++;
    }
  });
  var highAlpa = Object.keys(alpaMap).map(function (k) { return alpaMap[k]; })
    .filter(function (x) { return x.alpa >= 2; })
    .sort(function (a, b) { return b.alpa - a.alpa; })
    .slice(0, 8);

  var openIncidents = incidents.filter(function (i) { return i.Penanganan !== 'Sudah'; });
  var recentIncidents = incidents.slice().reverse().slice(0, 6).map(stripRowMeta_);

  var classProgress = kelasList.map(function (k) {
    var total = students.filter(function (s) { return s.Kelas === k && s.StatusAktif !== 'NONAKTIF'; }).length;
    var done = bioByClass[k] ? bioByClass[k].final : 0;
    var draf = bioByClass[k] ? bioByClass[k].draf : 0;
    return { kelas: k, totalMurid: total, finalCount: done, drafCount: draf };
  });

  // Hitung Kelengkapan Biodata Guru Wali berdasarkan Data_Guru_Wali & Biodata_Murid
  var bioStatusById = {};
  var bioStatusByKey = {};
  allBiodata.forEach(function (b) {
    var st = String(b.Status || '').trim().toUpperCase();
    if (b.MuridID) bioStatusById[b.MuridID] = st;
    if (b.Kelas && b.NamaLengkap) bioStatusByKey[(b.Kelas + '|' + b.NamaLengkap).toLowerCase()] = st;
  });

  var guruWaliProgress = [];
  if (isGuruWaliEnabled) {
    var gwMap = {};
    gwRowsAll.forEach(function (gw) {
      if (String(gw.StatusAktif || 'AKTIF').toUpperCase() === 'NONAKTIF') return;
      if (!isAdmin && !isSameTeacherUser_(gw, user)) return;
      var gName = String(gw.NamaGuru || '').trim();
      if (!gName) return;
      var gKey = gName.toLowerCase();
      if (!gwMap[gKey]) {
        gwMap[gKey] = {
          guruId: gw.GuruID || '',
          namaGuru: gName,
          nip: gw.NIP || '',
          totalMurid: 0,
          finalCount: 0,
          drafCount: 0,
          belumCount: 0,
          _seen: {}
        };
      }
      var mKey = gw.MuridID || ((String(gw.Kelas || '') + '|' + String(gw.NamaMurid || '')).toLowerCase());
      if (!mKey || gwMap[gKey]._seen[mKey]) return;
      gwMap[gKey]._seen[mKey] = true;
      gwMap[gKey].totalMurid++;
      var st = (gw.MuridID && bioStatusById[gw.MuridID]) || bioStatusByKey[(String(gw.Kelas || '') + '|' + String(gw.NamaMurid || '')).toLowerCase()] || '';
      if (st === 'FINAL') gwMap[gKey].finalCount++;
      else if (st === 'DRAF') gwMap[gKey].drafCount++;
      else gwMap[gKey].belumCount++;
    });
    guruWaliProgress = Object.keys(gwMap).map(function (k) {
      var item = gwMap[k];
      delete item._seen;
      return item;
    }).sort(function (a, b) {
      return String(a.namaGuru || '').localeCompare(String(b.namaGuru || ''));
    });
  }

  return {
    ok: true,
    version: getDataVersion_(),
    user: user,
    settings: settings,
    kelasList: kelasList,
    teachers: teachers.map(stripRowMeta_),
    subjects: subjects.map(stripRowMeta_),
    kpi: {
      totalMurid: students.filter(function (s) { return s.StatusAktif !== 'NONAKTIF'; }).length,
      totalGuru: teachers.filter(function (t) { return t.StatusAktif !== 'NONAKTIF'; }).length,
      biodataFinal: bioFinal,
      biodataDraf: bioDraf,
      todayAbsenKelas: todaySessions.length,
      todayHadir: todayH,
      todaySakit: todayS,
      todayIjin: todayI,
      todayAlpa: todayA,
      totalKejadian: incidents.length,
      kejadianBelum: openIncidents.length
    },
    classProgress: classProgress,
    guruWaliActive: isGuruWaliEnabled,
    guruWaliProgress: guruWaliProgress,
    highAlpa: highAlpa,
    recentIncidents: recentIncidents,
    todaySessions: todaySessions.map(stripRowMeta_)
  };
}

/* ==================== CRUD DATA MURID & GURU ==================== */

function getStudents(token, params) {
  var user = requireAuth_(token);
  var lockedKelas = getLockedKelas_(user);
  var forceFresh = !!(params && (params.bypassCache === '1' || params.bypassCache === true));
  var rawRows = forceFresh ? readSheetRows_(SHEETS.MURID) : readSheetCached_(SHEETS.MURID);
  if (!rawRows.length) {
    ensureStudentsSheetAndHeal_(true);
    rawRows = readSheetRows_(SHEETS.MURID);
  }
  var classMap = {};
  var rows = rawRows.map(function (r) {
    var obj = stripRowMeta_(r);
    obj.NISN = padNisn10_(obj.NISN);
    obj.JenisKelamin = normalizeGender_(obj.JenisKelamin);
    obj.StatusAktif = String(obj.StatusAktif || 'AKTIF').trim().toUpperCase() === 'NONAKTIF' ? 'NONAKTIF' : 'AKTIF';
    if (obj.Kelas) classMap[obj.Kelas] = true;
    return obj;
  });
  var kelasList;
  if (lockedKelas) {
    kelasList = [lockedKelas];
  } else {
    getAllKelasList_().forEach(function (k) { if (k) classMap[k] = true; });
    kelasList = Object.keys(classMap).sort();
  }
  var targetKelas = lockedKelas || (params && params.kelas);
  if (targetKelas) {
    rows = rows.filter(function (r) { return r.Kelas === targetKelas; });
  }
  return { ok: true, version: getDataVersion_(), kelasList: kelasList, rows: rows };
}

function upsertStudent(token, payload) {
  var user = requireRole_(token, ['Admin', 'Wali Kelas', 'Guru BK']);
  var d = payload.student || payload;
  if (!d.Nama || !d.Kelas) return { ok: false, error: 'Nama dan Kelas murid wajib diisi.' };
  assertKelasAllowed_(user, String(d.Kelas || '').trim());

  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.MURID);
    var target = null;
    if (d.MuridID) {
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].MuridID === d.MuridID) { target = rows[i]; break; }
      }
    }
    var rawStatus = d.StatusAktif !== undefined ? d.StatusAktif : (target ? target.StatusAktif : 'AKTIF');
    var cleanStatus = String(rawStatus || 'AKTIF').trim().toUpperCase() === 'NONAKTIF' ? 'NONAKTIF' : 'AKTIF';
    var obj = {
      MuridID: target ? target.MuridID : ('MRD-' + generateRandomCode_(6)),
      NISN: padNisn10_(d.NISN),
      NIS: String(d.NIS || '').trim(),
      Nama: String(d.Nama || '').trim(),
      JenisKelamin: normalizeGender_(d.JenisKelamin || 'Laki-laki'),
      Kelas: String(d.Kelas || '').trim(),
      StatusAktif: cleanStatus,
      UpdatedAt: nowIso_()
    };
    if (target) {
      updateSheetRow_(SHEETS.MURID, target._rowIndex, obj);
    } else {
      appendSheetRow_(SHEETS.MURID, obj);
    }
    syncGuruWaliFromStudentRecord_(obj, target);
    syncBiodataFromStudentRecord_(obj, target);
    bumpDataVersion_();
    return { ok: true, student: obj };
  });
}

function setStudentsActiveStatus(token, payload) {
  var user = requireRole_(token, ['Admin', 'Wali Kelas', 'Guru BK']);
  var lockedKelas = getLockedKelas_(user);
  var nextStatus = String(payload.statusAktif || '').trim().toUpperCase() === 'NONAKTIF' ? 'NONAKTIF' : 'AKTIF';
  var muridIds = Array.isArray(payload.muridIds) ? payload.muridIds.map(function (x) { return String(x || '').trim(); }).filter(Boolean) : [];
  var targetKelas = lockedKelas || String(payload.kelas || '').trim();

  if (!muridIds.length && !targetKelas) {
    return { ok: false, error: 'Pilih minimal satu murid atau kelas terlebih dahulu.' };
  }
  if (lockedKelas && payload.kelas && String(payload.kelas).trim() !== lockedKelas) {
    return { ok: false, error: 'FORBIDDEN: Akses dibatasi hanya untuk kelas ' + lockedKelas + '.' };
  }

  var idMap = {};
  muridIds.forEach(function (id) { idMap[id] = true; });

  return withScriptLock_(function () {
    var sh = ensureSheet_(getSpreadsheet_(), SHEETS.MURID);
    var lastRow = sh.getLastRow();
    var lastCol = sh.getLastColumn();
    if (lastRow <= 1 || lastCol < 1) {
      return { ok: true, updatedCount: 0, statusAktif: nextStatus };
    }
    var range = sh.getRange(1, 1, lastRow, lastCol);
    var values = range.getValues();
    var headers = values[0].map(function (h) { return String(h || '').trim(); });
    var idxId = headers.indexOf('MuridID');
    var idxKelas = headers.indexOf('Kelas');
    var idxStatus = headers.indexOf('StatusAktif');
    var idxUpdated = headers.indexOf('UpdatedAt');
    if (idxId === -1 || idxStatus === -1) {
      return { ok: false, error: 'Kolom MuridID/StatusAktif tidak ditemukan di Data_Murid.' };
    }

    var now = nowIso_();
    var updated = 0;
    for (var r = 1; r < values.length; r++) {
      var rowId = String(unsanitizeCell_(values[r][idxId]) || '').trim();
      var rowKelas = idxKelas !== -1 ? String(unsanitizeCell_(values[r][idxKelas]) || '').trim() : '';
      if (lockedKelas && rowKelas !== lockedKelas) continue;
      var matched = muridIds.length ? !!idMap[rowId] : (targetKelas && rowKelas === targetKelas);
      if (matched) {
        values[r][idxStatus] = nextStatus;
        if (idxUpdated !== -1) values[r][idxUpdated] = now;
        updated++;
      }
    }
    if (updated > 0) {
      range.setValues(values);
      backfillAllGuruWaliRows_();
      bumpDataVersion_();
    }
    return { ok: true, updatedCount: updated, statusAktif: nextStatus };
  });
}

function bulkImportStudents(token, payload) {
  requireRole_(token, ['Admin', 'Wali Kelas']);
  var list = payload.students || [];
  if (!list.length) return { ok: false, error: 'Tidak ada data murid untuk diimpor.' };

  return withScriptLock_(function () {
    var existing = readSheetRows_(SHEETS.MURID);
    var byNisn = {};
    var byKelasNama = {};
    existing.forEach(function (r) {
      if (r.NISN) byNisn[r.NISN] = r;
      if (r.Kelas && r.Nama) byKelasNama[(r.Kelas + '|' + r.Nama).toLowerCase()] = r;
    });
    var ss = getSpreadsheet_();
    var sh = ensureSheet_(ss, SHEETS.MURID);
    var now = nowIso_();
    var toAppend = [];
    var updatedCount = 0;

    list.forEach(function (item) {
      var nama = String(item.Nama || '').trim();
      var kelas = String(item.Kelas || '').trim();
      if (!nama || !kelas) return;
      var nisn = padNisn10_(item.NISN);
      var match = (nisn && byNisn[nisn]) || byKelasNama[(kelas + '|' + nama).toLowerCase()];
      var obj = {
        MuridID: match ? match.MuridID : ('MRD-' + generateRandomCode_(6)),
        NISN: nisn,
        NIS: String(item.NIS || '').trim(),
        Nama: nama,
        JenisKelamin: normalizeGender_(item.JenisKelamin || 'Laki-laki'),
        Kelas: kelas,
        StatusAktif: (function (v) {
          var up = String(v || 'AKTIF').trim().toUpperCase();
          return (up === 'NONAKTIF' || up === 'NON-AKTIF' || up === 'TIDAK AKTIF' || up === 'FALSE' || up === '0') ? 'NONAKTIF' : 'AKTIF';
        })(item.StatusAktif),
        UpdatedAt: now
      };
      if (match) {
        updateSheetRow_(SHEETS.MURID, match._rowIndex, obj);
        updatedCount++;
      } else {
        toAppend.push(buildRowArray_(SHEETS.MURID, obj));
      }
    });

    if (toAppend.length) {
      sh.getRange(sh.getLastRow() + 1, 1, toAppend.length, toAppend[0].length).setValues(toAppend);
    }
    backfillAllGuruWaliRows_();
    bumpDataVersion_();
    return { ok: true, inserted: toAppend.length, updated: updatedCount };
  });
}

function deleteStudent(token, payload) {
  requireRole_(token, ['Admin']);
  var id = payload.muridId;
  if (!id) return { ok: false, error: 'MuridID wajib diisi.' };
  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.MURID);
    var sh = ensureSheet_(getSpreadsheet_(), SHEETS.MURID);
    for (var i = rows.length - 1; i >= 0; i--) {
      if (rows[i].MuridID === id) {
        sh.deleteRow(rows[i]._rowIndex);
        bumpDataVersion_();
        return { ok: true };
      }
    }
    return { ok: false, error: 'Murid tidak ditemukan.' };
  });
}

function resolveUserGuruWaliIndex_() {
  var uRows = readSheetCached_(SHEETS.USERS);
  var byName = {};
  var byNip = {};
  var list = [];
  uRows.forEach(function (u) {
    var gw = normalizeYesNo_(u.GuruWali);
    var nm = String(u.NamaLengkap || '').trim().toLowerCase();
    var nip = String(u.NIP || '').trim();
    if (nm) {
      if (!byName[nm] || gw === 'YA') byName[nm] = gw;
    }
    if (nip && nip !== '-') {
      if (!byNip[nip] || gw === 'YA') byNip[nip] = gw;
    }
    list.push({
      UserID: u.UserID,
      Username: u.Username,
      NamaLengkap: String(u.NamaLengkap || '').trim(),
      NIP: nip,
      Role: u.Role || '',
      GuruWali: gw
    });
  });
  return { byName: byName, byNip: byNip, list: list };
}

function getTeachers(token) {
  requireAuth_(token);
  var idx = resolveUserGuruWaliIndex_();
  var rows = readSheetCached_(SHEETS.GURU).map(function (t) {
    var obj = stripRowMeta_(t);
    var nm = String(obj.NamaGuru || '').trim().toLowerCase();
    var nip = String(obj.NIP || '').trim();
    if (nip && nip !== '-' && idx.byNip[nip] !== undefined) {
      obj.GuruWali = idx.byNip[nip];
      obj.HasUserAccount = true;
    } else if (nm && idx.byName[nm] !== undefined) {
      obj.GuruWali = idx.byName[nm];
      obj.HasUserAccount = true;
    } else {
      obj.GuruWali = normalizeYesNo_(obj.GuruWali);
      obj.HasUserAccount = false;
    }
    return obj;
  });
  return {
    ok: true,
    version: getDataVersion_(),
    kelasList: getAllKelasList_(),
    usersGuruWali: idx.list,
    rows: rows
  };
}

function upsertTeacher(token, payload) {
  requireRole_(token, ['Admin']);
  var d = payload.teacher || payload;
  if (!d.NamaGuru) return { ok: false, error: 'Nama Guru wajib diisi.' };
  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.GURU);
    var target = null;
    if (d.GuruID) {
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].GuruID === d.GuruID) { target = rows[i]; break; }
      }
    }
    var namaStr = String(d.NamaGuru || '').trim();
    var nipStr = String(d.NIP || '').trim();
    var idx = resolveUserGuruWaliIndex_();
    var resolvedGw = idx.byNip[nipStr] !== undefined
      ? idx.byNip[nipStr]
      : (idx.byName[namaStr.toLowerCase()] !== undefined ? idx.byName[namaStr.toLowerCase()] : normalizeYesNo_(d.GuruWali));

    var obj = {
      GuruID: target ? target.GuruID : ('GRU-' + generateRandomCode_(6)),
      NamaGuru: namaStr,
      NIP: nipStr,
      WaliKelas: String(d.WaliKelas || '').trim(),
      NoWA: String(d.NoWA || '').trim(),
      Jabatan: String(d.Jabatan || 'Wali Kelas').trim(),
      StatusAktif: String(d.StatusAktif || 'AKTIF').trim(),
      UpdatedAt: nowIso_(),
      GuruWali: resolvedGw
    };
    if (target) updateSheetRow_(SHEETS.GURU, target._rowIndex, obj);
    else appendSheetRow_(SHEETS.GURU, obj);
    bumpDataVersion_();
    return { ok: true, teacher: obj };
  });
}

function bulkImportTeachers(token, payload) {
  requireRole_(token, ['Admin']);
  var list = payload.teachers || [];
  if (!list.length) return { ok: false, error: 'Tidak ada data guru untuk diimpor.' };
  return withScriptLock_(function () {
    var sh = ensureSheet_(getSpreadsheet_(), SHEETS.GURU);
    var now = nowIso_();
    var idx = resolveUserGuruWaliIndex_();
    var toAppend = [];
    list.forEach(function (d) {
      if (!d.NamaGuru) return;
      var namaStr = String(d.NamaGuru || '').trim();
      var nipStr = String(d.NIP || '').trim();
      var gw = idx.byNip[nipStr] !== undefined
        ? idx.byNip[nipStr]
        : (idx.byName[namaStr.toLowerCase()] !== undefined ? idx.byName[namaStr.toLowerCase()] : normalizeYesNo_(d.GuruWali));
      toAppend.push(buildRowArray_(SHEETS.GURU, {
        GuruID: 'GRU-' + generateRandomCode_(6),
        NamaGuru: namaStr,
        NIP: nipStr,
        WaliKelas: String(d.WaliKelas || '').trim(),
        NoWA: String(d.NoWA || '').trim(),
        Jabatan: String(d.Jabatan || 'Wali Kelas').trim(),
        StatusAktif: 'AKTIF',
        UpdatedAt: now,
        GuruWali: gw
      }));
    });
    if (toAppend.length) {
      sh.getRange(sh.getLastRow() + 1, 1, toAppend.length, toAppend[0].length).setValues(toAppend);
    }
    backfillAllGuruWaliRows_();
    bumpDataVersion_();
    return { ok: true, inserted: toAppend.length };
  });
}

function deleteTeacher(token, payload) {
  requireRole_(token, ['Admin']);
  var id = payload.guruId;
  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.GURU);
    var sh = ensureSheet_(getSpreadsheet_(), SHEETS.GURU);
    for (var i = rows.length - 1; i >= 0; i--) {
      if (rows[i].GuruID === id) {
        sh.deleteRow(rows[i]._rowIndex);
        bumpDataVersion_();
        return { ok: true };
      }
    }
    return { ok: false, error: 'Data guru tidak ditemukan.' };
  });
}

/* ==================== DATA JURUSAN ==================== */

function getMajors(token) {
  requireAuth_(token);
  return { ok: true, version: getDataVersion_(), rows: readSheetCached_(SHEETS.JURUSAN).map(stripRowMeta_) };
}

function upsertMajor(token, payload) {
  requireRole_(token, ['Admin']);
  var d = payload.major || payload;
  if (!d.NamaJurusan) return { ok: false, error: 'Nama Jurusan wajib diisi.' };
  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.JURUSAN);
    var target = null;
    if (d.JurusanID) {
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].JurusanID === d.JurusanID) { target = rows[i]; break; }
      }
    }
    var obj = {
      JurusanID: target ? target.JurusanID : ('JUR-' + generateRandomCode_(6)),
      KodeJurusan: String(d.KodeJurusan || '').trim().toUpperCase(),
      NamaJurusan: String(d.NamaJurusan || '').trim(),
      Keterangan: String(d.Keterangan || '').trim(),
      StatusAktif: String(d.StatusAktif || 'AKTIF').trim(),
      UpdatedAt: nowIso_()
    };
    if (target) updateSheetRow_(SHEETS.JURUSAN, target._rowIndex, obj);
    else appendSheetRow_(SHEETS.JURUSAN, obj);
    bumpDataVersion_();
    return { ok: true, major: obj };
  });
}

function bulkImportMajors(token, payload) {
  requireRole_(token, ['Admin']);
  var list = payload.majors || [];
  if (!Array.isArray(list) || !list.length) {
    return { ok: false, error: 'Daftar jurusan kosong.' };
  }
  return withScriptLock_(function () {
    var sh = ensureSheet_(getSpreadsheet_(), SHEETS.JURUSAN);
    var existing = readSheetRows_(SHEETS.JURUSAN);
    var byName = {};
    existing.forEach(function (r) {
      if (r.NamaJurusan) byName[String(r.NamaJurusan).trim().toLowerCase()] = true;
    });
    var now = nowIso_();
    var toAdd = [];
    list.forEach(function (item) {
      var nama = String(item.NamaJurusan || '').trim();
      if (!nama || byName[nama.toLowerCase()]) return;
      byName[nama.toLowerCase()] = true;
      toAdd.push(buildRowArray_(SHEETS.JURUSAN, {
        JurusanID: 'JUR-' + generateRandomCode_(6),
        KodeJurusan: String(item.KodeJurusan || '').trim().toUpperCase(),
        NamaJurusan: nama,
        Keterangan: String(item.Keterangan || '').trim(),
        StatusAktif: String(item.StatusAktif || 'AKTIF').trim().toUpperCase(),
        UpdatedAt: now
      }));
    });
    if (toAdd.length) {
      sh.getRange(sh.getLastRow() + 1, 1, toAdd.length, toAdd[0].length).setValues(toAdd);
      bumpDataVersion_();
    }
    return { ok: true, inserted: toAdd.length };
  });
}

function deleteMajor(token, payload) {
  requireRole_(token, ['Admin']);
  var id = payload.jurusanId;
  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.JURUSAN);
    var sh = ensureSheet_(getSpreadsheet_(), SHEETS.JURUSAN);
    for (var i = rows.length - 1; i >= 0; i--) {
      if (rows[i].JurusanID === id) {
        sh.deleteRow(rows[i]._rowIndex);
        bumpDataVersion_();
        return { ok: true };
      }
    }
    return { ok: false, error: 'Data jurusan tidak ditemukan.' };
  });
}

/* ==================== DATA MATA PELAJARAN ==================== */

function getSubjects(token) {
  requireAuth_(token);
  return { ok: true, version: getDataVersion_(), rows: readSheetCached_(SHEETS.MAPEL).map(stripRowMeta_) };
}

function upsertSubject(token, payload) {
  var user = requireRole_(token, ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL']);
  var d = payload.subject || payload;
  var namaMapel = String(d.NamaMapel || '').trim();
  if (!namaMapel) return { ok: false, error: 'Nama Mata Pelajaran wajib diisi.' };
  var mapelId = String(d.MapelID || '').trim();
  if (user.role !== 'Admin' && mapelId) {
    return { ok: false, error: 'FORBIDDEN: Hanya Admin yang dapat mengubah data mata pelajaran.' };
  }
  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.MAPEL);
    var target = null;
    if (mapelId) {
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].MapelID === mapelId) { target = rows[i]; break; }
      }
    } else {
      var lowNama = namaMapel.toLowerCase();
      for (var j = 0; j < rows.length; j++) {
        if (String(rows[j].NamaMapel || '').trim().toLowerCase() === lowNama) {
          return { ok: false, error: 'Mata pelajaran "' + namaMapel + '" sudah terdaftar di database.' };
        }
      }
    }
    var obj = {
      MapelID: target ? target.MapelID : ('MPL-' + generateRandomCode_(6)),
      KodeMapel: String(d.KodeMapel || '').trim().toUpperCase(),
      NamaMapel: namaMapel,
      Kelompok: String(d.Kelompok || 'Umum').trim(),
      Keterangan: String(d.Keterangan || '').trim(),
      StatusAktif: user.role === 'Admin' ? String(d.StatusAktif || 'AKTIF').trim() : 'AKTIF',
      UpdatedAt: nowIso_()
    };
    if (target) updateSheetRow_(SHEETS.MAPEL, target._rowIndex, obj);
    else appendSheetRow_(SHEETS.MAPEL, obj);
    bumpDataVersion_();
    return { ok: true, subject: obj };
  });
}

function bulkImportSubjects(token, payload) {
  requireRole_(token, ['Admin']);
  var list = payload.subjects || [];
  if (!Array.isArray(list) || !list.length) {
    return { ok: false, error: 'Daftar mata pelajaran kosong.' };
  }
  return withScriptLock_(function () {
    var sh = ensureSheet_(getSpreadsheet_(), SHEETS.MAPEL);
    var existing = readSheetRows_(SHEETS.MAPEL);
    var nameMap = {};
    existing.forEach(function (r) {
      if (r.NamaMapel) nameMap[String(r.NamaMapel).trim().toLowerCase()] = true;
    });
    var now = nowIso_();
    var toAdd = [];
    list.forEach(function (item) {
      var nama = String(item.NamaMapel || '').trim();
      if (!nama || nameMap[nama.toLowerCase()]) return;
      nameMap[nama.toLowerCase()] = true;
      toAdd.push(buildRowArray_(SHEETS.MAPEL, {
        MapelID: 'MPL-' + generateRandomCode_(6),
        KodeMapel: String(item.KodeMapel || '').trim().toUpperCase(),
        NamaMapel: nama,
        Kelompok: String(item.Kelompok || 'Umum').trim(),
        Keterangan: String(item.Keterangan || '').trim(),
        StatusAktif: 'AKTIF',
        UpdatedAt: now
      }));
    });
    if (toAdd.length) {
      sh.getRange(sh.getLastRow() + 1, 1, toAdd.length, toAdd[0].length).setValues(toAdd);
      bumpDataVersion_();
    }
    return { ok: true, inserted: toAdd.length };
  });
}

function deleteSubject(token, payload) {
  requireRole_(token, ['Admin']);
  var id = payload.mapelId;
  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.MAPEL);
    var sh = ensureSheet_(getSpreadsheet_(), SHEETS.MAPEL);
    for (var i = rows.length - 1; i >= 0; i--) {
      if (rows[i].MapelID === id) {
        sh.deleteRow(rows[i]._rowIndex);
        bumpDataVersion_();
        return { ok: true };
      }
    }
    return { ok: false, error: 'Data mata pelajaran tidak ditemukan.' };
  });
}

/* ==================== JURNAL MENGAJAR ==================== */

function getJournals(token, params) {
  var user = requireAuth_(token);
  var lockedKelas = getLockedKelas_(user);
  var settings = getSettingsMap_();
  var rows = readSheetCached_(SHEETS.JURNAL).map(stripRowMeta_);
  if (lockedKelas) {
    rows = rows.filter(function (r) { return r.Kelas === lockedKelas; });
  }
  if (params) {
    if (!lockedKelas && params.kelas) rows = rows.filter(function (r) { return r.Kelas === params.kelas; });
    if (params.semester) rows = rows.filter(function (r) { return r.Semester === params.semester; });
    if (params.tahunAjaran) rows = rows.filter(function (r) { return r.TahunAjaran === params.tahunAjaran; });
    if (params.namaGuru) rows = rows.filter(function (r) { return r.NamaGuru === params.namaGuru; });
    if (params.mataPelajaran) rows = rows.filter(function (r) { return r.MataPelajaran === params.mataPelajaran; });
    if (params.startDate) rows = rows.filter(function (r) { return r.Tanggal >= params.startDate; });
    if (params.endDate) rows = rows.filter(function (r) { return r.Tanggal <= params.endDate; });
  }
  rows.sort(function (a, b) {
    return String((b.Tanggal || '') + '|' + (b.CreatedAt || '')).localeCompare(String((a.Tanggal || '') + '|' + (a.CreatedAt || '')));
  });
  var mapelRows = readSheetCached_(SHEETS.MAPEL).filter(function (m) {
    return String(m.StatusAktif || 'AKTIF').toUpperCase() !== 'NONAKTIF';
  }).map(stripRowMeta_);
  var guruRows = readSheetCached_(SHEETS.GURU).filter(function (g) {
    return String(g.StatusAktif || 'AKTIF').toUpperCase() !== 'NONAKTIF';
  }).map(stripRowMeta_);

  return {
    ok: true,
    settings: settings,
    kelasList: lockedKelas ? [lockedKelas] : getAllKelasList_(),
    defaultKelas: lockedKelas || '',
    subjects: mapelRows,
    teachers: guruRows,
    teacherSignatures: getTeacherSignaturesMap_(),
    teacherNips: getTeacherNipsMap_(),
    rows: rows
  };
}

function saveJournal(token, payload) {
  var user = requireRole_(token, ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL']);
  var d = payload.journal || payload;
  var namaGuru = user.role !== 'Admin' ? (user.namaLengkap || String(d.NamaGuru || '').trim()) : String(d.NamaGuru || '').trim();
  if (!d.Tanggal || !namaGuru || !d.MataPelajaran || !d.Kelas || !d.MateriPembelajaran) {
    return { ok: false, error: 'Tanggal, Nama Guru, Mata Pelajaran, Kelas, dan Materi Pembelajaran wajib diisi.' };
  }
  assertKelasAllowed_(user, d.Kelas);

  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.JURNAL);
    var existing = null;
    if (d.JurnalID) {
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].JurnalID === d.JurnalID) { existing = rows[i]; break; }
      }
    }
    var now = nowIso_();
    var obj = {
      JurnalID: existing ? existing.JurnalID : ('JRN-' + generateRandomCode_(6)),
      Tanggal: String(d.Tanggal).trim(),
      NamaGuru: namaGuru,
      Semester: String(d.Semester || '').trim(),
      TahunAjaran: String(d.TahunAjaran || '').trim(),
      MataPelajaran: String(d.MataPelajaran).trim(),
      JamKe: String(d.JamKe || '').trim(),
      Kelas: String(d.Kelas).trim(),
      PertemuanKe: String(d.PertemuanKe || '').trim(),
      ModelPembelajaran: String(d.ModelPembelajaran || '').trim(),
      MateriPembelajaran: String(d.MateriPembelajaran || '').trim(),
      MuridTidakHadir: String(d.MuridTidakHadir || 'Nihil').trim(),
      KetuntasanMateri: String(d.KetuntasanMateri || 'Tuntas').trim(),
      BuktiMode: String(d.BuktiMode || 'UPLOAD').trim(),
      BuktiJson: typeof d.BuktiJson === 'string' ? d.BuktiJson : JSON.stringify(d.buktiList || []),
      TtdDataUrl: String(d.TtdDataUrl || (existing ? existing.TtdDataUrl : '') || ''),
      DiinputOleh: existing ? existing.DiinputOleh : user.namaLengkap,
      CreatedAt: existing ? existing.CreatedAt : now,
      UpdatedAt: now
    };
    if (existing) updateSheetRow_(SHEETS.JURNAL, existing._rowIndex, obj);
    else appendSheetRow_(SHEETS.JURNAL, obj);
    bumpDataVersion_();
    return { ok: true, journal: obj };
  });
}

function deleteJournal(token, payload) {
  var user = requireRole_(token, ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL']);
  var id = payload.jurnalId;
  if (!id) return { ok: false, error: 'JurnalID wajib diisi.' };
  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.JURNAL);
    var sh = ensureSheet_(getSpreadsheet_(), SHEETS.JURNAL);
    for (var i = rows.length - 1; i >= 0; i--) {
      if (rows[i].JurnalID === id) {
        assertKelasAllowed_(user, rows[i].Kelas);
        trashDriveFilesFromBuktiJson_(rows[i].BuktiJson);
        sh.deleteRow(rows[i]._rowIndex);
        bumpDataVersion_();
        return { ok: true };
      }
    }
    return { ok: false, error: 'Catatan jurnal tidak ditemukan.' };
  });
}

/* ==================== ABSENSI HARIAN ==================== */

function makeSessionKey_(tanggal, kelas, semester, tahunAjaran) {
  return [tanggal, kelas, semester, tahunAjaran].join('|');
}

function getAttendanceSession(token, params) {
  var user = requireAuth_(token);
  var tanggal = String(params.tanggal || todayYmd_()).trim();
  var kelas = getLockedKelas_(user) || String(params.kelas || '').trim();
  var settings = getSettingsMap_();
  var semester = String(params.semester || settings.SEMESTER_AKTIF || 'Genap').trim();
  var tahun = String(params.tahunAjaran || settings.TAHUN_AJARAN_AKTIF || '2025/2026').trim();

  var students = readSheetRows_(SHEETS.MURID).filter(function (s) {
    return s.Kelas === kelas && s.StatusAktif !== 'NONAKTIF';
  }).map(stripRowMeta_);

  var teachers = readSheetRows_(SHEETS.GURU).filter(function (t) {
    return t.WaliKelas === kelas && t.StatusAktif !== 'NONAKTIF';
  });
  var defaultWali = teachers.length ? teachers[0].NamaGuru : '';

  var sesiKey = makeSessionKey_(tanggal, kelas, semester, tahun);
  var existingDetails = readSheetRows_(SHEETS.ABSENSI).filter(function (r) {
    return r.SesiKey === sesiKey || (r.Tanggal === tanggal && r.Kelas === kelas);
  });
  var existingBukti = readSheetRows_(SHEETS.ABSENSI_BUKTI).filter(function (b) {
    return b.SesiKey === sesiKey || (b.Tanggal === tanggal && b.Kelas === kelas);
  });

  var detailMap = {};
  existingDetails.forEach(function (d) {
    detailMap[d.MuridID || d.NamaMurid] = { status: d.Status, keterangan: d.Keterangan || '' };
  });

  var merged = students.map(function (s) {
    var prev = detailMap[s.MuridID] || detailMap[s.Nama] || null;
    return {
      MuridID: s.MuridID,
      NISN: padNisn10_(s.NISN),
      NIS: s.NIS,
      Nama: s.Nama,
      JenisKelamin: normalizeGender_(s.JenisKelamin),
      Kelas: s.Kelas,
      Status: prev ? prev.status : 'Hadir',
      Keterangan: prev ? prev.keterangan : ''
    };
  });

  var meta = existingBukti.length ? stripRowMeta_(existingBukti[0]) : null;
  return {
    ok: true,
    isExistingSession: existingDetails.length > 0 || existingBukti.length > 0,
    sesiKey: sesiKey,
    defaultWali: meta ? meta.WaliKelas : defaultWali,
    meta: meta,
    rows: merged
  };
}

function deleteRowsBatch_(sheet, shouldDeleteFn) {
  var values = sheet.getDataRange().getValues();
  if (values.length <= 1) return 0;
  var headers = values[0];
  var kept = [headers];
  var removed = 0;
  for (var r = 1; r < values.length; r++) {
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      obj[headers[c]] = unsanitizeCell_(values[r][c]);
    }
    if (shouldDeleteFn(obj)) {
      removed++;
    } else {
      kept.push(values[r]);
    }
  }
  if (removed > 0) {
    sheet.clearContents();
    sheet.getRange(1, 1, kept.length, kept[0].length).setValues(kept);
  }
  return removed;
}

function saveAttendanceSession(token, payload) {
  var user = requireRole_(token, ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL']);
  var tanggal = String(payload.tanggal || '').trim();
  var kelas = String(payload.kelas || '').trim();
  assertKelasAllowed_(user, kelas);
  var waliKelas = user.role !== 'Admin' ? (user.namaLengkap || String(payload.waliKelas || '').trim()) : String(payload.waliKelas || '').trim();
  var semester = String(payload.semester || '').trim();
  var tahun = String(payload.tahunAjaran || '').trim();
  var records = payload.records || [];
  var buktiMode = String(payload.buktiMode || 'URL').trim();
  var buktiList = payload.buktiList || [];

  if (!tanggal || !kelas || !records.length) {
    return { ok: false, error: 'Tanggal, Kelas, dan daftar absensi murid wajib diisi.' };
  }

  return withScriptLock_(function () {
    var ss = getSpreadsheet_();
    var shAbs = ensureSheet_(ss, SHEETS.ABSENSI);
    var shBukti = ensureSheet_(ss, SHEETS.ABSENSI_BUKTI);
    var sesiKey = makeSessionKey_(tanggal, kelas, semester, tahun);
    var now = nowIso_();

    // Hapus data lama untuk SesiKey yang sama (batch 1x tulis, jauh lebih cepat)
    deleteRowsBatch_(shAbs, function (r) {
      return r.SesiKey === sesiKey || (r.Tanggal === tanggal && r.Kelas === kelas);
    });
    deleteRowsBatch_(shBukti, function (r) {
      return r.SesiKey === sesiKey || (r.Tanggal === tanggal && r.Kelas === kelas);
    });

    var counts = { Hadir: 0, Sakit: 0, Ijin: 0, Alpa: 0 };
    var newRows = records.map(function (r) {
      var st = r.Status || 'Hadir';
      if (counts[st] !== undefined) counts[st]++;
      return buildRowArray_(SHEETS.ABSENSI, {
        AbsensiID: 'ABS-' + generateRandomCode_(6),
        SesiKey: sesiKey,
        Tanggal: tanggal,
        Kelas: kelas,
        WaliKelas: waliKelas,
        Semester: semester,
        TahunAjaran: tahun,
        MuridID: r.MuridID || '',
        NISN: r.NISN || '',
        NIS: r.NIS || '',
        NamaMurid: r.Nama || r.NamaMurid || '',
        Status: st,
        Keterangan: r.Keterangan || '',
        DiinputOleh: user.namaLengkap,
        UpdatedAt: now
      });
    });

    if (newRows.length) {
      shAbs.getRange(shAbs.getLastRow() + 1, 1, newRows.length, newRows[0].length).setValues(newRows);
    }

    appendSheetRow_(SHEETS.ABSENSI_BUKTI, {
      SesiKey: sesiKey,
      Tanggal: tanggal,
      Kelas: kelas,
      WaliKelas: waliKelas,
      Semester: semester,
      TahunAjaran: tahun,
      TotalHadir: counts.Hadir,
      TotalSakit: counts.Sakit,
      TotalIjin: counts.Ijin,
      TotalAlpa: counts.Alpa,
      BuktiMode: buktiMode,
      BuktiJson: JSON.stringify(buktiList),
      DiinputOleh: user.namaLengkap,
      UpdatedAt: now,
      KonteksKegiatan: String(payload.konteksKegiatan || 'Sekolah').trim()
    });

    bumpDataVersion_();
    return {
      ok: true,
      sesiKey: sesiKey,
      counts: counts,
      totalSaved: newRows.length
    };
  });
}

function deleteAttendanceSession(token, payload) {
  var user = requireRole_(token, ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL']);
  var sesiKey = String(payload.sesiKey || '').trim();
  if (!sesiKey) return { ok: false, error: 'SesiKey wajib diisi.' };
  return withScriptLock_(function () {
    var ss = getSpreadsheet_();
    var shAbs = ensureSheet_(ss, SHEETS.ABSENSI);
    var shBukti = ensureSheet_(ss, SHEETS.ABSENSI_BUKTI);
    var buktiRows = readSheetRows_(SHEETS.ABSENSI_BUKTI);
    for (var j = buktiRows.length - 1; j >= 0; j--) {
      if (buktiRows[j].SesiKey === sesiKey) {
        assertKelasAllowed_(user, buktiRows[j].Kelas);
        trashDriveFilesFromBuktiJson_(buktiRows[j].BuktiJson);
      }
    }
    deleteRowsBatch_(shBukti, function (r) { return r.SesiKey === sesiKey; });
    deleteRowsBatch_(shAbs, function (r) {
      if (r.SesiKey === sesiKey) {
        assertKelasAllowed_(user, r.Kelas);
        return true;
      }
      return false;
    });
    bumpDataVersion_();
    return { ok: true };
  });
}

function getTeacherSignaturesMap_() {
  var map = {};
  readSheetRows_(SHEETS.USERS).forEach(function (u) {
    if (u.NamaLengkap && u.TtdDataUrl) {
      map[String(u.NamaLengkap).trim().toLowerCase()] = u.TtdDataUrl;
    }
  });
  return map;
}

function getTeacherNipsMap_() {
  var map = {};
  readSheetRows_(SHEETS.USERS).forEach(function (u) {
    var k = String(u.NamaLengkap || '').trim().toLowerCase();
    var nip = String(u.NIP || '').trim();
    if (k && nip && nip !== '-') map[k] = nip;
  });
  readSheetCached_(SHEETS.GURU).forEach(function (g) {
    var k = String(g.NamaGuru || '').trim().toLowerCase();
    var nip = String(g.NIP || '').trim();
    if (k && nip && nip !== '-') map[k] = nip;
  });
  return map;
}

function getAttendanceRecap(token, params) {
  var user = requireAuth_(token);
  var lockedKelas = getLockedKelas_(user);
  var kelas = lockedKelas || String(params.kelas || '').trim();
  var semester = String(params.semester || '').trim();
  var tahun = String(params.tahunAjaran || '').trim();
  var startDate = String(params.startDate || '').trim();
  var endDate = String(params.endDate || '').trim();

  var matchFilter = function (r) {
    if (kelas && r.Kelas !== kelas) return false;
    if (semester && r.Semester !== semester) return false;
    if (tahun && r.TahunAjaran !== tahun) return false;
    if (startDate && r.Tanggal < startDate) return false;
    if (endDate && r.Tanggal > endDate) return false;
    return true;
  };

  var details = readSheetRows_(SHEETS.ABSENSI).filter(matchFilter).map(stripRowMeta_);
  var sessions = readSheetRows_(SHEETS.ABSENSI_BUKTI).filter(matchFilter).map(stripRowMeta_);

  var summaryMap = {};
  details.forEach(function (d) {
    var k = (d.Kelas || '') + '|' + (d.MuridID || d.NamaMurid);
    if (!summaryMap[k]) {
      summaryMap[k] = {
        MuridID: d.MuridID,
        NISN: d.NISN,
        NIS: d.NIS,
        NamaMurid: d.NamaMurid,
        Kelas: d.Kelas,
        Hadir: 0,
        Sakit: 0,
        Ijin: 0,
        Alpa: 0,
        Total: 0
      };
    }
    var item = summaryMap[k];
    if (item[d.Status] !== undefined) item[d.Status]++;
    item.Total++;
  });

  var studentSummary = Object.keys(summaryMap).map(function (k) {
    var x = summaryMap[k];
    x.PersenHadir = x.Total > 0 ? Math.round((x.Hadir / x.Total) * 100) : 0;
    return x;
  }).sort(function (a, b) {
    return (a.Kelas + a.NamaMurid).localeCompare(b.Kelas + b.NamaMurid);
  });

  return {
    ok: true,
    kelasList: lockedKelas ? [lockedKelas] : getAllKelasList_(),
    studentSummary: studentSummary,
    sessions: sessions.sort(function (a, b) { return String(b.Tanggal).localeCompare(String(a.Tanggal)); }),
    details: details,
    teacherSignatures: getTeacherSignaturesMap_(),
    teacherNips: getTeacherNipsMap_()
  };
}

/* ==================== KEJADIAN & BIMBINGAN ==================== */

function getIncidents(token, params) {
  var user = requireAuth_(token);
  var lockedKelas = getLockedKelas_(user);
  var rows = readSheetCached_(SHEETS.KEJADIAN).map(stripRowMeta_);
  if (lockedKelas) {
    rows = rows.filter(function (r) { return r.Kelas === lockedKelas; });
  }
  if (params) {
    if (!lockedKelas && params.kelas) rows = rows.filter(function (r) { return r.Kelas === params.kelas; });
    if (params.semester) rows = rows.filter(function (r) { return r.Semester === params.semester; });
    if (params.tahunAjaran) rows = rows.filter(function (r) { return r.TahunAjaran === params.tahunAjaran; });
    if (params.penanganan) rows = rows.filter(function (r) { return r.Penanganan === params.penanganan; });
    if (params.startDate) rows = rows.filter(function (r) { return r.Tanggal >= params.startDate; });
    if (params.endDate) rows = rows.filter(function (r) { return r.Tanggal <= params.endDate; });
  }
  rows.sort(function (a, b) { return String(b.Tanggal + b.CreatedAt).localeCompare(String(a.Tanggal + a.CreatedAt)); });
  return {
    ok: true,
    kelasList: lockedKelas ? [lockedKelas] : getAllKelasList_(),
    rows: rows,
    teacherSignatures: getTeacherSignaturesMap_(),
    teacherNips: getTeacherNipsMap_()
  };
}

function saveIncident(token, payload) {
  var user = requireRole_(token, ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL']);
  var d = payload.incident || payload;
  if (!d.Tanggal || !d.Kelas || !d.UraianMasalah) {
    return { ok: false, error: 'Tanggal, Kelas, dan Uraian Masalah wajib diisi.' };
  }
  assertKelasAllowed_(user, d.Kelas);

  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.KEJADIAN);
    var existing = null;
    if (d.KejadianID) {
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].KejadianID === d.KejadianID) { existing = rows[i]; break; }
      }
    }
    var now = nowIso_();
    var allowedStatuses = ['Belum', 'Berlanjut', 'Sudah'];
    var penanganan = allowedStatuses.indexOf(d.Penanganan) !== -1 ? d.Penanganan : 'Belum';
    var obj = {
      KejadianID: existing ? existing.KejadianID : ('KEJ-' + generateRandomCode_(6)),
      Tanggal: String(d.Tanggal).trim(),
      Kelas: String(d.Kelas).trim(),
      Semester: String(d.Semester || '').trim(),
      TahunAjaran: String(d.TahunAjaran || '').trim(),
      MuridID: String(d.MuridID || '').trim(),
      NISN: String(d.NISN || '').trim(),
      NamaMurid: String(d.NamaMurid || '-').trim(),
      KonteksLokasi: String(d.KonteksLokasi || 'Sekolah').trim(),
      KategoriMasalah: String(d.KategoriMasalah || 'Kedisiplinan').trim(),
      TingkatUrgensi: String(d.TingkatUrgensi || 'Sedang').trim(),
      UraianMasalah: String(d.UraianMasalah || '').trim(),
      Penanganan: penanganan,
      TindakLanjut: String(d.TindakLanjut || '').trim(),
      BuktiMode: String(d.BuktiMode || 'URL').trim(),
      BuktiJson: typeof d.BuktiJson === 'string' ? d.BuktiJson : JSON.stringify(d.buktiList || []),
      Pelapor: existing ? existing.Pelapor : user.namaLengkap,
      PenanganOleh: penanganan === 'Sudah' ? user.namaLengkap : (existing ? existing.PenanganOleh : ''),
      TanggalSelesai: penanganan === 'Sudah' ? (d.TanggalSelesai || todayYmd_()) : '',
      CreatedAt: existing ? existing.CreatedAt : now,
      UpdatedAt: now
    };
    if (existing) updateSheetRow_(SHEETS.KEJADIAN, existing._rowIndex, obj);
    else appendSheetRow_(SHEETS.KEJADIAN, obj);
    bumpDataVersion_();
    return { ok: true, incident: obj };
  });
}

function updateIncidentStatus(token, payload) {
  var user = requireRole_(token, ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL']);
  var id = payload.kejadianId;
  if (!id) return { ok: false, error: 'KejadianID wajib diisi.' };
  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.KEJADIAN);
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].KejadianID === id) {
        var row = rows[i];
        var allowedStatuses = ['Belum', 'Berlanjut', 'Sudah'];
        var st = allowedStatuses.indexOf(payload.penanganan) !== -1 ? payload.penanganan : 'Belum';
        row.Penanganan = st;
        if (payload.tindakLanjut !== undefined) row.TindakLanjut = payload.tindakLanjut;
        row.PenanganOleh = st === 'Sudah' ? user.namaLengkap : '';
        row.TanggalSelesai = st === 'Sudah' ? todayYmd_() : '';
        row.UpdatedAt = nowIso_();
        updateSheetRow_(SHEETS.KEJADIAN, row._rowIndex, row);
        bumpDataVersion_();
        return { ok: true, incident: stripRowMeta_(row) };
      }
    }
    return { ok: false, error: 'Catatan kejadian tidak ditemukan.' };
  });
}

function deleteIncident(token, payload) {
  var user = requireRole_(token, ['Admin', 'Wali Kelas', 'Guru BK']);
  var id = payload.kejadianId;
  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.KEJADIAN);
    var sh = ensureSheet_(getSpreadsheet_(), SHEETS.KEJADIAN);
    for (var i = rows.length - 1; i >= 0; i--) {
      if (rows[i].KejadianID === id) {
        assertKelasAllowed_(user, rows[i].Kelas);
        trashDriveFilesFromBuktiJson_(rows[i].BuktiJson);
        sh.deleteRow(rows[i]._rowIndex);
        bumpDataVersion_();
        return { ok: true };
      }
    }
    return { ok: false, error: 'Catatan kejadian tidak ditemukan.' };
  });
}

/* ==================== REKAP BIODATA ==================== */

function getBiodataList(token, params) {
  var user = requireAuth_(token);
  var isAdmin = (user.role === 'Admin');
  var lockedKelas = getLockedKelas_(user);
  var isGuruWaliEnabled = isAdmin || (normalizeYesNo_(user.guruWali) === 'YA');

  var gwByMuridId = {};
  var gwByKey = {};
  var gwKelasSet = {};
  if (isGuruWaliEnabled) {
    readSheetCached_(SHEETS.GURU_WALI).forEach(function (gw) {
      if (String(gw.StatusAktif || 'AKTIF').toUpperCase() === 'NONAKTIF') return;
      if (!isAdmin && !isSameTeacherUser_(gw, user)) return;
      var gNama = String(gw.NamaGuru || '').trim();
      var kStr = String(gw.Kelas || '').trim();
      var nStr = String(gw.NamaMurid || '').trim().toLowerCase();
      if (kStr) gwKelasSet[kStr] = true;
      if (gw.MuridID) {
        if (!gwByMuridId[gw.MuridID]) gwByMuridId[gw.MuridID] = [];
        if (gNama && gwByMuridId[gw.MuridID].indexOf(gNama) === -1) gwByMuridId[gw.MuridID].push(gNama);
      }
      if (kStr && nStr) {
        var key = kStr + '|' + nStr;
        if (!gwByKey[key]) gwByKey[key] = [];
        if (gNama && gwByKey[key].indexOf(gNama) === -1) gwByKey[key].push(gNama);
      }
    });
  }

  function matchGwMeta(muridId, kelas, nama) {
    var kStr = String(kelas || '').trim();
    var nStr = String(nama || '').trim().toLowerCase();
    var list = (muridId && gwByMuridId[muridId]) || ((kStr && nStr) ? gwByKey[kStr + '|' + nStr] : null);
    if (list && list.length) {
      return { isGw: true, guruNama: list.join(', ') };
    }
    return { isGw: false, guruNama: '' };
  }

  var rows = readSheetCached_(SHEETS.BIODATA).map(function (r) {
    var obj = stripRowMeta_(r);
    obj.NISN = padNisn10_(obj.NISN);
    var gwMeta = matchGwMeta(obj.MuridID, obj.Kelas, obj.NamaLengkap);
    obj.IsGuruWaliMentee = gwMeta.isGw;
    obj.GuruWaliNama = gwMeta.guruNama;
    return obj;
  });
  if (lockedKelas) {
    rows = rows.filter(function (r) {
      return r.Kelas === lockedKelas || (isGuruWaliEnabled && r.IsGuruWaliMentee);
    });
  }
  if (params) {
    if (!lockedKelas && params.kelas) rows = rows.filter(function (r) { return r.Kelas === params.kelas; });
    if (params.status) rows = rows.filter(function (r) { return r.Status === params.status; });
    if (params.bansos) rows = rows.filter(function (r) { return r.BansosStatus === params.bansos; });
    if (params.guruWali === 'YA') rows = rows.filter(function (r) { return !!r.IsGuruWaliMentee; });
    else if (params.guruWali === 'TIDAK') rows = rows.filter(function (r) { return !r.IsGuruWaliMentee; });
  }
  var students = readSheetCached_(SHEETS.MURID).filter(function (s) {
    if (String(s.StatusAktif || 'AKTIF').toUpperCase() === 'NONAKTIF') return false;
    var gwMeta = matchGwMeta(s.MuridID, s.Kelas, s.Nama);
    if (lockedKelas && s.Kelas !== lockedKelas && !(isGuruWaliEnabled && gwMeta.isGw)) return false;
    return true;
  }).map(function (s) {
    var gwMeta = matchGwMeta(s.MuridID, s.Kelas, s.Nama);
    return {
      MuridID: s.MuridID,
      NISN: padNisn10_(s.NISN),
      NIS: s.NIS || '',
      Nama: s.Nama,
      JenisKelamin: normalizeGender_(s.JenisKelamin),
      Kelas: s.Kelas,
      IsGuruWaliMentee: gwMeta.isGw,
      GuruWaliNama: gwMeta.guruNama
    };
  });

  var kelasOut;
  if (!lockedKelas) {
    kelasOut = getAllKelasList_();
  } else {
    var kMap = {};
    kMap[lockedKelas] = true;
    Object.keys(gwKelasSet).forEach(function (k) { kMap[k] = true; });
    kelasOut = Object.keys(kMap).sort();
  }
  return { ok: true, guruWaliActive: isGuruWaliEnabled, kelasList: kelasOut, allStudents: students, rows: rows };
}

function getBiodataDetail(token, params) {
  requireAuth_(token);
  var rows = readSheetRows_(SHEETS.BIODATA);
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].BiodataID === params.biodataId || rows[i].MuridID === params.muridId) {
      return { ok: true, biodata: stripRowMeta_(rows[i]) };
    }
  }
  return { ok: false, error: 'Biodata tidak ditemukan.' };
}

function reopenBiodata(token, payload) {
  var user = requireRole_(token, ['Admin', 'Wali Kelas', 'Guru BK']);
  var biodataId = String(payload.biodataId || '').trim();
  var muridId = String(payload.muridId || '').trim();
  if (!biodataId && !muridId) return { ok: false, error: 'BiodataID atau MuridID wajib diisi.' };
  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.BIODATA);
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if ((biodataId && r.BiodataID === biodataId) || (muridId && r.MuridID === muridId)) {
        assertBiodataAccessAllowed_(user, r);
        r.Status = 'DRAF';
        r.KodeDraf = r.KodeDraf || generateRandomCode_(6);
        r.UpdatedAt = nowIso_();
        updateSheetRow_(SHEETS.BIODATA, r._rowIndex, r);
        bumpDataVersion_();
        return {
          ok: true,
          biodataId: r.BiodataID,
          kodeDraf: r.KodeDraf,
          nama: r.NamaLengkap,
          kelas: r.Kelas
        };
      }
    }
    return { ok: false, error: 'Data biodata tidak ditemukan.' };
  });
}

function updateBiodataAdmin(token, payload) {
  var user = requireRole_(token, ['Admin', 'Wali Kelas', 'Guru BK']);
  var d = payload.biodata || payload;
  var id = String(d.BiodataID || '').trim();
  if (!id) return { ok: false, error: 'BiodataID wajib diisi.' };
  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.BIODATA);
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].BiodataID === id) {
        var existing = rows[i];
        assertBiodataAccessAllowed_(user, existing);
        var now = nowIso_();
        var record = stripRowMeta_(existing);
        Object.keys(d).forEach(function (k) {
          if (HEADERS.Biodata_Murid.indexOf(k) !== -1 && d[k] !== undefined) {
            record[k] = d[k];
          }
        });
        record.NISN = padNisn10_(record.NISN);
        record.JenisKelamin = normalizeGender_(record.JenisKelamin);
        record.UpdatedAt = now;
        updateSheetRow_(SHEETS.BIODATA, existing._rowIndex, record);

        var student = findStudentRecord_(record.MuridID, record.Kelas, record.NamaLengkap);
        if (student) {
          updateSheetRow_(SHEETS.MURID, student._rowIndex, {
            MuridID: student.MuridID,
            NISN: record.NISN || padNisn10_(student.NISN),
            NIS: record.NIS || student.NIS || '',
            Nama: record.NamaLengkap || student.Nama,
            JenisKelamin: record.JenisKelamin || student.JenisKelamin,
            Kelas: record.Kelas || student.Kelas,
            StatusAktif: student.StatusAktif || 'AKTIF',
            UpdatedAt: now
          });
        }
        syncGuruWaliFromBiodataRecord_(record, student);
        bumpDataVersion_();
        return { ok: true, biodata: record };
      }
    }
    return { ok: false, error: 'Biodata tidak ditemukan.' };
  });
}

function deleteBiodata(token, payload) {
  var user = requireRole_(token, ['Admin', 'Wali Kelas', 'Guru BK']);
  var id = payload.biodataId;
  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.BIODATA);
    var sh = ensureSheet_(getSpreadsheet_(), SHEETS.BIODATA);
    for (var i = rows.length - 1; i >= 0; i--) {
      if (rows[i].BiodataID === id) {
        assertBiodataAccessAllowed_(user, rows[i]);
        if (rows[i].PasFotoFileId || rows[i].PasFotoUrl) {
          trashDriveFilesFromBuktiJson_([{ fileId: rows[i].PasFotoFileId, url: rows[i].PasFotoUrl }]);
        }
        sh.deleteRow(rows[i]._rowIndex);
        bumpDataVersion_();
        return { ok: true };
      }
    }
    return { ok: false, error: 'Biodata tidak ditemukan.' };
  });
}

/* ==================== PENGATURAN, PROFIL & USERS ==================== */

function getSettingsEndpoint(token) {
  requireRole_(token, ['Admin']);
  return { ok: true, settings: getSettingsMap_(), rows: readSheetRows_(SHEETS.PENGATURAN).map(stripRowMeta_) };
}

function saveSettings(token, payload) {
  requireRole_(token, ['Admin']);
  var updates = payload.settings || {};
  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.PENGATURAN);
    var byKey = {};
    rows.forEach(function (r) { byKey[r.Key] = r; });
    var now = nowIso_();

    Object.keys(updates).forEach(function (k) {
      var val = updates[k];
      if (byKey[k]) {
        byKey[k].Value = val;
        byKey[k].UpdatedAt = now;
        updateSheetRow_(SHEETS.PENGATURAN, byKey[k]._rowIndex, byKey[k]);
      } else {
        appendSheetRow_(SHEETS.PENGATURAN, {
          Key: k,
          Value: val,
          Keterangan: 'Pengaturan sistem',
          UpdatedAt: now
        });
      }
    });
    bumpDataVersion_();
    return { ok: true, settings: getSettingsMap_() };
  });
}

function getUsers(token) {
  requireRole_(token, ['Admin']);
  var users = readSheetRows_(SHEETS.USERS).map(function (u) {
    var plainPw = decryptVaultText_(u.PasswordEnc, u.Salt);
    if (!plainPw && String(u.Username || '').toLowerCase() === 'admin' && hashPassword_('Admin@2026', u.Salt) === u.PasswordHash) {
      plainPw = 'Admin@2026';
    }
    return {
      UserID: u.UserID,
      Username: u.Username,
      NamaLengkap: u.NamaLengkap,
      Role: u.Role,
      NIP: u.NIP,
      WaliKelas: u.WaliKelas,
      NoWA: u.NoWA,
      Status: u.Status,
      GuruWali: normalizeYesNo_(u.GuruWali),
      CreatedAt: u.CreatedAt,
      LastLogin: u.LastLogin,
      PasswordPlain: plainPw || ''
    };
  });
  var idx = resolveUserGuruWaliIndex_();
  var teachers = readSheetCached_(SHEETS.GURU).map(function (t) {
    var obj = stripRowMeta_(t);
    var nm = String(obj.NamaGuru || '').trim().toLowerCase();
    var nip = String(obj.NIP || '').trim();
    if (nip && nip !== '-' && idx.byNip[nip] !== undefined) obj.GuruWali = idx.byNip[nip];
    else if (nm && idx.byName[nm] !== undefined) obj.GuruWali = idx.byName[nm];
    else obj.GuruWali = normalizeYesNo_(obj.GuruWali);
    return obj;
  });
  return { ok: true, kelasList: getAllKelasList_(), teachers: teachers, rows: users };
}

function upsertUser(token, payload) {
  requireRole_(token, ['Admin']);
  var d = payload.user || payload;
  var username = String(d.Username || '').trim().toLowerCase();
  if (!username || !d.NamaLengkap || !d.Role) {
    return { ok: false, error: 'Username, Nama Lengkap, dan Role wajib diisi.' };
  }

  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.USERS);
    var target = null;
    for (var i = 0; i < rows.length; i++) {
      if (d.UserID && rows[i].UserID === d.UserID) target = rows[i];
      else if (!d.UserID && String(rows[i].Username).toLowerCase() === username) {
        return { ok: false, error: 'Username "' + username + '" sudah dipakai.' };
      }
    }

    var now = nowIso_();
    var salt = target ? target.Salt : Utilities.getUuid().replace(/-/g, '').substring(0, 16);
    var passwordHash = target ? target.PasswordHash : '';
    var passwordEnc = target ? (target.PasswordEnc || '') : '';
    if (d.Password && String(d.Password).length >= 6) {
      salt = Utilities.getUuid().replace(/-/g, '').substring(0, 16);
      passwordHash = hashPassword_(d.Password, salt);
      passwordEnc = encryptVaultText_(d.Password, salt);
    } else if (!target) {
      return { ok: false, error: 'Password minimal 6 karakter untuk akun baru.' };
    }

    var guruWaliVal = normalizeYesNo_(d.GuruWali !== undefined ? d.GuruWali : (target ? target.GuruWali : 'TIDAK'));
    var obj = {
      UserID: target ? target.UserID : ('USR-' + generateRandomCode_(6)),
      Username: username,
      PasswordHash: passwordHash,
      Salt: salt,
      NamaLengkap: String(d.NamaLengkap).trim(),
      Role: String(d.Role).trim(),
      NIP: String(d.NIP || '').trim(),
      WaliKelas: String(d.WaliKelas || '').trim(),
      NoWA: d.NoWA !== undefined ? String(d.NoWA || '').trim() : (target ? (target.NoWA || '') : ''),
      Status: String(d.Status || 'AKTIF').trim(),
      CreatedAt: target ? target.CreatedAt : now,
      LastLogin: target ? target.LastLogin : '',
      TtdDataUrl: target ? (target.TtdDataUrl || '') : '',
      PasswordEnc: passwordEnc,
      GuruWali: guruWaliVal
    };
    if (target) updateSheetRow_(SHEETS.USERS, target._rowIndex, obj);
    else appendSheetRow_(SHEETS.USERS, obj);

    // Sinkronkan status GuruWali pada Data_Guru jika terdapat guru yang cocok
    var guruRows = readSheetRows_(SHEETS.GURU);
    var uNameLow = obj.NamaLengkap.toLowerCase();
    var uNipStr = obj.NIP;
    guruRows.forEach(function (g) {
      var gNameLow = String(g.NamaGuru || '').trim().toLowerCase();
      var gNipStr = String(g.NIP || '').trim();
      var match = (uNameLow && gNameLow === uNameLow) || (uNipStr && uNipStr !== '-' && gNipStr && gNipStr === uNipStr);
      if (match && normalizeYesNo_(g.GuruWali) !== guruWaliVal) {
        g.GuruWali = guruWaliVal;
        g.UpdatedAt = now;
        updateSheetRow_(SHEETS.GURU, g._rowIndex, g);
      }
    });

    invalidateUserSessionsCache_(obj.UserID);
    bumpDataVersion_();
    return { ok: true };
  });
}

function deleteUser(token, payload) {
  var actor = requireRole_(token, ['Admin']);
  var id = payload.userId;
  if (id === actor.userId) return { ok: false, error: 'Tidak dapat menghapus akun yang sedang login.' };
  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.USERS);
    var sh = ensureSheet_(getSpreadsheet_(), SHEETS.USERS);
    for (var i = rows.length - 1; i >= 0; i--) {
      if (rows[i].UserID === id) {
        sh.deleteRow(rows[i]._rowIndex);
        bumpDataVersion_();
        return { ok: true };
      }
    }
    return { ok: false, error: 'Pengguna tidak ditemukan.' };
  });
}

function updateProfile(token, payload) {
  var actor = requireAuth_(token);
  return withScriptLock_(function () {
    ensureSheet_(getSpreadsheet_(), SHEETS.USERS);
    var rows = readSheetRows_(SHEETS.USERS);
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].UserID === actor.userId) {
        var u = rows[i];
        if (payload.namaLengkap) u.NamaLengkap = String(payload.namaLengkap).trim();
        if (payload.nip !== undefined) u.NIP = String(payload.nip).trim();
        if (payload.waliKelas !== undefined) u.WaliKelas = String(payload.waliKelas || '').trim();
        if (payload.guruWali !== undefined) u.GuruWali = normalizeYesNo_(payload.guruWali);
        if (payload.noWA !== undefined) u.NoWA = String(payload.noWA).trim();
        if (payload.ttdDataUrl !== undefined) u.TtdDataUrl = String(payload.ttdDataUrl || '');
        if (payload.newPassword) {
          if (String(payload.newPassword).length < 6) {
            return { ok: false, error: 'Password baru minimal 6 karakter.' };
          }
          if (!payload.currentPassword || hashPassword_(payload.currentPassword, u.Salt) !== u.PasswordHash) {
            return { ok: false, error: 'Password saat ini tidak cocok.' };
          }
          u.Salt = Utilities.getUuid().replace(/-/g, '').substring(0, 16);
          u.PasswordHash = hashPassword_(payload.newPassword, u.Salt);
          u.PasswordEnc = encryptVaultText_(payload.newPassword, u.Salt);
        }
        updateSheetRow_(SHEETS.USERS, u._rowIndex, u);

        // Sinkronkan WaliKelas & GuruWali ke baris Sessions aktif dan Data_Guru yang cocok
        var sessRows = readSheetRows_(SHEETS.SESSIONS);
        sessRows.forEach(function (sr) {
          if (sr.UserID === u.UserID) {
            sr.NamaLengkap = u.NamaLengkap;
            sr.WaliKelas = u.WaliKelas || '';
            updateSheetRow_(SHEETS.SESSIONS, sr._rowIndex, sr);
          }
        });
        var guruRows = readSheetRows_(SHEETS.GURU);
        var uNameLow = String(u.NamaLengkap || '').trim().toLowerCase();
        var uNipStr = String(u.NIP || '').trim();
        var nowSync = nowIso_();
        guruRows.forEach(function (g) {
          var gNameLow = String(g.NamaGuru || '').trim().toLowerCase();
          var gNipStr = String(g.NIP || '').trim();
          var match = (uNameLow && gNameLow === uNameLow) || (uNipStr && uNipStr !== '-' && gNipStr && gNipStr === uNipStr);
          if (match) {
            g.GuruWali = normalizeYesNo_(u.GuruWali);
            if (payload.waliKelas !== undefined) g.WaliKelas = u.WaliKelas || '';
            g.UpdatedAt = nowSync;
            updateSheetRow_(SHEETS.GURU, g._rowIndex, g);
          }
        });

        invalidateUserSessionsCache_(u.UserID);
        bumpDataVersion_();
        return {
          ok: true,
          user: {
            userId: u.UserID,
            username: u.Username,
            namaLengkap: u.NamaLengkap,
            role: u.Role,
            nip: u.NIP || '',
            waliKelas: u.WaliKelas || '',
            noWA: u.NoWA || '',
            ttdDataUrl: u.TtdDataUrl || '',
            guruWali: normalizeYesNo_(u.GuruWali)
          }
        };
      }
    }
    return { ok: false, error: 'Akun pengguna tidak ditemukan.' };
  });
}

function clearServerCache(token) {
  requireAuth_(token);
  var ver = bumpDataVersion_();
  return { ok: true, version: ver, settings: getSettingsMap_(), message: 'Cache server dibersihkan.' };
}

function clearSheetKeepHeader_(ss, sheetName) {
  var sh = ensureSheet_(ss, sheetName);
  var lastRow = sh.getLastRow();
  var lastCol = sh.getLastColumn();
  if (lastRow <= 1 || lastCol < 1) return 0;
  var deletedCount = lastRow - 1;
  var headers = sh.getRange(1, 1, 1, lastCol).getValues();
  sh.clearContents();
  sh.getRange(1, 1, 1, lastCol).setValues(headers).setFontWeight('bold');
  sh.setFrozenRows(1);
  return deletedCount;
}

function resetDataExceptAdmin(token, payload) {
  var actor = requireRole_(token, ['Admin']);
  var t = (payload && payload.targets) || {};
  var anySelected = !!(t.murid || t.biodata || t.absensi || t.kejadian || t.jurnal || t.guru || t.jurusan || t.mapel || t.guruWali || t.kegiatanGuruWali || t.usersNonAdmin);
  if (!anySelected) {
    return { ok: false, error: 'Pilih minimal satu jenis data yang akan dihapus.' };
  }

  return withScriptLock_(function () {
    var ss = getSpreadsheet_();
    var settings = getSettingsMap_();
    var rootFolderId = settings.UPLOAD_FOLDER_ID || CONFIG.UPLOAD_FOLDER_ID;
    var protectedIds = {};
    [
      extractDriveFileId_(settings.LOGO_FILE_ID || CONFIG.DEFAULT_LOGO_ID),
      extractDriveFileId_(settings.KOP_FILE_ID || CONFIG.DEFAULT_KOP_ID),
      extractDriveFileId_(settings.TTD_KEPSEK_FILE_ID || CONFIG.DEFAULT_TTD_KEPSEK_ID)
    ].forEach(function (id) { if (id) protectedIds[id] = true; });

    var driveTrashed = 0;
    function safeTrashId_(rawIdOrUrl) {
      var fid = extractDriveFileId_(rawIdOrUrl);
      if (!fid || protectedIds[fid]) return;
      try {
        var f = DriveApp.getFileById(fid);
        if (isFileInsideUploadFolder_(f, rootFolderId, 0)) {
          f.setTrashed(true);
          driveTrashed++;
        }
      } catch (e) {}
    }

    if (t.includeDriveFiles) {
      if (t.biodata) {
        readSheetRows_(SHEETS.BIODATA).forEach(function (b) {
          safeTrashId_(b.PasFotoFileId || b.PasFotoUrl);
        });
      }
      var collectBuktiFromSheet = function (sheetName) {
        readSheetRows_(sheetName).forEach(function (r) {
          if (!r.BuktiJson) return;
          try {
            var arr = JSON.parse(r.BuktiJson);
            if (Array.isArray(arr)) {
              arr.forEach(function (item) {
                safeTrashId_((item && (item.fileId || item.url)) || '');
              });
            }
          } catch (e) {}
        });
      };
      if (t.absensi) collectBuktiFromSheet(SHEETS.ABSENSI_BUKTI);
      if (t.kejadian) collectBuktiFromSheet(SHEETS.KEJADIAN);
      if (t.jurnal) collectBuktiFromSheet(SHEETS.JURNAL);
      if (t.kegiatanGuruWali) collectBuktiFromSheet(SHEETS.KEGIATAN_GURU_WALI);
    }

    var summary = {};
    var totalRowsDeleted = 0;
    var addCount = function (label, count) {
      summary[label] = count;
      totalRowsDeleted += count;
    };

    if (t.murid) addCount('Data_Murid', clearSheetKeepHeader_(ss, SHEETS.MURID));
    if (t.biodata) addCount('Biodata_Murid', clearSheetKeepHeader_(ss, SHEETS.BIODATA));
    if (t.absensi) {
      addCount('Absensi_Harian', clearSheetKeepHeader_(ss, SHEETS.ABSENSI));
      addCount('Absensi_Bukti', clearSheetKeepHeader_(ss, SHEETS.ABSENSI_BUKTI));
    }
    if (t.kejadian) addCount('Kejadian_Bimbingan', clearSheetKeepHeader_(ss, SHEETS.KEJADIAN));
    if (t.jurnal) addCount('Jurnal_Mengajar', clearSheetKeepHeader_(ss, SHEETS.JURNAL));
    if (t.guru) addCount('Data_Guru', clearSheetKeepHeader_(ss, SHEETS.GURU));
    if (t.guruWali) addCount('Data_Guru_Wali', clearSheetKeepHeader_(ss, SHEETS.GURU_WALI));
    if (t.jurusan) addCount('Data_Jurusan', clearSheetKeepHeader_(ss, SHEETS.JURUSAN));
    if (t.mapel) addCount('Data_Mapel', clearSheetKeepHeader_(ss, SHEETS.MAPEL));
    if (t.kegiatanGuruWali) addCount('Kegiatan_Guru_Wali', clearSheetKeepHeader_(ss, SHEETS.KEGIATAN_GURU_WALI));

    if (t.usersNonAdmin) {
      var shUsers = ensureSheet_(ss, SHEETS.USERS);
      var delUsers = deleteRowsBatch_(shUsers, function (r) {
        var isRoleAdmin = String(r.Role || '').trim().toLowerCase() === 'admin';
        var isMainAdmin = String(r.Username || '').trim().toLowerCase() === 'admin';
        return !isRoleAdmin && !isMainAdmin && r.UserID !== actor.userId;
      });
      addCount('Users_NonAdmin', delUsers);

      var shSessions = ensureSheet_(ss, SHEETS.SESSIONS);
      deleteRowsBatch_(shSessions, function (r) {
        return String(r.Role || '').trim().toLowerCase() !== 'admin' && r.Token !== token;
      });
    }

    var ver = bumpDataVersion_();
    return {
      ok: true,
      version: ver,
      totalRowsDeleted: totalRowsDeleted,
      driveFilesTrashed: driveTrashed,
      summary: summary,
      message: 'Berhasil menghapus ' + totalRowsDeleted + ' baris data terpilih' + (driveTrashed ? (' & ' + driveTrashed + ' file Drive') : '') + '. Akun Admin & Pengaturan Sistem tetap aman.'
    };
  });
}

/* ==================== DATA & KEGIATAN GURU WALI ==================== */

function isSameTeacherUser_(row, user) {
  if (!user) return false;
  var rName = String(row.NamaGuru || '').trim().toLowerCase();
  var uName = String(user.namaLengkap || '').trim().toLowerCase();
  var rNip = String(row.NIP || '').trim();
  var uNip = String(user.nip || '').trim();
  if (rName && uName && rName === uName) return true;
  if (rNip && rNip !== '-' && uNip && uNip !== '-' && rNip === uNip) return true;
  return false;
}

function getMergedTeachersWithNip_() {
  var guruRows = readSheetCached_(SHEETS.GURU).filter(function (g) {
    return String(g.StatusAktif || 'AKTIF').toUpperCase() !== 'NONAKTIF';
  }).map(stripRowMeta_);
  var byName = {};
  guruRows.forEach(function (g) {
    if (g.NamaGuru) byName[String(g.NamaGuru).trim().toLowerCase()] = g;
  });
  readSheetCached_(SHEETS.USERS).forEach(function (u) {
    if (!u.NamaLengkap || String(u.Role || '') === 'Admin') return;
    var k = String(u.NamaLengkap).trim().toLowerCase();
    if (!byName[k]) {
      var pseudo = {
        GuruID: u.UserID || '',
        NamaGuru: String(u.NamaLengkap).trim(),
        NIP: String(u.NIP || '').trim(),
        WaliKelas: String(u.WaliKelas || '').trim(),
        NoWA: String(u.NoWA || '').trim(),
        Jabatan: u.Role || 'Guru',
        StatusAktif: u.Status || 'AKTIF',
        GuruWali: normalizeYesNo_(u.GuruWali)
      };
      byName[k] = pseudo;
      guruRows.push(pseudo);
    } else {
      if ((!byName[k].NIP || byName[k].NIP === '-') && u.NIP && u.NIP !== '-') {
        byName[k].NIP = String(u.NIP).trim();
      }
      byName[k].GuruWali = normalizeYesNo_(u.GuruWali);
    }
  });
  guruRows.sort(function (a, b) {
    return String(a.NamaGuru || '').localeCompare(String(b.NamaGuru || ''));
  });
  return guruRows;
}

function resolveBiodataParentName_(b) {
  if (!b) return '';
  var ayah = String(b.NamaAyah || '').trim();
  var ibu = String(b.NamaIbu || '').trim();
  var wali = String(b.NamaWali || '').trim();
  var isEmpty = function (v) { return !v || v === '-'; };
  var parts = [];
  if (!isEmpty(ayah)) parts.push(ayah);
  if (!isEmpty(ibu) && ibu.toLowerCase() !== ayah.toLowerCase()) parts.push(ibu);
  if (!parts.length && !isEmpty(wali)) parts.push(wali);
  return parts.join(' / ');
}

function buildStudentAndBiodataIndex_(useFreshReads) {
  var readFn = useFreshReads ? readSheetRows_ : readSheetCached_;
  var studentRows = readFn(SHEETS.MURID);
  if (!studentRows.length) {
    ensureStudentsSheetAndHeal_(true);
    studentRows = readSheetRows_(SHEETS.MURID);
  }
  var bioRows = readFn(SHEETS.BIODATA);

  var stById = {};
  var stByNisn = {};
  var stByKelasNama = {};
  function registerStudent(s) {
    if (!s) return;
    if (s.MuridID) stById[s.MuridID] = s;
    var np = padNisn10_(s.NISN);
    if (np) stByNisn[np] = s;
    if (s.Kelas && s.Nama) stByKelasNama[(String(s.Kelas).trim() + '|' + String(s.Nama).trim()).toLowerCase()] = s;
  }
  studentRows.forEach(registerStudent);

  var bioById = {};
  var bioByNisn = {};
  var bioByKelasNama = {};
  bioRows.forEach(function (b) {
    if (b.MuridID) bioById[b.MuridID] = b;
    var np = padNisn10_(b.NISN);
    if (np) bioByNisn[np] = b;
    if (b.Kelas && b.NamaLengkap) bioByKelasNama[(String(b.Kelas).trim() + '|' + String(b.NamaLengkap).trim()).toLowerCase()] = b;
  });

  function findStudent(mid, nisn, kelas, nama) {
    var np = padNisn10_(nisn);
    var kn = (kelas && nama) ? (String(kelas).trim() + '|' + String(nama).trim()).toLowerCase() : '';
    return (mid && stById[mid]) || (np && stByNisn[np]) || (kn && stByKelasNama[kn]) || null;
  }

  function findBiodata(mid, nisn, kelas, nama) {
    var np = padNisn10_(nisn);
    var kn = (kelas && nama) ? (String(kelas).trim() + '|' + String(nama).trim()).toLowerCase() : '';
    return (mid && bioById[mid]) || (np && bioByNisn[np]) || (kn && bioByKelasNama[kn]) || null;
  }

  return {
    studentRows: studentRows,
    bioRows: bioRows,
    findStudent: findStudent,
    findBiodata: findBiodata,
    registerStudent: registerStudent
  };
}

function findGuruWaliContactForStudent_(muridId, nisn, kelas, nama) {
  var gwRows = readSheetRows_(SHEETS.GURU_WALI);
  var np = padNisn10_(nisn);
  var kn = (kelas && nama) ? (String(kelas).trim() + '|' + String(nama).trim()).toLowerCase() : '';
  for (var i = 0; i < gwRows.length; i++) {
    var r = gwRows[i];
    var matched = (muridId && r.MuridID === muridId) ||
      (np && padNisn10_(r.NISN) === np) ||
      (kn && r.Kelas && r.NamaMurid && (String(r.Kelas).trim() + '|' + String(r.NamaMurid).trim()).toLowerCase() === kn);
    if (matched) return r;
  }
  return null;
}

function syncGuruWaliFromBiodataRecord_(bioRecord, studentObj) {
  if (!bioRecord) return;
  var gwRows = readSheetRows_(SHEETS.GURU_WALI);
  if (!gwRows.length) return;
  var mid = bioRecord.MuridID || (studentObj && studentObj.MuridID) || '';
  var np = padNisn10_(bioRecord.NISN || (studentObj && studentObj.NISN) || '');
  var knBio = (bioRecord.Kelas && bioRecord.NamaLengkap) ? (String(bioRecord.Kelas).trim() + '|' + String(bioRecord.NamaLengkap).trim()).toLowerCase() : '';
  var knOld = (studentObj && studentObj.Kelas && studentObj.Nama) ? (String(studentObj.Kelas).trim() + '|' + String(studentObj.Nama).trim()).toLowerCase() : '';
  var parentName = resolveBiodataParentName_(bioRecord);
  var now = nowIso_();

  gwRows.forEach(function (r) {
    var rKn = (r.Kelas && r.NamaMurid) ? (String(r.Kelas).trim() + '|' + String(r.NamaMurid).trim()).toLowerCase() : '';
    var match = (mid && r.MuridID === mid) ||
      (np && padNisn10_(r.NISN) === np) ||
      (knBio && rKn === knBio) ||
      (knOld && rKn === knOld);
    if (!match) return;

    var updated = stripRowMeta_(r);
    updated.MuridID = mid || updated.MuridID;
    updated.NISN = padNisn10_(bioRecord.NISN || updated.NISN);
    if (bioRecord.NIS) updated.NIS = String(bioRecord.NIS).trim();
    if (bioRecord.NamaLengkap) updated.NamaMurid = String(bioRecord.NamaLengkap).trim();
    if (bioRecord.Kelas) updated.Kelas = String(bioRecord.Kelas).trim();
    if (bioRecord.JenisKelamin) updated.JenisKelamin = normalizeGender_(bioRecord.JenisKelamin);
    if (String(bioRecord.NoWA || '').trim()) updated.NoWAMurid = String(bioRecord.NoWA).trim();
    if (parentName) updated.NamaOrtu = parentName;
    if (String(bioRecord.NoHPOrtu || '').trim()) updated.KontakOrtu = String(bioRecord.NoHPOrtu).trim();
    updated.UpdatedAt = now;
    updateSheetRow_(SHEETS.GURU_WALI, r._rowIndex, updated);
  });
}

function syncGuruWaliFromStudentRecord_(st, prevSt) {
  if (!st || !st.MuridID) return;
  var gwRows = readSheetRows_(SHEETS.GURU_WALI);
  if (!gwRows.length) return;
  var np = padNisn10_(st.NISN);
  var kn = (st.Kelas && st.Nama) ? (String(st.Kelas).trim() + '|' + String(st.Nama).trim()).toLowerCase() : '';
  var knOld = (prevSt && prevSt.Kelas && prevSt.Nama) ? (String(prevSt.Kelas).trim() + '|' + String(prevSt.Nama).trim()).toLowerCase() : '';
  var now = nowIso_();

  gwRows.forEach(function (r) {
    var rKn = (r.Kelas && r.NamaMurid) ? (String(r.Kelas).trim() + '|' + String(r.NamaMurid).trim()).toLowerCase() : '';
    var match = (r.MuridID && r.MuridID === st.MuridID) ||
      (np && padNisn10_(r.NISN) === np) ||
      (kn && rKn === kn) ||
      (knOld && rKn === knOld);
    if (!match) return;
    var updated = stripRowMeta_(r);
    updated.MuridID = st.MuridID;
    if (st.NISN !== undefined) updated.NISN = padNisn10_(st.NISN);
    if (st.NIS !== undefined) updated.NIS = String(st.NIS || '').trim();
    if (st.Nama) updated.NamaMurid = String(st.Nama).trim();
    if (st.Kelas) updated.Kelas = String(st.Kelas).trim();
    if (st.JenisKelamin) updated.JenisKelamin = normalizeGender_(st.JenisKelamin);
    if (st.StatusAktif) updated.StatusAktif = String(st.StatusAktif).trim().toUpperCase() === 'NONAKTIF' ? 'NONAKTIF' : 'AKTIF';
    updated.UpdatedAt = now;
    updateSheetRow_(SHEETS.GURU_WALI, r._rowIndex, updated);
  });
}

function syncBiodataFromStudentRecord_(st, prevSt) {
  if (!st || !st.MuridID) return;
  var bioRows = readSheetRows_(SHEETS.BIODATA);
  if (!bioRows.length) return;
  var np = padNisn10_(st.NISN);
  var kn = (st.Kelas && st.Nama) ? (String(st.Kelas).trim() + '|' + String(st.Nama).trim()).toLowerCase() : '';
  var knOld = (prevSt && prevSt.Kelas && prevSt.Nama) ? (String(prevSt.Kelas).trim() + '|' + String(prevSt.Nama).trim()).toLowerCase() : '';
  var now = nowIso_();

  for (var i = 0; i < bioRows.length; i++) {
    var b = bioRows[i];
    var bKn = (b.Kelas && b.NamaLengkap) ? (String(b.Kelas).trim() + '|' + String(b.NamaLengkap).trim()).toLowerCase() : '';
    var match = (b.MuridID && b.MuridID === st.MuridID) ||
      (np && padNisn10_(b.NISN) === np) ||
      (kn && bKn === kn) ||
      (knOld && bKn === knOld);
    if (!match) continue;
    var up = stripRowMeta_(b);
    up.MuridID = st.MuridID;
    if (st.NISN) up.NISN = padNisn10_(st.NISN);
    if (st.NIS) up.NIS = String(st.NIS).trim();
    if (st.Nama) up.NamaLengkap = String(st.Nama).trim();
    if (st.Kelas) up.Kelas = String(st.Kelas).trim();
    if (st.JenisKelamin) up.JenisKelamin = normalizeGender_(st.JenisKelamin);
    up.UpdatedAt = now;
    updateSheetRow_(SHEETS.BIODATA, b._rowIndex, up);
    break;
  }
}

function syncMasterAndBiodataFromGuruWaliFields_(idx, muridId, fields, forceOverwriteIfDifferent) {
  var st = idx.findStudent(muridId, fields.NISN, fields.Kelas, fields.NamaMurid);
  var bio = idx.findBiodata(muridId || (st && st.MuridID), fields.NISN || (st && st.NISN), fields.Kelas || (st && st.Kelas), fields.NamaMurid || (st && st.Nama));
  var now = nowIso_();
  var studentChangedResult = { created: false, updated: false, student: st };

  if (st) {
    var stUp = stripRowMeta_(st);
    var stChanged = false;
    var newNisn = padNisn10_(fields.NISN || '');
    if (newNisn && newNisn !== padNisn10_(stUp.NISN)) { stUp.NISN = newNisn; stChanged = true; }
    if (fields.NIS !== undefined && String(fields.NIS || '').trim() !== '' && String(fields.NIS).trim() !== String(stUp.NIS || '').trim()) {
      stUp.NIS = String(fields.NIS).trim(); stChanged = true;
    }
    if (fields.NamaMurid && String(fields.NamaMurid).trim() !== String(stUp.Nama || '').trim()) {
      stUp.Nama = String(fields.NamaMurid).trim(); stChanged = true;
    }
    if (fields.Kelas && String(fields.Kelas).trim() !== String(stUp.Kelas || '').trim()) {
      stUp.Kelas = String(fields.Kelas).trim(); stChanged = true;
    }
    if (fields.JenisKelamin) {
      var ng = normalizeGender_(fields.JenisKelamin);
      if (ng && ng !== normalizeGender_(stUp.JenisKelamin)) { stUp.JenisKelamin = ng; stChanged = true; }
    }
    if (fields.StatusAktif && String(fields.StatusAktif).trim().toUpperCase() !== String(stUp.StatusAktif || 'AKTIF').trim().toUpperCase()) {
      stUp.StatusAktif = String(fields.StatusAktif).trim().toUpperCase() === 'NONAKTIF' ? 'NONAKTIF' : 'AKTIF';
      stChanged = true;
    }
    if (stChanged) {
      stUp.UpdatedAt = now;
      if (st._rowIndex) updateSheetRow_(SHEETS.MURID, st._rowIndex, stUp);
      studentChangedResult.updated = true;
      studentChangedResult.student = Object.assign({}, stUp, { _rowIndex: st._rowIndex });
      if (typeof idx.registerStudent === 'function') idx.registerStudent(studentChangedResult.student);
    }
  } else if (fields.NamaMurid && fields.Kelas) {
    var shM = ensureSheet_(getSpreadsheet_(), SHEETS.MURID);
    var newStudent = {
      MuridID: muridId || ('MRD-' + generateRandomCode_(6)),
      NISN: padNisn10_(fields.NISN || ''),
      NIS: String(fields.NIS || '').trim(),
      Nama: String(fields.NamaMurid).trim(),
      JenisKelamin: normalizeGender_(fields.JenisKelamin || '') || 'Laki-laki',
      Kelas: String(fields.Kelas).trim(),
      StatusAktif: String(fields.StatusAktif || 'AKTIF').trim().toUpperCase() === 'NONAKTIF' ? 'NONAKTIF' : 'AKTIF',
      UpdatedAt: now
    };
    var rowArr = buildRowArray_(SHEETS.MURID, newStudent);
    shM.appendRow(rowArr);
    newStudent._rowIndex = shM.getLastRow();
    studentChangedResult.created = true;
    studentChangedResult.student = newStudent;
    if (typeof idx.registerStudent === 'function') idx.registerStudent(newStudent);
  }

  if (bio) {
    var bUp = stripRowMeta_(bio);
    var bChanged = false;
    var activeStudent = studentChangedResult.student;
    if (activeStudent && activeStudent.MuridID && bUp.MuridID !== activeStudent.MuridID) {
      bUp.MuridID = activeStudent.MuridID; bChanged = true;
    }
    if (fields.NamaMurid && String(fields.NamaMurid).trim() !== String(bUp.NamaLengkap || '').trim()) {
      bUp.NamaLengkap = String(fields.NamaMurid).trim(); bChanged = true;
    }
    if (fields.Kelas && String(fields.Kelas).trim() !== String(bUp.Kelas || '').trim()) {
      bUp.Kelas = String(fields.Kelas).trim(); bChanged = true;
    }
    var bNisn = padNisn10_(fields.NISN || '');
    if (bNisn && (!padNisn10_(bUp.NISN) || forceOverwriteIfDifferent) && bNisn !== padNisn10_(bUp.NISN)) { bUp.NISN = bNisn; bChanged = true; }
    if (fields.NIS && (!bUp.NIS || forceOverwriteIfDifferent) && String(fields.NIS).trim() !== String(bUp.NIS || '').trim()) { bUp.NIS = String(fields.NIS).trim(); bChanged = true; }
    if (fields.JenisKelamin) {
      var bg = normalizeGender_(fields.JenisKelamin);
      if (bg && (!bUp.JenisKelamin || forceOverwriteIfDifferent) && bg !== normalizeGender_(bUp.JenisKelamin)) { bUp.JenisKelamin = bg; bChanged = true; }
    }
    if (fields.NoWAMurid && (!String(bUp.NoWA || '').trim() || forceOverwriteIfDifferent) && fields.NoWAMurid !== String(bUp.NoWA || '').trim()) {
      bUp.NoWA = fields.NoWAMurid;
      bChanged = true;
    }
    if (fields.KontakOrtu && (!String(bUp.NoHPOrtu || '').trim() || forceOverwriteIfDifferent) && fields.KontakOrtu !== String(bUp.NoHPOrtu || '').trim()) {
      bUp.NoHPOrtu = fields.KontakOrtu;
      bChanged = true;
    }
    var curParentCombined = resolveBiodataParentName_(bUp);
    if (fields.NamaOrtu && !String(bUp.NamaAyah || '').trim() && !String(bUp.NamaIbu || '').trim() && !String(bUp.NamaWali || '').trim()) {
      bUp.NamaAyah = fields.NamaOrtu;
      bChanged = true;
    } else if (forceOverwriteIfDifferent && fields.NamaOrtu && fields.NamaOrtu !== curParentCombined && !String(bUp.NamaIbu || '').trim() && !String(bUp.NamaWali || '').trim()) {
      bUp.NamaAyah = fields.NamaOrtu;
      bChanged = true;
    }
    if (bChanged) {
      bUp.UpdatedAt = now;
      updateSheetRow_(SHEETS.BIODATA, bio._rowIndex, bUp);
    }
  }
  return studentChangedResult;
}

function backfillAllGuruWaliRows_() {
  var sh = ensureSheet_(getSpreadsheet_(), SHEETS.GURU_WALI);
  var gwRows = readSheetRows_(SHEETS.GURU_WALI);
  if (!gwRows.length) return 0;
  var idx = buildStudentAndBiodataIndex_(true);
  var now = nowIso_();
  var updated = 0;

  gwRows.forEach(function (r) {
    var st = idx.findStudent(r.MuridID, r.NISN, r.Kelas, r.NamaMurid);
    var resolvedMid = (st && st.MuridID) || r.MuridID || '';
    var bio = idx.findBiodata(resolvedMid, (st && st.NISN) || r.NISN, (st && st.Kelas) || r.Kelas, (st && st.Nama) || r.NamaMurid);
    var bioParent = resolveBiodataParentName_(bio);

    var nextObj = stripRowMeta_(r);
    nextObj.MuridID = resolvedMid;
    nextObj.NISN = padNisn10_((bio && bio.NISN) || (st && st.NISN) || r.NISN || '');
    nextObj.NIS = String((bio && bio.NIS) || (st && st.NIS) || r.NIS || '').trim();
    nextObj.NamaMurid = String((st && st.Nama) || (bio && bio.NamaLengkap) || r.NamaMurid || '').trim();
    nextObj.Kelas = String((st && st.Kelas) || (bio && bio.Kelas) || r.Kelas || '').trim();
    nextObj.JenisKelamin = normalizeGender_((bio && bio.JenisKelamin) || (st && st.JenisKelamin) || r.JenisKelamin || '');
    nextObj.NoWAMurid = String((bio && bio.NoWA) || r.NoWAMurid || '').trim();
    nextObj.NamaOrtu = bioParent || String(r.NamaOrtu || '').trim();
    nextObj.KontakOrtu = String((bio && bio.NoHPOrtu) || r.KontakOrtu || '').trim();

    if (nextObj.NISN !== String(r.NISN || '') ||
        nextObj.NIS !== String(r.NIS || '') ||
        nextObj.NamaMurid !== String(r.NamaMurid || '') ||
        nextObj.Kelas !== String(r.Kelas || '') ||
        nextObj.JenisKelamin !== String(r.JenisKelamin || '') ||
        nextObj.NoWAMurid !== String(r.NoWAMurid || '') ||
        nextObj.NamaOrtu !== String(r.NamaOrtu || '') ||
        nextObj.KontakOrtu !== String(r.KontakOrtu || '')) {
      nextObj.UpdatedAt = now;
      updateSheetRow_(SHEETS.GURU_WALI, r._rowIndex, nextObj);
      updated++;
    }
  });
  return updated;
}

function getEnrichedGuruWaliRows_() {
  var gwRows = readSheetCached_(SHEETS.GURU_WALI).map(stripRowMeta_);
  var idx = buildStudentAndBiodataIndex_(false);
  var teachers = getMergedTeachersWithNip_();

  var teacherById = {};
  var teacherByName = {};
  teachers.forEach(function (t) {
    if (t.GuruID) teacherById[t.GuruID] = t;
    if (t.NamaGuru) teacherByName[String(t.NamaGuru).trim().toLowerCase()] = t;
  });

  return gwRows.map(function (r) {
    var st = idx.findStudent(r.MuridID, r.NISN, r.Kelas, r.NamaMurid);
    var resolvedMuridId = (st && st.MuridID) || r.MuridID || '';
    var resolvedNama = (st && st.Nama) || r.NamaMurid || '';
    var resolvedKelas = (st && st.Kelas) || r.Kelas || '';
    var bio = idx.findBiodata(resolvedMuridId, (st && st.NISN) || r.NISN, resolvedKelas, resolvedNama);
    var tInfo = (r.GuruID && teacherById[r.GuruID]) || (r.NamaGuru ? teacherByName[String(r.NamaGuru).trim().toLowerCase()] : null);

    var resolvedGender = normalizeGender_((bio && bio.JenisKelamin) || (st && st.JenisKelamin) || r.JenisKelamin || '');
    var resolvedWa = String(r.NoWAMurid || (bio && bio.NoWA) || '').trim();
    var resolvedParent = String(r.NamaOrtu || resolveBiodataParentName_(bio) || '').trim();
    var resolvedParentWa = String(r.KontakOrtu || (bio && bio.NoHPOrtu) || '').trim();

    return {
      GuruWaliID: r.GuruWaliID || '',
      GuruID: r.GuruID || (tInfo ? tInfo.GuruID : ''),
      NamaGuru: r.NamaGuru || (tInfo ? tInfo.NamaGuru : ''),
      NIP: (tInfo && tInfo.NIP) ? tInfo.NIP : (r.NIP || ''),
      MuridID: resolvedMuridId,
      NISN: padNisn10_((bio && bio.NISN) || (st && st.NISN) || r.NISN || ''),
      NIS: String((bio && bio.NIS) || (st && st.NIS) || r.NIS || '').trim(),
      NamaMurid: resolvedNama,
      JenisKelamin: resolvedGender,
      Kelas: resolvedKelas,
      NoWAMurid: resolvedWa,
      NamaOrtu: resolvedParent,
      KontakOrtu: resolvedParentWa,
      BiodataStatus: (bio && bio.Status) || 'BELUM MENGISI',
      PasFotoFileId: (bio && bio.PasFotoFileId) || '',
      PasFotoUrl: (bio && bio.PasFotoUrl) || '',
      StatusAktif: r.StatusAktif || 'AKTIF',
      UpdatedAt: r.UpdatedAt || ''
    };
  });
}

function getGuruWaliList(token, params) {
  var user = requireAuth_(token);
  var rows = getEnrichedGuruWaliRows_();
  var isAdmin = user.role === 'Admin';
  if (!isAdmin) {
    rows = rows.filter(function (r) { return isSameTeacherUser_(r, user); });
  }
  if (params) {
    if (params.namaGuru) rows = rows.filter(function (r) { return String(r.NamaGuru || '').trim() === String(params.namaGuru).trim(); });
    if (params.kelas) rows = rows.filter(function (r) { return String(r.Kelas || '').trim() === String(params.kelas).trim(); });
  }
  rows.sort(function (a, b) {
    var kCmp = String(a.Kelas || '').localeCompare(String(b.Kelas || ''));
    return kCmp !== 0 ? kCmp : String(a.NamaMurid || '').localeCompare(String(b.NamaMurid || ''));
  });

  var idx = buildStudentAndBiodataIndex_(false);
  var gwByMid = {};
  readSheetCached_(SHEETS.GURU_WALI).forEach(function (g) {
    if (g.MuridID && !gwByMid[g.MuridID]) gwByMid[g.MuridID] = g;
  });

  var activeStudents = idx.studentRows.filter(function (s) {
    return String(s.StatusAktif || 'AKTIF').toUpperCase() !== 'NONAKTIF';
  }).map(function (s) {
    var clean = stripRowMeta_(s);
    var bio = idx.findBiodata(clean.MuridID, clean.NISN, clean.Kelas, clean.Nama);
    var gw = gwByMid[clean.MuridID] || null;
    clean.NISN = padNisn10_((bio && bio.NISN) || clean.NISN);
    clean.NIS = String((bio && bio.NIS) || clean.NIS || '').trim();
    clean.JenisKelamin = normalizeGender_((bio && bio.JenisKelamin) || clean.JenisKelamin || (gw && gw.JenisKelamin) || '');
    clean.NoWAMurid = String((bio && bio.NoWA) || (gw && gw.NoWAMurid) || '').trim();
    clean.NamaOrtu = resolveBiodataParentName_(bio) || String((gw && gw.NamaOrtu) || '').trim();
    clean.KontakOrtu = String((bio && bio.NoHPOrtu) || (gw && gw.KontakOrtu) || '').trim();
    clean.BiodataStatus = (bio && bio.Status) || 'BELUM MENGISI';
    clean.PasFotoFileId = (bio && bio.PasFotoFileId) || '';
    clean.PasFotoUrl = (bio && bio.PasFotoUrl) || '';
    return clean;
  });
  var teachers = getMergedTeachersWithNip_();

  return {
    ok: true,
    version: getDataVersion_(),
    kelasList: getAllKelasList_(),
    teachers: teachers,
    students: activeStudents,
    rows: rows
  };
}

function saveGuruWaliBatch(token, payload) {
  var user = requireRole_(token, ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL']);
  var isAdmin = user.role === 'Admin';
  var itemsInput = [];
  if (Array.isArray(payload.students) && payload.students.length) {
    itemsInput = payload.students;
  } else if (Array.isArray(payload.muridIds) && payload.muridIds.length) {
    itemsInput = payload.muridIds.map(function (x) { return { MuridID: String(x || '').trim() }; });
  }
  itemsInput = itemsInput.filter(function (x) {
    return x && (String(x.MuridID || '').trim() || (String(x.NamaMurid || x.Nama || '').trim() && String(x.Kelas || '').trim()));
  });
  if (!itemsInput.length) return { ok: false, error: 'Pilih minimal satu murid dari Data Murid atau isi Nama & Kelas murid baru.' };

  return withScriptLock_(function () {
    var teachers = getMergedTeachersWithNip_();
    var targetNama = isAdmin ? String(payload.namaGuru || '').trim() : String(user.namaLengkap || '').trim();
    var targetGuruId = String(payload.guruId || '').trim();
    var tObj = null;
    for (var ti = 0; ti < teachers.length; ti++) {
      if ((targetGuruId && teachers[ti].GuruID === targetGuruId) ||
          (targetNama && String(teachers[ti].NamaGuru || '').trim().toLowerCase() === targetNama.toLowerCase())) {
        tObj = teachers[ti];
        break;
      }
    }
    var namaGuruFinal = (tObj && tObj.NamaGuru) || targetNama;
    var nipFinal = (tObj && tObj.NIP) || (!isAdmin ? (user.nip || '') : String(payload.nip || '').trim());
    var guruIdFinal = (tObj && tObj.GuruID) || targetGuruId || '';
    if (!namaGuruFinal) return { ok: false, error: 'Pilih Guru Wali terlebih dahulu.' };

    var idx = buildStudentAndBiodataIndex_(true);
    var existing = readSheetRows_(SHEETS.GURU_WALI);
    var existingByKey = {};
    existing.forEach(function (e) {
      var mKey = String(e.MuridID || '').trim() || (String(e.Kelas || '').trim() + '|' + String(e.NamaMurid || '').trim()).toLowerCase();
      var key = String(e.NamaGuru || '').trim().toLowerCase() + '|' + mKey;
      existingByKey[key] = e;
    });

    var ss = getSpreadsheet_();
    var sh = ensureSheet_(ss, SHEETS.GURU_WALI);
    var now = nowIso_();
    var toAdd = [];
    var updatedCount = 0;
    var createdStudents = 0;
    var updatedStudents = 0;

    itemsInput.forEach(function (it) {
      var rawMid = String(it.MuridID || '').trim();
      var rawNisn = padNisn10_(it.NISN || '');
      var rawNama = String(it.NamaMurid || it.Nama || '').trim();
      var rawKelas = String(it.Kelas || '').trim();

      var matchedSt = idx.findStudent(rawMid, rawNisn, rawKelas, rawNama);
      var effNama = rawNama || (matchedSt && matchedSt.Nama) || '';
      var effKelas = rawKelas || (matchedSt && matchedSt.Kelas) || '';
      if (!effNama || !effKelas) return;

      var bio = idx.findBiodata((matchedSt && matchedSt.MuridID) || rawMid, rawNisn || (matchedSt && matchedSt.NISN), effKelas, effNama);
      var bioParent = resolveBiodataParentName_(bio);

      var rNisn = rawNisn || padNisn10_((bio && bio.NISN) || (matchedSt && matchedSt.NISN) || '');
      var rNis = String(it.NIS !== undefined && String(it.NIS).trim() !== '' ? it.NIS : ((bio && bio.NIS) || (matchedSt && matchedSt.NIS) || '')).trim();
      var rGender = normalizeGender_(String(it.JenisKelamin || '').trim() || (bio && bio.JenisKelamin) || (matchedSt && matchedSt.JenisKelamin) || '');
      var rWa = String(it.NoWAMurid !== undefined && String(it.NoWAMurid).trim() !== '' ? it.NoWAMurid : ((bio && bio.NoWA) || '')).trim();
      var rOrtu = String(it.NamaOrtu !== undefined && String(it.NamaOrtu).trim() !== '' ? it.NamaOrtu : bioParent).trim();
      var rKontakOrtu = String(it.KontakOrtu !== undefined && String(it.KontakOrtu).trim() !== '' ? it.KontakOrtu : ((bio && bio.NoHPOrtu) || '')).trim();
      var rStatus = String(it.StatusAktif || (matchedSt && matchedSt.StatusAktif) || 'AKTIF').trim().toUpperCase() === 'NONAKTIF' ? 'NONAKTIF' : 'AKTIF';

      var masterSync = syncMasterAndBiodataFromGuruWaliFields_(idx, matchedSt ? matchedSt.MuridID : rawMid, {
        NISN: rNisn,
        NIS: rNis,
        NamaMurid: effNama,
        Kelas: effKelas,
        JenisKelamin: rGender,
        NoWAMurid: rWa,
        NamaOrtu: rOrtu,
        KontakOrtu: rKontakOrtu,
        StatusAktif: rStatus
      }, false);
      if (masterSync.created) createdStudents++;
      else if (masterSync.updated) updatedStudents++;

      var finalStudent = masterSync.student;
      var finalMid = (finalStudent && finalStudent.MuridID) || rawMid;
      var key = namaGuruFinal.toLowerCase() + '|' + (finalMid || (effKelas + '|' + effNama).toLowerCase());
      var oldKey = namaGuruFinal.toLowerCase() + '|' + (effKelas + '|' + effNama).toLowerCase();
      var existingRow = existingByKey[key] || existingByKey[oldKey];

      if (existingRow) {
        var updObj = stripRowMeta_(existingRow);
        updObj.GuruID = guruIdFinal || updObj.GuruID;
        updObj.NIP = nipFinal || updObj.NIP;
        updObj.MuridID = finalMid || updObj.MuridID;
        updObj.NISN = rNisn || updObj.NISN;
        if (rNis || it.NIS !== undefined) updObj.NIS = rNis;
        updObj.NamaMurid = effNama;
        updObj.JenisKelamin = rGender || updObj.JenisKelamin;
        updObj.Kelas = effKelas;
        if (rWa || it.NoWAMurid !== undefined) updObj.NoWAMurid = rWa;
        if (rOrtu || it.NamaOrtu !== undefined) updObj.NamaOrtu = rOrtu;
        if (rKontakOrtu || it.KontakOrtu !== undefined) updObj.KontakOrtu = rKontakOrtu;
        updObj.StatusAktif = rStatus;
        updObj.UpdatedAt = now;
        if (existingRow._rowIndex) {
          updateSheetRow_(SHEETS.GURU_WALI, existingRow._rowIndex, updObj);
          updatedCount++;
        }
        return;
      }

      var recObj = {
        GuruWaliID: 'GW-' + generateRandomCode_(6),
        GuruID: guruIdFinal,
        NamaGuru: namaGuruFinal,
        NIP: nipFinal,
        MuridID: finalMid,
        NISN: rNisn,
        NIS: rNis,
        NamaMurid: effNama,
        JenisKelamin: rGender,
        Kelas: effKelas,
        NoWAMurid: rWa,
        NamaOrtu: rOrtu,
        KontakOrtu: rKontakOrtu,
        StatusAktif: rStatus,
        UpdatedAt: now
      };
      existingByKey[key] = recObj;
      toAdd.push(buildRowArray_(SHEETS.GURU_WALI, recObj));
    });

    if (toAdd.length) {
      sh.getRange(sh.getLastRow() + 1, 1, toAdd.length, toAdd[0].length).setValues(toAdd);
    }
    if (toAdd.length || updatedCount || createdStudents || updatedStudents) {
      bumpDataVersion_();
    }
    return {
      ok: true,
      inserted: toAdd.length,
      updated: updatedCount,
      createdStudents: createdStudents,
      updatedStudents: updatedStudents
    };
  });
}

function updateGuruWaliRow(token, payload) {
  var user = requireRole_(token, ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL']);
  var d = payload.item || payload;
  var id = String(d.GuruWaliID || '').trim();
  if (!id) return { ok: false, error: 'GuruWaliID wajib diisi.' };

  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.GURU_WALI);
    var idx = buildStudentAndBiodataIndex_(true);
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].GuruWaliID === id) {
        var r = stripRowMeta_(rows[i]);
        if (user.role !== 'Admin' && !isSameTeacherUser_(r, user)) {
          return { ok: false, error: 'FORBIDDEN: Hanya dapat mengubah perwalian Anda sendiri.' };
        }
        if (user.role === 'Admin') {
          if (d.GuruID !== undefined) r.GuruID = String(d.GuruID || '').trim();
          if (d.NamaGuru) r.NamaGuru = String(d.NamaGuru).trim();
          if (d.NIP !== undefined) r.NIP = String(d.NIP || '').trim();
        }
        if (d.NamaMurid && String(d.NamaMurid).trim()) r.NamaMurid = String(d.NamaMurid).trim();
        if (d.Kelas && String(d.Kelas).trim()) r.Kelas = String(d.Kelas).trim();
        if (d.NISN !== undefined) r.NISN = padNisn10_(d.NISN);
        if (d.NIS !== undefined) r.NIS = String(d.NIS || '').trim();
        if (d.JenisKelamin !== undefined) r.JenisKelamin = normalizeGender_(d.JenisKelamin);
        if (d.NoWAMurid !== undefined) r.NoWAMurid = String(d.NoWAMurid || '').trim();
        if (d.NamaOrtu !== undefined) r.NamaOrtu = String(d.NamaOrtu || '').trim();
        if (d.KontakOrtu !== undefined) r.KontakOrtu = String(d.KontakOrtu || '').trim();
        if (d.StatusAktif) r.StatusAktif = String(d.StatusAktif).trim().toUpperCase() === 'NONAKTIF' ? 'NONAKTIF' : 'AKTIF';
        r.UpdatedAt = nowIso_();
        var syncRes = syncMasterAndBiodataFromGuruWaliFields_(idx, r.MuridID, r, true);
        if (syncRes.student && syncRes.student.MuridID) r.MuridID = syncRes.student.MuridID;
        updateSheetRow_(SHEETS.GURU_WALI, rows[i]._rowIndex, r);
        bumpDataVersion_();
        return { ok: true };
      }
    }
    return { ok: false, error: 'Data perwalian Guru Wali tidak ditemukan.' };
  });
}

function deleteGuruWaliRow(token, payload) {
  var user = requireRole_(token, ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL']);
  var id = String(payload.guruWaliId || '').trim();
  if (!id) return { ok: false, error: 'GuruWaliID wajib diisi.' };
  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.GURU_WALI);
    var sh = ensureSheet_(getSpreadsheet_(), SHEETS.GURU_WALI);
    for (var i = rows.length - 1; i >= 0; i--) {
      if (rows[i].GuruWaliID === id) {
        if (user.role !== 'Admin' && !isSameTeacherUser_(rows[i], user)) {
          return { ok: false, error: 'FORBIDDEN: Tidak diizinkan menghapus perwalian guru lain.' };
        }
        sh.deleteRow(rows[i]._rowIndex);
        bumpDataVersion_();
        return { ok: true };
      }
    }
    return { ok: false, error: 'Data perwalian tidak ditemukan.' };
  });
}

function syncGuruWaliFromWaliKelas(token) {
  requireRole_(token, ['Admin']);
  return withScriptLock_(function () {
    var teachers = readSheetRows_(SHEETS.GURU).filter(function (g) {
      return g.WaliKelas && String(g.StatusAktif || 'AKTIF').toUpperCase() !== 'NONAKTIF';
    });
    var idx = buildStudentAndBiodataIndex_(true);
    var students = idx.studentRows.filter(function (s) {
      return s.Kelas && String(s.StatusAktif || 'AKTIF').toUpperCase() !== 'NONAKTIF';
    });
    var existing = readSheetRows_(SHEETS.GURU_WALI);
    var dupMap = {};
    existing.forEach(function (e) {
      dupMap[String(e.NamaGuru || '').trim().toLowerCase() + '|' + String(e.MuridID || '').trim()] = true;
    });

    var teacherByKelas = {};
    teachers.forEach(function (t) {
      var k = String(t.WaliKelas || '').trim();
      if (!teacherByKelas[k]) teacherByKelas[k] = [];
      teacherByKelas[k].push(t);
    });

    var ss = getSpreadsheet_();
    var sh = ensureSheet_(ss, SHEETS.GURU_WALI);
    var now = nowIso_();
    var toAdd = [];

    students.forEach(function (s) {
      var listT = teacherByKelas[String(s.Kelas || '').trim()] || [];
      var bio = idx.findBiodata(s.MuridID, s.NISN, s.Kelas, s.Nama);
      var bioParent = resolveBiodataParentName_(bio);
      listT.forEach(function (t) {
        var key = String(t.NamaGuru || '').trim().toLowerCase() + '|' + s.MuridID;
        if (dupMap[key]) return;
        dupMap[key] = true;
        toAdd.push(buildRowArray_(SHEETS.GURU_WALI, {
          GuruWaliID: 'GW-' + generateRandomCode_(6),
          GuruID: t.GuruID || '',
          NamaGuru: String(t.NamaGuru || '').trim(),
          NIP: String(t.NIP || '').trim(),
          MuridID: s.MuridID,
          NISN: padNisn10_((bio && bio.NISN) || s.NISN),
          NIS: String((bio && bio.NIS) || s.NIS || '').trim(),
          NamaMurid: String(s.Nama || '').trim(),
          JenisKelamin: normalizeGender_((bio && bio.JenisKelamin) || s.JenisKelamin || ''),
          Kelas: String(s.Kelas || '').trim(),
          NoWAMurid: String((bio && bio.NoWA) || '').trim(),
          NamaOrtu: bioParent,
          KontakOrtu: String((bio && bio.NoHPOrtu) || '').trim(),
          StatusAktif: 'AKTIF',
          UpdatedAt: now
        }));
      });
    });

    if (toAdd.length) {
      sh.getRange(sh.getLastRow() + 1, 1, toAdd.length, toAdd[0].length).setValues(toAdd);
      bumpDataVersion_();
    }
    return { ok: true, inserted: toAdd.length };
  });
}

function bulkImportGuruWali(token, payload) {
  requireRole_(token, ['Admin']);
  var list = payload.rows || [];
  if (!list.length) return { ok: false, error: 'Daftar perwalian Guru Wali kosong.' };

  return withScriptLock_(function () {
    var idx = buildStudentAndBiodataIndex_(true);
    var teachers = getMergedTeachersWithNip_();
    var tByName = {};
    teachers.forEach(function (t) {
      if (t.NamaGuru) tByName[String(t.NamaGuru).trim().toLowerCase()] = t;
    });

    var existing = readSheetRows_(SHEETS.GURU_WALI);
    var existingByKey = {};
    existing.forEach(function (e) {
      var mKey = String(e.MuridID || '').trim() || (String(e.Kelas || '').trim() + '|' + String(e.NamaMurid || '').trim()).toLowerCase();
      existingByKey[String(e.NamaGuru || '').trim().toLowerCase() + '|' + mKey] = e;
    });

    var ss = getSpreadsheet_();
    var sh = ensureSheet_(ss, SHEETS.GURU_WALI);
    var now = nowIso_();
    var toAdd = [];
    var updatedCount = 0;
    var createdStudents = 0;
    var updatedStudents = 0;

    list.forEach(function (item) {
      var namaGuru = String(item.NamaGuru || '').trim();
      var namaMurid = String(item.NamaMurid || '').trim();
      var kelas = String(item.Kelas || '').trim();
      if (!namaGuru || !namaMurid) return;

      var nisn = padNisn10_(item.NISN);
      var st = idx.findStudent('', nisn, kelas, namaMurid);
      var mid = (st && st.MuridID) || '';
      var bio = idx.findBiodata(mid, nisn || (st && st.NISN), (st && st.Kelas) || kelas, (st && st.Nama) || namaMurid);
      var bioParent = resolveBiodataParentName_(bio);

      var effNama = (st && st.Nama) || namaMurid;
      var effKelas = kelas || (st && st.Kelas) || '';
      var rNisn = nisn || padNisn10_((bio && bio.NISN) || (st ? st.NISN : ''));
      var rNis = String(item.NIS || (bio && bio.NIS) || (st ? st.NIS : '') || '').trim();
      var rGender = normalizeGender_(item.JenisKelamin || (bio && bio.JenisKelamin) || (st && st.JenisKelamin) || '');
      var rWa = String(item.NoWAMurid || (bio && bio.NoWA) || '').trim();
      var rOrtu = String(item.NamaOrtu || bioParent || '').trim();
      var rKontakOrtu = String(item.KontakOrtu || (bio && bio.NoHPOrtu) || '').trim();
      var rStatus = String(item.StatusAktif || (st && st.StatusAktif) || 'AKTIF').trim().toUpperCase() === 'NONAKTIF' ? 'NONAKTIF' : 'AKTIF';

      var masterSync = syncMasterAndBiodataFromGuruWaliFields_(idx, mid, {
        NISN: rNisn,
        NIS: rNis,
        NamaMurid: effNama,
        Kelas: effKelas,
        JenisKelamin: rGender,
        NoWAMurid: rWa,
        NamaOrtu: rOrtu,
        KontakOrtu: rKontakOrtu,
        StatusAktif: rStatus
      }, false);
      if (masterSync.created) createdStudents++;
      else if (masterSync.updated) updatedStudents++;

      var finalMid = (masterSync.student && masterSync.student.MuridID) || mid;
      var tObj = tByName[namaGuru.toLowerCase()];
      var key = namaGuru.toLowerCase() + '|' + (finalMid || (effKelas + '|' + effNama).toLowerCase());
      var oldKey = namaGuru.toLowerCase() + '|' + (effKelas + '|' + effNama).toLowerCase();
      var existingRow = existingByKey[key] || existingByKey[oldKey];

      if (existingRow) {
        var updObj = stripRowMeta_(existingRow);
        updObj.GuruID = (tObj && tObj.GuruID) || updObj.GuruID;
        updObj.NIP = (tObj && tObj.NIP) || String(item.NIP || '').trim() || updObj.NIP;
        updObj.MuridID = finalMid || updObj.MuridID;
        updObj.NISN = rNisn || updObj.NISN;
        if (rNis) updObj.NIS = rNis;
        updObj.NamaMurid = effNama;
        if (rGender) updObj.JenisKelamin = rGender;
        if (effKelas) updObj.Kelas = effKelas;
        if (rWa) updObj.NoWAMurid = rWa;
        if (rOrtu) updObj.NamaOrtu = rOrtu;
        if (rKontakOrtu) updObj.KontakOrtu = rKontakOrtu;
        updObj.StatusAktif = rStatus;
        updObj.UpdatedAt = now;
        if (existingRow._rowIndex) {
          updateSheetRow_(SHEETS.GURU_WALI, existingRow._rowIndex, updObj);
          updatedCount++;
        }
        return;
      }

      var recObj = {
        GuruWaliID: 'GW-' + generateRandomCode_(6),
        GuruID: (tObj && tObj.GuruID) || '',
        NamaGuru: namaGuru,
        NIP: (tObj && tObj.NIP) || String(item.NIP || '').trim(),
        MuridID: finalMid,
        NISN: rNisn,
        NIS: rNis,
        NamaMurid: effNama,
        JenisKelamin: rGender,
        Kelas: effKelas,
        NoWAMurid: rWa,
        NamaOrtu: rOrtu,
        KontakOrtu: rKontakOrtu,
        StatusAktif: rStatus,
        UpdatedAt: now
      };
      existingByKey[key] = recObj;
      toAdd.push(buildRowArray_(SHEETS.GURU_WALI, recObj));
    });

    if (toAdd.length) {
      sh.getRange(sh.getLastRow() + 1, 1, toAdd.length, toAdd[0].length).setValues(toAdd);
    }
    if (toAdd.length || updatedCount || createdStudents || updatedStudents) {
      bumpDataVersion_();
    }
    return {
      ok: true,
      inserted: toAdd.length,
      updated: updatedCount,
      createdStudents: createdStudents,
      updatedStudents: updatedStudents
    };
  });
}

function getKegiatanGuruWali(token, params) {
  var user = requireAuth_(token);
  var isAdmin = user.role === 'Admin';
  var settings = getSettingsMap_();
  var rows = readSheetCached_(SHEETS.KEGIATAN_GURU_WALI).map(stripRowMeta_);

  if (!isAdmin) {
    rows = rows.filter(function (r) {
      return isSameTeacherUser_(r, user) || String(r.DiinputOleh || '').trim().toLowerCase() === String(user.namaLengkap || '').trim().toLowerCase();
    });
  }
  if (params) {
    if (params.semester) rows = rows.filter(function (r) { return r.Semester === params.semester; });
    if (params.tahunAjaran) rows = rows.filter(function (r) { return r.TahunAjaran === params.tahunAjaran; });
    if (isAdmin && params.namaGuru) rows = rows.filter(function (r) { return r.NamaGuru === params.namaGuru; });
    if (params.kategori) rows = rows.filter(function (r) { return r.Kategori === params.kategori; });
    if (params.startDate) rows = rows.filter(function (r) { return r.Tanggal >= params.startDate; });
    if (params.endDate) rows = rows.filter(function (r) { return r.Tanggal <= params.endDate; });
  }
  rows.sort(function (a, b) {
    return String((b.Tanggal || '') + '|' + (b.CreatedAt || '')).localeCompare(String((a.Tanggal || '') + '|' + (a.CreatedAt || '')));
  });

  var gwRows = getEnrichedGuruWaliRows_().filter(function (x) {
    return String(x.StatusAktif || 'AKTIF').toUpperCase() !== 'NONAKTIF';
  });
  var activeStudents = readSheetCached_(SHEETS.MURID).filter(function (s) {
    return String(s.StatusAktif || 'AKTIF').toUpperCase() !== 'NONAKTIF';
  }).map(stripRowMeta_);

  return {
    ok: true,
    settings: settings,
    kelasList: getAllKelasList_(),
    teachers: getMergedTeachersWithNip_(),
    guruWaliList: isAdmin ? gwRows : gwRows.filter(function (r) { return isSameTeacherUser_(r, user); }),
    students: activeStudents,
    teacherSignatures: getTeacherSignaturesMap_(),
    teacherNips: getTeacherNipsMap_(),
    rows: rows
  };
}

function saveKegiatanGuruWali(token, payload) {
  var user = requireRole_(token, ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL']);
  var isAdmin = user.role === 'Admin';
  var d = payload.kegiatan || payload;
  var namaGuru = isAdmin ? String(d.NamaGuru || '').trim() : String(user.namaLengkap || d.NamaGuru || '').trim();
  if (!d.Tanggal || !namaGuru || !d.TopikMasalah) {
    return { ok: false, error: 'Tanggal, Nama Guru Wali, dan Topik/Masalah wajib diisi.' };
  }
  var muridIds = Array.isArray(d.muridIds) ? d.muridIds : [];
  var namaMuridList = String(d.NamaMuridList || '').trim();
  if (!muridIds.length && !namaMuridList) {
    return { ok: false, error: 'Pilih minimal 1 murid yang didampingi.' };
  }

  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.KEGIATAN_GURU_WALI);
    var existing = null;
    if (d.KegiatanGWID) {
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].KegiatanGWID === d.KegiatanGWID) {
          existing = rows[i];
          break;
        }
      }
      if (existing && !isAdmin && !isSameTeacherUser_(existing, user)) {
        return { ok: false, error: 'FORBIDDEN: Hanya dapat mengedit kegiatan milik sendiri.' };
      }
    }

    var nipsMap = getTeacherNipsMap_();
    var nipResolved = String(d.NIP || nipsMap[namaGuru.toLowerCase()] || (!isAdmin ? user.nip : '') || '').trim();
    var now = nowIso_();
    var obj = {
      KegiatanGWID: existing ? existing.KegiatanGWID : ('KGW-' + generateRandomCode_(6)),
      Tanggal: String(d.Tanggal).trim(),
      Semester: String(d.Semester || '').trim(),
      TahunAjaran: String(d.TahunAjaran || '').trim(),
      GuruID: String(d.GuruID || (existing ? existing.GuruID : '') || '').trim(),
      NamaGuru: namaGuru,
      NIP: nipResolved,
      MuridIdsJson: JSON.stringify(muridIds),
      NamaMuridList: namaMuridList,
      Kategori: String(d.Kategori || 'Individu').trim(),
      TopikMasalah: String(d.TopikMasalah || '').trim(),
      TindakLanjut: String(d.TindakLanjut || '').trim(),
      Keterangan: String(d.Keterangan || '').trim(),
      BuktiMode: String(d.BuktiMode || 'URL').trim(),
      BuktiJson: typeof d.BuktiJson === 'string' ? d.BuktiJson : JSON.stringify(d.buktiList || []),
      TtdDataUrl: String(d.TtdDataUrl || (existing ? existing.TtdDataUrl : '') || ''),
      DiinputOleh: existing ? existing.DiinputOleh : user.namaLengkap,
      CreatedAt: existing ? existing.CreatedAt : now,
      UpdatedAt: now
    };
    if (existing) updateSheetRow_(SHEETS.KEGIATAN_GURU_WALI, existing._rowIndex, obj);
    else appendSheetRow_(SHEETS.KEGIATAN_GURU_WALI, obj);
    bumpDataVersion_();
    return { ok: true, kegiatan: obj };
  });
}

function deleteKegiatanGuruWali(token, payload) {
  var user = requireRole_(token, ['Admin', 'Wali Kelas', 'Guru BK', 'Instruktur PKL']);
  var isAdmin = user.role === 'Admin';
  var id = String(payload.kegiatanGwId || '').trim();
  if (!id) return { ok: false, error: 'KegiatanGWID wajib diisi.' };
  return withScriptLock_(function () {
    var rows = readSheetRows_(SHEETS.KEGIATAN_GURU_WALI);
    var sh = ensureSheet_(getSpreadsheet_(), SHEETS.KEGIATAN_GURU_WALI);
    for (var i = rows.length - 1; i >= 0; i--) {
      if (rows[i].KegiatanGWID === id) {
        if (!isAdmin && !isSameTeacherUser_(rows[i], user)) {
          return { ok: false, error: 'FORBIDDEN: Hanya dapat menghapus kegiatan milik sendiri.' };
        }
        trashDriveFilesFromBuktiJson_(rows[i].BuktiJson);
        sh.deleteRow(rows[i]._rowIndex);
        bumpDataVersion_();
        return { ok: true };
      }
    }
    return { ok: false, error: 'Kegiatan Guru Wali tidak ditemukan.' };
  });
}

function stripRowMeta_(row) {
  var out = {};
  Object.keys(row).forEach(function (k) {
    if (k !== '_rowIndex') out[k] = row[k];
  });
  return out;
}
