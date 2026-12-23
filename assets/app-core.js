/**
 * Core Frontend Library: Dual-Mode GAS/GitHub Pages Client, SWR Cache,
 * App Shell (Desktop Sidebar + Dynamic Mobile Bottom Nav by Role),
 * Multi-Evidence Manager & Image Compressor
 */
(function (global) {
  'use strict';

  var DB_SCOPE = '_' + String((global.APP_CONFIG && global.APP_CONFIG.SPREADSHEET_ID) || 'default').replace(/[^a-zA-Z0-9]/g, '').slice(-8);
  var CACHE_PREFIX = 'sipmurid_cache' + DB_SCOPE + '_';
  var URL_OVERRIDE_KEY = 'sipmurid_webapp_url_override' + DB_SCOPE;
  var TOKEN_KEY = 'sipmurid_auth_token' + DB_SCOPE;
  var USER_KEY = 'sipmurid_auth_user' + DB_SCOPE;
  var SETTINGS_KEY = 'sipmurid_settings_cache' + DB_SCOPE;

  (function purgeStaleCacheOnDeploy() {
    try {
      var ver = (global.APP_CONFIG && global.APP_CONFIG.APP_VERSION) || '';
      var dbId = (global.APP_CONFIG && global.APP_CONFIG.SPREADSHEET_ID) || '';
      var prev = localStorage.getItem('sipmurid_app_ver') || '';
      var prevDb = localStorage.getItem('sipmurid_active_db') || '';
      if ((ver && ver !== prev) || (dbId && dbId !== prevDb)) {
        for (var i = sessionStorage.length - 1; i >= 0; i--) {
          var k = sessionStorage.key(i);
          if (k && k.indexOf('sip_apicache_') === 0) sessionStorage.removeItem(k);
        }
        try {
          Object.keys(localStorage).forEach(function (lk) {
            if (lk.indexOf(CACHE_PREFIX) === 0 || lk === 'sipmurid_settings_cache') {
              localStorage.removeItem(lk);
            }
          });
        } catch (e2) {}
        if (dbId && dbId !== prevDb) {
          ['sipmurid_auth_token', 'sipmurid_auth_user', 'sipmurid_settings_cache', 'sipmurid_webapp_url_override'].forEach(function (legacyKey) {
            localStorage.removeItem(legacyKey);
          });
          localStorage.setItem('sipmurid_active_db', dbId);
        }
        if (ver) localStorage.setItem('sipmurid_app_ver', ver);
      }
    } catch (e) {}
  })();

  function isRunningInsideGas() {
    return typeof google !== 'undefined' && google.script && google.script.run;
  }

  function isValidGasExecUrl(url) {
    if (!url || typeof url !== 'string') return false;
    return /^https:\/\/script\.google\.com\/(a\/[^/]+\/)?macros\/s\/[a-zA-Z0-9_-]+\/exec(\?.*)?$/.test(url.trim());
  }

  function getActiveWebAppUrl() {
    try {
      var ov = localStorage.getItem(URL_OVERRIDE_KEY);
      if (isValidGasExecUrl(ov)) return ov.trim();
    } catch (e) {}
    var cfg = global.APP_CONFIG || {};
    if (isValidGasExecUrl(cfg.DEFAULT_WEB_APP_URL)) return cfg.DEFAULT_WEB_APP_URL.trim();
    return '';
  }

  function setWebAppUrlOverride(url) {
    if (!url) {
      localStorage.removeItem(URL_OVERRIDE_KEY);
      return true;
    }
    if (!isValidGasExecUrl(url)) return false;
    localStorage.setItem(URL_OVERRIDE_KEY, url.trim());
    return true;
  }

  var READ_CACHE_ACTIONS = {
    getPublicBootstrap: 60000,
    getAdminBootstrap: 60000,
    getSettings: 60000,
    getStudents: 45000,
    getTeachers: 45000,
    getGuruWaliList: 45000,
    getMajors: 60000,
    getSubjects: 60000,
    getBiodataList: 30000,
    getAttendanceRecap: 30000,
    getIncidents: 30000,
    getJournals: 30000,
    getKegiatanGuruWali: 30000,
    getDashboardSummary: 30000,
    getUsers: 45000,
    getAssetDataUrl: 300000
  };
  var memApiCache = {};

  function invalidateApiCache() {
    memApiCache = {};
    try {
      var keys = [];
      for (var i = 0; i < sessionStorage.length; i++) {
        var k = sessionStorage.key(i);
        if (k && k.indexOf('sip_apicache_') === 0) keys.push(k);
      }
      keys.forEach(function (k) { sessionStorage.removeItem(k); });
    } catch (e) {}
    try {
      ['students_list', 'guru_wali_list', 'kegiatan_guru_wali_list', 'biodata_list', 'pub_bootstrap', 'dashboard_summary', 'teachers_list'].forEach(function (swrKey) {
        localStorage.removeItem(CACHE_PREFIX + swrKey);
      });
    } catch (e2) {}
  }

  function getCachedApiResponse(cacheKey, ttl) {
    var now = Date.now();
    var m = memApiCache[cacheKey];
    if (m && now - m.ts < ttl) return m.data;
    try {
      var raw = sessionStorage.getItem('sip_apicache_' + cacheKey);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && now - parsed.ts < ttl) {
          memApiCache[cacheKey] = parsed;
          return parsed.data;
        }
      }
    } catch (e) {}
    return null;
  }

  function setCachedApiResponse(cacheKey, data) {
    var entry = { ts: Date.now(), data: data };
    memApiCache[cacheKey] = entry;
    try {
      sessionStorage.setItem('sip_apicache_' + cacheKey, JSON.stringify(entry));
    } catch (e) {}
  }

  async function apiCall(action, payload, options) {
    options = options || {};
    var bodyPayload = Object.assign({}, payload || {}, { action: action });
    var token = getAuthToken();
    if (token && !bodyPayload.token) bodyPayload.token = token;

    var ttl = READ_CACHE_ACTIONS[action];
    var cacheKey = ttl ? (action + ':' + JSON.stringify(payload || {}) + ':' + (token || '').slice(0, 8)) : '';
    if (ttl && !options.bypassCache) {
      var hit = getCachedApiResponse(cacheKey, ttl);
      if (hit) return hit;
    }
    if (!ttl && action !== 'health' && action !== 'getAttendanceSession' && action !== 'getPublicStudentForm') {
      invalidateApiCache();
    }

    if (isRunningInsideGas()) {
      return new Promise(function (resolve, reject) {
        google.script.run
          .withSuccessHandler(function (res) {
            if (res && res.ok === false && String(res.error || '').indexOf('AUTH_REQUIRED') === 0) {
              handleUnauthorized();
            }
            resolve(res);
          })
          .withFailureHandler(function (err) {
            reject(new Error(err && err.message ? err.message : String(err)));
          })
          .rpcCall(action, bodyPayload);
      });
    }

    var baseUrl = getActiveWebAppUrl();
    if (!baseUrl) {
      throw new Error('URL Web App Apps Script (/exec) belum dikonfigurasi. Atur di halaman Login atau Pengaturan Sistem.');
    }

    var method = options.method || 'POST';
    var timeoutMs = options.timeoutMs || (action === 'uploadFileToDrive' ? 45000 : 25000);
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, timeoutMs);

    try {
      var resp;
      if (method === 'GET') {
        var qs = new URLSearchParams();
        Object.keys(bodyPayload).forEach(function (k) {
          if (bodyPayload[k] !== undefined && bodyPayload[k] !== null) {
            qs.set(k, String(bodyPayload[k]));
          }
        });
        qs.set('_t', String(Date.now()));
        var sep = baseUrl.indexOf('?') === -1 ? '?' : '&';
        resp = await fetch(baseUrl + sep + qs.toString(), {
          method: 'GET',
          redirect: 'follow',
          signal: controller.signal
        });
      } else {
        resp = await fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          redirect: 'follow',
          body: JSON.stringify(bodyPayload),
          signal: controller.signal
        });
      }
      var text = await resp.text();
      var data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        if (text.indexOf('accounts.google.com') !== -1 || text.indexOf('ServiceLogin') !== -1) {
          throw new Error('Web App Apps Script memerlukan izin akses "Anyone" (belum dibuka untuk publik/eksternal).');
        }
        throw new Error('Respon server bukan JSON valid.');
      }
      if (data && data.ok === false && String(data.error || '').indexOf('AUTH_REQUIRED') === 0) {
        handleUnauthorized();
      }
      if (ttl && data && data.ok) {
        setCachedApiResponse(cacheKey, data);
      }
      return data;
    } catch (err) {
      if (err && err.name === 'AbortError') {
        throw new Error('Koneksi ke server melebihi batas waktu (' + Math.round(timeoutMs / 1000) + ' dtk). Periksa jaringan Anda.');
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  /* ==================== SWR LOCAL CACHE ==================== */
  function readSwr(key) {
    try {
      var raw = localStorage.getItem(CACHE_PREFIX + key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function writeSwr(key, value) {
    try {
      localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ ts: Date.now(), data: value }));
    } catch (e) {}
  }

  async function swrFetch(cacheKey, fetcher, onData) {
    var cached = readSwr(cacheKey);
    if (cached && cached.data) {
      onData(cached.data, true);
    }
    try {
      var fresh = await fetcher();
      if (fresh && fresh.ok) {
        writeSwr(cacheKey, fresh);
        onData(fresh, false);
      }
      return fresh;
    } catch (err) {
      if (!cached) throw err;
      return cached.data;
    }
  }

  /* ==================== AUTH & SESSION ==================== */
  function getAuthToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; }
  }

  function getAuthUser() {
    try {
      var raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function setAuthSession(token, user, settings) {
    invalidateApiCache();
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    if (settings) localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }

  function clearAuthSession() {
    invalidateApiCache();
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    try {
      Object.keys(localStorage).forEach(function (k) {
        if (k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE_PREFIX + 'pub_bootstrap') {
          localStorage.removeItem(k);
        }
      });
    } catch (e) {}
  }

  function getCachedSettings() {
    try {
      var raw = localStorage.getItem(SETTINGS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }

  function setCachedSettings(settings) {
    try {
      if (settings) localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {}
  }

  function clearLocalDataCachesOnly() {
    invalidateApiCache();
    try {
      Object.keys(localStorage).forEach(function (k) {
        if (k.indexOf(CACHE_PREFIX) === 0 || k === 'sipmurid_settings_cache') {
          localStorage.removeItem(k);
        }
      });
    } catch (e) {}
  }

  async function clearAllWebCacheAndReload(btnEl) {
    if (btnEl) {
      btnEl.disabled = true;
      var svg = btnEl.querySelector('svg');
      if (svg) svg.classList.add('animate-spin');
    }
    var freshSettings = null;
    try {
      if (getAuthToken()) {
        var res = await apiCall('clearCache', {}, { bypassCache: true, timeoutMs: 8000 });
        if (res && res.ok && res.settings) freshSettings = res.settings;
      }
    } catch (e) {}

    clearLocalDataCachesOnly();
    try {
      if (freshSettings) {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(freshSettings));
      } else {
        localStorage.removeItem(SETTINGS_KEY);
      }
      localStorage.removeItem('sipmurid_app_ver');
    } catch (e) {}

    try {
      if (global.caches && typeof global.caches.keys === 'function') {
        var cacheNames = await global.caches.keys();
        await Promise.all(cacheNames.map(function (name) { return global.caches.delete(name); }));
      }
    } catch (e) {}

    try { sessionStorage.setItem('sip_cache_just_cleared', '1'); } catch (e) {}
    global.location.reload();
  }

  function handleUnauthorized() {
    clearAuthSession();
    var file = getCurrentPageFile();
    if (file !== 'index.html' && file !== 'login.html' && file !== '') {
      window.location.href = 'login.html?expired=1';
    }
  }

  async function requireAuthPage(allowedRoles) {
    var token = getAuthToken();
    var user = getAuthUser();
    if (!token || !user) {
      window.location.href = 'login.html?next=' + encodeURIComponent(getCurrentPageFile());
      return null;
    }
    if (allowedRoles && allowedRoles.length && allowedRoles.indexOf(user.role) === -1) {
      showToast('Akses ditolak untuk role ' + user.role, 'error');
      setTimeout(function () { window.location.href = 'dashboard.html'; }, 900);
      return null;
    }
    // Verifikasi background ringan tanpa memblokir render cepat
    apiCall('verifySession', { token: token }).then(function (res) {
      if (res && res.ok && res.user) {
        setAuthSession(token, res.user, res.settings);
      } else if (res && res.ok === false) {
        handleUnauthorized();
      }
    }).catch(function () {});
    return user;
  }

  async function doLogout() {
    var token = getAuthToken();
    try { if (token) await apiCall('logout', { token: token }); } catch (e) {}
    clearAuthSession();
    window.location.href = 'login.html';
  }

  /* ==================== SANITIZATION & FORMAT ==================== */
  function padNisn10(val) {
    var s = String(val || '').trim();
    if (!s) return '';
    if (/^\d+$/.test(s) && s.length < 10) {
      while (s.length < 10) s = '0' + s;
    }
    return s;
  }

  function normalizeGender(val) {
    var s = String(val || '').trim().toUpperCase();
    if (s === 'L' || s === 'LAKI-LAKI' || s === 'LAKI' || s === 'PRIA') return 'Laki-laki';
    if (s === 'P' || s === 'PEREMPUAN' || s === 'WANITA') return 'Perempuan';
    return String(val || '').trim();
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function todayYmd() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function formatDateId(ymd) {
    if (!ymd) return '-';
    var parts = String(ymd).slice(0, 10).split('-');
    if (parts.length !== 3) return ymd;
    var bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    var idx = parseInt(parts[1], 10) - 1;
    return parts[2] + ' ' + (bulan[idx] || parts[1]) + ' ' + parts[0];
  }

  function formatDateLongId(ymd) {
    if (!ymd) return '-';
    var s = String(ymd).trim();
    var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (!m) return s;
    var bulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    var idx = parseInt(m[2], 10) - 1;
    var dd = String(parseInt(m[3], 10)).padStart(2, '0');
    return dd + ' ' + (bulan[idx] || m[2]) + ' ' + m[1];
  }

  function getDriveThumbUrl(fileIdOrUrl) {
    if (!fileIdOrUrl) return '';
    var s = String(fileIdOrUrl).trim();
    var m = s.match(/\/d\/([a-zA-Z0-9_-]{10,})/) || s.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
    var id = m ? m[1] : (/^[a-zA-Z0-9_-]{15,}$/.test(s) ? s : '');
    if (id) return 'https://lh3.googleusercontent.com/d/' + id + '=w800';
    return s;
  }

  function getCurrentPageFile() {
    var p = window.location.pathname.split('/').pop() || 'index.html';
    return p.split('?')[0];
  }

  /* ==================== ICONS (Phosphor / Clean Inline Paths) ==================== */
  function iconSvg(name, cls) {
    cls = cls || 'w-5 h-5';
    var paths = {
      dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
      students: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
      teachers: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      attendance: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4"/>',
      incident: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
      recap: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
      settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
      profile: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      users: '<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/>',
      form: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
      login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/>',
      logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
      menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
      pdf: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M12 18v-6"/><path d="M9 15l3 3 3-3"/>',
      plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
      trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
      link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
      upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
      edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
      eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
      unlock: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
      check: '<polyline points="20 6 9 17 4 12"/>',
      copy: '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
      book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
      shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
      refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>'
    };
    return '<svg class="' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (paths[name] || paths.dashboard) + '</svg>';
  }

  /* ==================== POPUP NOTIFIKASI & KONFIRMASI ==================== */
  var activePopupTimer = null;

  function getPopupMeta(type) {
    if (type === 'success') {
      return {
        cls: 'popup-success',
        title: 'Pemberitahuan Berhasil',
        btnCls: 'flat-btn flat-btn-primary text-xs px-5',
        svg: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="20 6 9 17 4 12"/></svg>'
      };
    }
    if (type === 'error') {
      return {
        cls: 'popup-error',
        title: 'Peringatan Kesalahan',
        btnCls: 'flat-btn flat-btn-danger text-xs px-5',
        svg: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'
      };
    }
    if (type === 'warn') {
      return {
        cls: 'popup-warn',
        title: 'Peringatan',
        btnCls: 'flat-btn flat-btn-primary text-xs px-5',
        svg: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
      };
    }
    return {
      cls: 'popup-info',
      title: 'Informasi',
      btnCls: 'flat-btn flat-btn-info text-xs px-5',
      svg: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };
  }

  function showToast(msg, type, options) {
    if (activePopupTimer) {
      clearTimeout(activePopupTimer);
      activePopupTimer = null;
    }
    var prev = document.getElementById('app-popup-backdrop');
    if (prev) prev.remove();

    var kind = type || 'info';
    var meta = getPopupMeta(kind);
    var titleText = (options && options.title) ? escapeHtml(options.title) : meta.title;
    var bd = document.createElement('div');
    bd.id = 'app-popup-backdrop';
    bd.className = 'popup-backdrop';
    bd.setAttribute('role', 'dialog');
    bd.setAttribute('aria-modal', 'true');
    bd.innerHTML = '' +
      '<div class="popup-dialog ' + meta.cls + '">' +
        '<div class="p-5 flex items-start gap-3.5">' +
          '<div class="popup-icon-badge">' + meta.svg + '</div>' +
          '<div class="flex-1 min-w-0">' +
            '<div class="text-sm font-extrabold text-slate-900">' + titleText + '</div>' +
            '<div class="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed break-words">' + escapeHtml(msg || '') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="px-5 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">' +
          '<button type="button" id="app-popup-ok" class="' + meta.btnCls + '">OK</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(bd);

    function closePopup() {
      if (activePopupTimer) {
        clearTimeout(activePopupTimer);
        activePopupTimer = null;
      }
      document.removeEventListener('keydown', onKey);
      if (bd.parentNode) bd.remove();
    }
    function onKey(ev) {
      if (ev.key === 'Escape' || ev.key === 'Enter') closePopup();
    }
    document.addEventListener('keydown', onKey);
    bd.addEventListener('click', function (ev) {
      if (ev.target === bd) closePopup();
    });
    var okBtn = document.getElementById('app-popup-ok');
    if (okBtn) okBtn.addEventListener('click', closePopup);

    if (kind === 'info' || kind === 'success') {
      var delay = kind === 'info' ? 2400 : 3200;
      activePopupTimer = setTimeout(closePopup, delay);
      var dlg = bd.querySelector('.popup-dialog');
      if (dlg) {
        dlg.addEventListener('mouseenter', function () {
          if (activePopupTimer) { clearTimeout(activePopupTimer); activePopupTimer = null; }
        });
      }
    }
  }

  function confirmPopup(msg, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var prev = document.getElementById('app-confirm-backdrop');
      if (prev) prev.remove();

      var isDanger = /hapus|delete/i.test(String(msg || '') + ' ' + String(opts.confirmText || ''));
      var meta = getPopupMeta('warn');
      var bd = document.createElement('div');
      bd.id = 'app-confirm-backdrop';
      bd.className = 'popup-backdrop';
      bd.style.zIndex = '130';
      bd.setAttribute('role', 'alertdialog');
      bd.setAttribute('aria-modal', 'true');
      bd.innerHTML = '' +
        '<div class="popup-dialog ' + (isDanger ? 'popup-error' : 'popup-warn') + '">' +
          '<div class="p-5 flex items-start gap-3.5">' +
            '<div class="popup-icon-badge">' + meta.svg + '</div>' +
            '<div class="flex-1 min-w-0">' +
              '<div class="text-sm font-extrabold text-slate-900">' + escapeHtml(opts.title || 'Konfirmasi Tindakan') + '</div>' +
              '<div class="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed break-words">' + escapeHtml(msg || '') + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="px-5 py-3 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">' +
            '<button type="button" id="app-confirm-cancel" class="flat-btn flat-btn-secondary text-xs px-4">' + escapeHtml(opts.cancelText || 'Batal') + '</button>' +
            '<button type="button" id="app-confirm-yes" class="flat-btn ' + (isDanger ? 'flat-btn-danger' : 'flat-btn-primary') + ' text-xs px-4">' + escapeHtml(opts.confirmText || (isDanger ? 'Ya, Hapus' : 'Ya, Lanjutkan')) + '</button>' +
          '</div>' +
        '</div>';

      document.body.appendChild(bd);

      function finish(val) {
        document.removeEventListener('keydown', onKey);
        if (bd.parentNode) bd.remove();
        resolve(val);
      }
      function onKey(ev) {
        if (ev.key === 'Escape') finish(false);
      }
      document.addEventListener('keydown', onKey);
      bd.addEventListener('click', function (ev) {
        if (ev.target === bd) finish(false);
      });
      document.getElementById('app-confirm-cancel').addEventListener('click', function () { finish(false); });
      document.getElementById('app-confirm-yes').addEventListener('click', function () { finish(true); });
    });
  }

  function renderAdminShell(opts) {
    opts = opts || {};
    var user = opts.user || getAuthUser() || { namaLengkap: 'Staf', role: 'Wali Kelas' };
    var cfg = global.APP_CONFIG || {};
    var settings = getCachedSettings();
    var logoId = settings.LOGO_FILE_ID || cfg.DEFAULT_LOGO_ID;
    var logoSrc = getDriveThumbUrl(logoId);
    var sekolah = settings.NAMA_SEKOLAH || cfg.DEFAULT_NAMA_SEKOLAH || 'SMK Negeri FYJ Channel';
    var currentFile = getCurrentPageFile();
    var groups = cfg.ADMIN_MENU_GROUPS || [];

    var sidebarHtml = '' +
      '<aside id="app-sidebar" class="app-sidebar">' +
        '<div class="p-4 border-b border-teal-100 bg-gradient-to-r from-teal-50/90 via-sky-50/70 to-white flex items-center gap-3">' +
          '<img src="' + escapeHtml(logoSrc) + '" alt="Logo" class="w-10 h-10 rounded-lg object-contain bg-white border border-teal-200 p-1 shadow-xs" onerror="this.style.display=\'none\'">' +
          '<div class="min-w-0">' +
            '<div class="font-bold text-sm text-slate-900 truncate">' + escapeHtml(sekolah) + '</div>' +
            '<div class="text-xs text-teal-700 font-semibold">' + escapeHtml(user.role) + (user.waliKelas ? ' · ' + escapeHtml(user.waliKelas) : '') + '</div>' +
          '</div>' +
        '</div>' +
        '<nav class="flex-1 overflow-y-auto p-3 space-y-2">';

    var activeGroupIdx = -1;
    groups.forEach(function (grp, idx) {
      var hasActive = grp.items.some(function (it) { return currentFile === it.href; });
      if (hasActive) activeGroupIdx = idx;
    });
    if (activeGroupIdx === -1) activeGroupIdx = 0;

    groups.forEach(function (grp, idx) {
      var visibleItems = grp.items.filter(function (it) {
        return !it.roles || it.roles.indexOf(user.role) !== -1;
      });
      if (!visibleItems.length) return;
      var isSingleDirect = visibleItems.length === 1 && grp.group === 'Utama';
      if (isSingleDirect) {
        var single = visibleItems[0];
        var actSingle = currentFile === single.href ? ' active' : '';
        sidebarHtml += '<div class="pb-1">' +
          '<a href="' + escapeHtml(single.href) + '" class="sidebar-link' + actSingle + '">' +
            iconSvg(single.icon, 'w-4 h-4 shrink-0') +
            '<span>' + escapeHtml(single.label) + '</span></a></div>';
        return;
      }

      var groupThemeMap = {
        'Database': { cls: 'grp-theme-db', icon: 'users' },
        'Input Wali': { cls: 'grp-theme-input', icon: 'calendar' },
        'Hasil Data': { cls: 'grp-theme-hasil', icon: 'doc' },
        'Pengaturan': { cls: 'grp-theme-pengaturan', icon: 'settings' }
      };
      var gTheme = groupThemeMap[grp.group] || { cls: 'grp-theme-db', icon: 'doc' };
      var isOpen = idx === activeGroupIdx;
      sidebarHtml += '<div class="sidebar-acc-group">' +
        '<button type="button" data-acc-idx="' + idx + '" class="sidebar-group-btn ' + gTheme.cls + (isOpen ? ' open' : '') + '">' +
          '<span class="flex items-center gap-2">' +
            '<span class="grp-icon-dot">' + iconSvg(gTheme.icon, 'w-3.5 h-3.5') + '</span>' +
            '<span>' + escapeHtml(grp.group) + '</span>' +
          '</span>' +
          '<svg class="chevron w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="6 9 12 15 18 9"/></svg>' +
        '</button>' +
        '<div data-acc-panel="' + idx + '" class="morph-collapse' + (isOpen ? ' open' : '') + '">' +
          '<div class="space-y-1 pt-1 pl-1">';
      visibleItems.forEach(function (it) {
        var active = currentFile === it.href ? ' active' : '';
        sidebarHtml += '<a href="' + escapeHtml(it.href) + '" class="sidebar-link' + active + '">' +
          iconSvg(it.icon, 'w-4 h-4 shrink-0') +
          '<span>' + escapeHtml(it.label) + '</span></a>';
      });
      sidebarHtml += '</div></div></div>';
    });

    sidebarHtml += '</nav>' +
      '<div class="p-3 border-t border-slate-200 space-y-2">' +
        '<a href="form-murid.html" class="sidebar-link text-xs text-slate-500">' + iconSvg('form', 'w-4 h-4') + '<span>Buka Form Murid Publik</span></a>' +
        '<button type="button" onclick="AppCore.doLogout()" class="w-full flat-btn flat-btn-danger text-xs py-2">' + iconSvg('logout', 'w-4 h-4') + '<span>Keluar</span></button>' +
      '</div></aside>';

    var nameParts = String(user.namaLengkap || 'U').trim().split(/\s+/).filter(Boolean);
    var initials = nameParts.length >= 2
      ? (nameParts[0].charAt(0) + nameParts[1].charAt(0)).toUpperCase()
      : String(user.namaLengkap || 'U').slice(0, 2).toUpperCase();
    var userSub = (user.nip && user.nip !== '-')
      ? ('NIP. ' + user.nip)
      : ('@' + (user.username || 'user'));
    if (user.waliKelas) userSub += ' · ' + user.waliKelas;
    var roleText = (user.role || 'Pengguna') + (String(user.guruWali || '').toUpperCase() === 'YA' ? ' · Guru Wali' : '');

    var topbarHtml = '' +
      '<header class="app-topbar">' +
        '<div class="flex items-center gap-2.5 min-w-0 flex-1">' +
          '<button type="button" id="btn-sidebar-toggle" class="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 shrink-0" aria-label="Buka Menu">' +
            iconSvg('menu', 'w-5 h-5') +
          '</button>' +
          '<div class="min-w-0 flex-1">' +
            '<h1 class="text-sm sm:text-lg font-bold text-slate-900 leading-tight truncate">' + escapeHtml(opts.title || 'Dashboard') + '</h1>' +
            (opts.subtitle ? '<p class="text-xs text-slate-500 hidden sm:block truncate">' + escapeHtml(opts.subtitle) + '</p>' : '') +
          '</div>' +
        '</div>' +
        '<div class="flex items-center gap-2 shrink-0">' +
          '<span class="hidden sm:inline-flex flat-badge badge-neutral">' + escapeHtml(settings.SEMESTER_AKTIF || 'Genap') + ' · ' + escapeHtml(settings.TAHUN_AJARAN_AKTIF || '2025/2026') + '</span>' +
          '<button type="button" id="btn-header-clear-cache" class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 transition cursor-pointer shrink-0" title="Hapus Cache Web &amp; Muat Ulang" aria-label="Hapus Cache Web &amp; Muat Ulang">' +
            iconSvg('refresh', 'w-4 h-4') +
          '</button>' +
          '<div class="relative" id="header-profile-wrap">' +
            '<button type="button" id="btn-header-profile" aria-haspopup="true" aria-expanded="false" class="flex items-center gap-2 px-2.5 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer">' +
              '<span class="relative w-7 h-7 rounded-full bg-teal-100 text-teal-800 border border-teal-200 flex items-center justify-center text-[11px] font-extrabold shrink-0">' +
                escapeHtml(initials) +
                '<span class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white"></span>' +
              '</span>' +
              '<span class="hidden sm:inline max-w-[140px] truncate">' + escapeHtml(user.namaLengkap) + '</span>' +
            '</button>' +
            '<div id="header-profile-menu" class="hidden absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-slate-200 shadow-xl z-50 overflow-hidden">' +
              '<div class="p-4 flex items-center gap-3">' +
                '<div class="w-11 h-11 rounded-full bg-teal-100 text-teal-800 border border-teal-200 flex items-center justify-center text-sm font-extrabold shrink-0">' + escapeHtml(initials) + '</div>' +
                '<div class="min-w-0 flex-1">' +
                  '<div class="text-sm font-bold text-slate-900 truncate">' + escapeHtml(user.namaLengkap || 'Pengguna') + '</div>' +
                  '<div class="text-xs text-slate-500 truncate">' + escapeHtml(userSub) + '</div>' +
                  '<div class="text-xs font-semibold text-teal-700 mt-0.5 truncate">' + escapeHtml(roleText) + '</div>' +
                '</div>' +
              '</div>' +
              '<div class="py-1.5 border-t border-slate-100">' +
                '<a href="profil.html" class="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 no-underline font-medium transition">' +
                  iconSvg('profile', 'w-4 h-4 text-slate-500') + '<span>Profil saya</span>' +
                '</a>' +
                '<a href="profil.html#p-cur-pass" class="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 no-underline font-medium transition">' +
                  iconSvg('shield', 'w-4 h-4 text-slate-500') + '<span>Keamanan &amp; Password</span>' +
                '</a>' +
                (user.role === 'Admin'
                  ? '<a href="pengaturan-sistem.html" class="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 no-underline font-medium transition">' +
                      iconSvg('settings', 'w-4 h-4 text-slate-500') + '<span>Pengaturan Sistem</span>' +
                    '</a>'
                  : '') +
              '</div>' +
              '<div class="py-1.5 border-t border-slate-100">' +
                '<button type="button" id="btn-header-logout" class="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 font-semibold transition text-left cursor-pointer">' +
                  iconSvg('logout', 'w-4 h-4 text-rose-600') + '<span>Keluar dari BioWali</span>' +
                '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</header>';

    // Mobile Bottom Nav sesuai Role
    var roleKey = user.role || 'Wali Kelas';
    var mobileNavItems = (cfg.MOBILE_NAV_BY_ROLE && cfg.MOBILE_NAV_BY_ROLE[roleKey]) || cfg.MOBILE_NAV_BY_ROLE['Wali Kelas'] || [];
    var bottomNavHtml = '<nav class="mobile-bottom-nav" aria-label="Navigasi Mobile">';
    mobileNavItems.forEach(function (it) {
      if (it.action === 'drawer') {
        bottomNavHtml += '<button type="button" id="btn-mobile-drawer" class="mobile-nav-item">' +
          '<span class="nav-pill-bg">' + iconSvg(it.icon, 'w-5 h-5') + '</span>' +
          '<span>' + escapeHtml(it.label) + '</span></button>';
      } else {
        var active = currentFile === it.href ? ' active' : '';
        bottomNavHtml += '<a href="' + escapeHtml(it.href) + '" class="mobile-nav-item' + active + '">' +
          '<span class="nav-pill-bg">' + iconSvg(it.icon, 'w-5 h-5') + '</span>' +
          '<span>' + escapeHtml(it.label) + '</span></a>';
      }
    });
    bottomNavHtml += '</nav>';

    var backdropHtml = '<div id="sidebar-backdrop" class="fixed inset-0 bg-slate-900/40 z-30 hidden lg:hidden"></div>';

    var shellContainer = document.getElementById('app-shell-root');
    if (shellContainer) {
      var pageContent = document.getElementById('page-content');
      shellContainer.className = 'app-shell';
      shellContainer.innerHTML = sidebarHtml + backdropHtml +
        '<div class="app-main-wrap">' + topbarHtml + '<main id="main-mount" class="app-content flex-1"></main>' + buildFooterHtml() + '</div>' +
        bottomNavHtml;
      if (pageContent) {
        document.getElementById('main-mount').appendChild(pageContent);
        pageContent.classList.remove('hidden');
      }
      bindVersionModal();
      initActionDropdowns();
      var btnHeaderCache = document.getElementById('btn-header-clear-cache');
      if (btnHeaderCache) {
        btnHeaderCache.addEventListener('click', function () {
          clearAllWebCacheAndReload(btnHeaderCache);
        });
      }
      var btnProfile = document.getElementById('btn-header-profile');
      var menuProfile = document.getElementById('header-profile-menu');
      var wrapProfile = document.getElementById('header-profile-wrap');
      if (btnProfile && menuProfile) {
        btnProfile.addEventListener('click', function (e) {
          e.stopPropagation();
          var willShow = menuProfile.classList.contains('hidden');
          menuProfile.classList.toggle('hidden', !willShow);
          btnProfile.setAttribute('aria-expanded', willShow ? 'true' : 'false');
        });
        document.addEventListener('click', function (e) {
          if (wrapProfile && !wrapProfile.contains(e.target)) {
            menuProfile.classList.add('hidden');
            btnProfile.setAttribute('aria-expanded', 'false');
          }
        });
        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') {
            menuProfile.classList.add('hidden');
            btnProfile.setAttribute('aria-expanded', 'false');
          }
        });
      }
      var btnHeaderLogout = document.getElementById('btn-header-logout');
      if (btnHeaderLogout) {
        btnHeaderLogout.addEventListener('click', function () {
          doLogout();
        });
      }
      try {
        if (sessionStorage.getItem('sip_cache_just_cleared') === '1') {
          sessionStorage.removeItem('sip_cache_just_cleared');
          showToast('Cache web & server berhasil dibersihkan. Halaman dimuat ulang dengan data terbaru.', 'success');
        }
      } catch (e) {}

      // Accordion sidebar: klik satu grup otomatis menutup grup lainnya
      shellContainer.querySelectorAll('[data-acc-idx]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var targetIdx = btn.getAttribute('data-acc-idx');
          var targetPanel = shellContainer.querySelector('[data-acc-panel="' + targetIdx + '"]');
          var willOpen = !targetPanel.classList.contains('open');
          shellContainer.querySelectorAll('[data-acc-idx]').forEach(function (b) { b.classList.remove('open'); });
          shellContainer.querySelectorAll('[data-acc-panel]').forEach(function (p) { p.classList.remove('open'); });
          if (willOpen) {
            btn.classList.add('open');
            targetPanel.classList.add('open');
          }
        });
      });

      var toggleDrawer = function (force) {
        var sb = document.getElementById('app-sidebar');
        var bd = document.getElementById('sidebar-backdrop');
        var isOpen = typeof force === 'boolean' ? force : !sb.classList.contains('open');
        sb.classList.toggle('open', isOpen);
        bd.classList.toggle('hidden', !isOpen);
      };
      var btnTgl = document.getElementById('btn-sidebar-toggle');
      var btnMob = document.getElementById('btn-mobile-drawer');
      var bd = document.getElementById('sidebar-backdrop');
      if (btnTgl) btnTgl.addEventListener('click', function () { toggleDrawer(); });
      if (btnMob) btnMob.addEventListener('click', function () { toggleDrawer(); });
      if (bd) bd.addEventListener('click', function () { toggleDrawer(false); });
    }
  }

  /* ==================== IMAGE COMPRESSOR (CLIENT) ==================== */
  function compressImageFile(file, maxWidth, quality) {
    maxWidth = maxWidth || 1000;
    quality = quality || 0.78;
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function (ev) {
        var img = new Image();
        img.onload = function () {
          var w = img.width;
          var h = img.height;
          if (w > maxWidth) {
            h = Math.round(h * (maxWidth / w));
            w = maxWidth;
          }
          var canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          var dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve({
            dataUrl: dataUrl,
            mimeType: 'image/jpeg',
            fileName: (file.name || 'foto').replace(/\.[^.]+$/, '') + '.jpg',
            width: w,
            height: h
          });
        };
        img.onerror = function () { reject(new Error('File bukan gambar yang valid.')); };
        img.src = ev.target.result;
      };
      reader.onerror = function () { reject(new Error('Gagal membaca file.')); };
      reader.readAsDataURL(file);
    });
  }

  /* ==================== MULTI-EVIDENCE WIDGET (TOGGLE DRIVE URL / UPLOAD) ==================== */
  function createEvidenceManager(containerId, subFolder) {
    var root = document.getElementById(containerId);
    if (!root) return null;

    var state = {
      mode: 'URL', // 'URL' | 'UPLOAD'
      urls: [''],
      uploadedFiles: [] // { fileId, fileName, url, thumbnailUrl }
    };

    function render() {
      var html = '' +
        '<div class="evidence-card space-y-3">' +
          '<div class="flex items-center justify-between flex-wrap gap-2">' +
            '<div class="flex items-center gap-2">' +
              '<span class="w-7 h-7 rounded-lg bg-sky-700 text-white flex items-center justify-center shrink-0">' + iconSvg('upload', 'w-4 h-4') + '</span>' +
              '<span class="flat-label mb-0 text-sky-950">Bukti Foto / Lampiran (Lebih dari 1 diperbolehkan)</span>' +
            '</div>' +
            '<span class="flat-badge badge-info">Pilih Metode Lampiran</span>' +
          '</div>' +
          '<div class="morph-switch-track" data-mode="' + state.mode + '">' +
            '<div class="morph-switch-thumb"></div>' +
            '<button type="button" data-ev-mode="URL" class="morph-switch-option ' + (state.mode === 'URL' ? 'active' : '') + '">' +
              iconSvg('link', 'w-4 h-4') + '<span>Tautan URL Drive</span>' +
            '</button>' +
            '<button type="button" data-ev-mode="UPLOAD" class="morph-switch-option ' + (state.mode === 'UPLOAD' ? 'active' : '') + '">' +
              iconSvg('upload', 'w-4 h-4') + '<span>Upload File</span>' +
            '</button>' +
          '</div>';

      if (state.mode === 'URL') {
        html += '<div class="space-y-2 morph-panel">';
        state.urls.forEach(function (u, idx) {
          html += '<div class="flex items-center gap-2">' +
            '<input type="url" data-url-idx="' + idx + '" value="' + escapeHtml(u) + '" placeholder="https://drive.google.com/file/d/.../view" class="flat-input text-sm bg-white">' +
            (state.urls.length > 1 ? '<button type="button" data-del-url="' + idx + '" class="flat-btn flat-btn-danger px-2.5 py-2" title="Hapus">' + iconSvg('trash', 'w-4 h-4') + '</button>' : '') +
            '</div>';
        });
        html += '<button type="button" data-add-url class="flat-btn flat-btn-info text-xs py-1.5">' + iconSvg('plus', 'w-3.5 h-3.5') + ' Tambah Tautan URL Drive</button>' +
          '</div>';
      } else {
        html += '<div class="space-y-3 morph-panel">' +
          '<label class="evidence-dropzone">' +
            '<input type="file" accept="image/*" multiple data-ev-file-input class="hidden">' +
            '<div class="text-sky-800 font-bold text-sm flex items-center justify-center gap-2">' + iconSvg('upload', 'w-4 h-4') + ' Pilih Foto Bukti (bisa lebih dari 1)</div>' +
            '<p class="text-xs text-slate-600 mt-1">Otomatis dikompres &amp; disimpan ke Google Drive sekolah</p>' +
          '</label>' +
          '<div id="' + containerId + '-upload-status" class="text-xs text-sky-900 font-bold hidden"></div>';
        if (state.uploadedFiles.length) {
          html += '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">';
          state.uploadedFiles.forEach(function (f, idx) {
            var thumb = f.thumbnailUrl || getDriveThumbUrl(f.url || f.fileId);
            html += '<div class="relative border-2 border-sky-300 rounded-xl overflow-hidden bg-white shadow-xs">' +
              '<img src="' + escapeHtml(thumb) + '" alt="Bukti" class="w-full h-20 object-cover">' +
              '<div class="p-1.5 text-[11px] font-semibold truncate text-slate-800 bg-sky-50 border-t border-sky-200">' + escapeHtml(f.fileName || 'Foto ' + (idx + 1)) + '</div>' +
              '<button type="button" data-del-file="' + idx + '" class="absolute top-1.5 right-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full p-1.5 border border-white shadow" title="Hapus Foto &amp; File Drive">' + iconSvg('trash', 'w-3.5 h-3.5') + '</button>' +
              '</div>';
          });
          html += '</div>';
        }
        html += '</div>';
      }
      html += '</div>';
      root.innerHTML = html;
      bindEvents();
    }

    function bindEvents() {
      root.querySelectorAll('[data-ev-mode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.mode = btn.getAttribute('data-ev-mode');
          render();
        });
      });
      root.querySelectorAll('[data-url-idx]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          var i = parseInt(inp.getAttribute('data-url-idx'), 10);
          state.urls[i] = inp.value;
        });
      });
      root.querySelectorAll('[data-del-url]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var i = parseInt(btn.getAttribute('data-del-url'), 10);
          state.urls.splice(i, 1);
          render();
        });
      });
      var addBtn = root.querySelector('[data-add-url]');
      if (addBtn) {
        addBtn.addEventListener('click', function () {
          state.urls.push('');
          render();
        });
      }
      root.querySelectorAll('[data-del-file]').forEach(function (btn) {
        btn.addEventListener('click', async function () {
          var i = parseInt(btn.getAttribute('data-del-file'), 10);
          var item = state.uploadedFiles[i];
          if (!item) return;
          btn.disabled = true;
          var targetId = item.fileId || item.url || '';
          if (targetId) {
            try {
              var delRes = await apiCall('deleteFileFromDrive', { fileId: targetId });
              if (delRes && delRes.ok) {
                showToast('File bukti dihapus dari daftar & Google Drive.', 'success');
              } else {
                showToast((delRes && delRes.error) || 'Dihapus dari daftar (file Drive tidak ditemukan/di luar folder).', 'warn');
              }
            } catch (err) {
              showToast('Dihapus dari daftar (' + err.message + ')', 'warn');
            }
          }
          state.uploadedFiles.splice(i, 1);
          render();
        });
      });
      var fileInp = root.querySelector('[data-ev-file-input]');
      if (fileInp) {
        fileInp.addEventListener('change', async function () {
          var files = Array.prototype.slice.call(fileInp.files || []);
          if (!files.length) return;
          var stEl = document.getElementById(containerId + '-upload-status');
          if (stEl) {
            stEl.classList.remove('hidden');
            stEl.textContent = 'Mengompres & mengunggah ' + files.length + ' foto secara paralel...';
          }
          var tasks = files.map(function (file) {
            return compressImageFile(file, 960, 0.74).then(function (comp) {
              return apiCall('uploadFileToDrive', {
                base64: comp.dataUrl,
                fileName: comp.fileName,
                mimeType: comp.mimeType,
                subFolder: subFolder || 'Bukti'
              });
            }).then(function (up) {
              if (up && up.ok) {
                state.uploadedFiles.push({
                  fileId: up.fileId,
                  fileName: up.fileName,
                  url: up.url,
                  thumbnailUrl: up.thumbnailUrl
                });
              } else {
                showToast((up && up.error) || 'Gagal mengunggah salah satu foto', 'error');
              }
            }).catch(function (err) {
              showToast(err.message, 'error');
            });
          });
          await Promise.all(tasks);
          render();
          showToast('Upload ' + files.length + ' bukti foto selesai.', 'success');
        });
      }
    }

    render();

    return {
      getValue: function () {
        if (state.mode === 'URL') {
          var cleanUrls = state.urls.map(function (u) { return u.trim(); }).filter(Boolean).map(function (u, i) {
            return { type: 'URL', label: 'Tautan ' + (i + 1), url: u, thumbnailUrl: getDriveThumbUrl(u) };
          });
          return { mode: 'URL', list: cleanUrls };
        }
        var cleanFiles = state.uploadedFiles.map(function (f) {
          return { type: 'UPLOAD', fileId: f.fileId, label: f.fileName, url: f.url, thumbnailUrl: f.thumbnailUrl };
        });
        return { mode: 'UPLOAD', list: cleanFiles };
      },
      setValue: function (mode, list) {
        state.mode = mode === 'UPLOAD' ? 'UPLOAD' : 'URL';
        list = Array.isArray(list) ? list : [];
        if (state.mode === 'URL') {
          state.urls = list.length ? list.map(function (x) { return typeof x === 'string' ? x : (x.url || ''); }) : [''];
          state.uploadedFiles = [];
        } else {
          state.uploadedFiles = list.map(function (x) {
            return typeof x === 'string' ? { url: x, fileName: 'Foto', thumbnailUrl: getDriveThumbUrl(x) } : x;
          });
          state.urls = [''];
        }
        render();
      },
      reset: function () {
        state.mode = 'URL';
        state.urls = [''];
        state.uploadedFiles = [];
        render();
      }
    };
  }

  /* ==================== MORPH PILL GROUP INIT ==================== */
  function initMorphPills(groupEl, onSelect) {
    if (!groupEl) return;
    var indicator = groupEl.querySelector('.morph-pill-indicator');
    var btns = Array.prototype.slice.call(groupEl.querySelectorAll('.morph-pill-btn'));

    function moveIndicator(activeBtn) {
      if (!indicator || !activeBtn) return;
      indicator.style.width = activeBtn.offsetWidth + 'px';
      indicator.style.transform = 'translateX(' + (activeBtn.offsetLeft - 4) + 'px)';
    }

    var current = groupEl.querySelector('.morph-pill-btn.active') || btns[0];
    if (current) {
      requestAnimationFrame(function () { moveIndicator(current); });
    }
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        btns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        moveIndicator(btn);
        if (onSelect) onSelect(btn.getAttribute('data-val'), btn);
      });
    });
    window.addEventListener('resize', function () {
      var act = groupEl.querySelector('.morph-pill-btn.active');
      if (act) moveIndicator(act);
    });
  }

  function buildFooterHtml() {
    var cfg = global.APP_CONFIG || {};
    var ver = cfg.APP_VERSION || 'v2.4.0';
    var settings = getCachedSettings();
    var sekolah = settings.NAMA_SEKOLAH || cfg.DEFAULT_NAMA_SEKOLAH || 'SMK Negeri FYJ Channel';
    return '<footer class="mt-auto border-t border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">' +
      '<div class="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex items-center gap-2">' +
          '<span class="w-2 h-2 rounded-full bg-teal-600 shrink-0"></span>' +
          '<span>&copy; ' + new Date().getFullYear() + ' <strong>' + escapeHtml(sekolah) + '</strong> · Portal Biodata, Absensi &amp; Bimbingan</span>' +
        '</div>' +
        '<button type="button" id="btn-open-version-modal" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 hover:bg-teal-50 text-slate-800 hover:text-teal-800 font-mono-code font-bold border border-slate-300 transition cursor-pointer">' +
          '<span class="w-1.5 h-1.5 rounded-full bg-sky-600"></span>' + escapeHtml(ver) +
        '</button>' +
      '</div>' +
    '</footer>';
  }

  function bindVersionModal() {
    var btn = document.getElementById('btn-open-version-modal');
    if (!btn) return;
    if (!document.getElementById('modal-version-info')) {
      var cfg = global.APP_CONFIG || {};
      var historyList = (cfg.VERSION_HISTORY && cfg.VERSION_HISTORY.length)
        ? cfg.VERSION_HISTORY
        : [{ version: cfg.APP_VERSION || 'v2.9.4', date: cfg.VERSION_DATE || '-', notes: cfg.VERSION_NOTES || [] }];
      var blocksHtml = historyList.map(function (item, idx) {
        var isLatest = idx === 0;
        var itemsHtml = (item.notes || []).map(function (n) {
          return '<li class="flex items-start gap-2"><span class="text-teal-700 font-bold">&bull;</span><span>' + escapeHtml(n) + '</span></li>';
        }).join('');
        return '<div class="' + (isLatest ? 'p-3 rounded-lg bg-teal-50/70 border border-teal-200' : 'pt-2.5 border-t border-slate-100') + ' space-y-1.5">' +
          '<div class="flex items-center justify-between gap-2">' +
            '<div class="flex items-center gap-2">' +
              '<span class="text-xs font-extrabold text-slate-900">' + escapeHtml(item.version) + '</span>' +
              (isLatest ? '<span class="flat-badge badge-ok text-[10px]">Terbaru</span>' : '') +
            '</div>' +
            '<span class="text-[11px] text-slate-500">' + escapeHtml(item.date || '-') + '</span>' +
          '</div>' +
          '<ul class="text-xs text-slate-600 space-y-1">' + itemsHtml + '</ul>' +
        '</div>';
      }).join('');
      var modal = document.createElement('div');
      modal.id = 'modal-version-info';
      modal.className = 'morph-backdrop';
      modal.innerHTML = '<div class="morph-modal max-w-md p-5 space-y-3">' +
        '<div class="flex items-center justify-between border-b border-slate-100 pb-2">' +
          '<div>' +
            '<h3 class="text-base font-bold text-slate-900">Info &amp; Riwayat Versi ' + escapeHtml(cfg.APP_VERSION || 'v2.9.4') + '</h3>' +
            '<p class="text-[11px] text-slate-500">Pembaruan terakhir: ' + escapeHtml(cfg.VERSION_DATE || '-') + '</p>' +
          '</div>' +
          '<button type="button" id="btn-close-version-modal" class="text-slate-400 hover:text-slate-700 text-xl font-bold">&times;</button>' +
        '</div>' +
        '<div class="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">' + blocksHtml + '</div>' +
        '<div class="flex justify-end pt-2 border-t border-slate-100">' +
          '<button type="button" id="btn-ok-version-modal" class="flat-btn flat-btn-primary text-xs py-1.5 px-4">Tutup</button>' +
        '</div>' +
      '</div>';
      document.body.appendChild(modal);
      var closeFn = function () { modal.classList.remove('open'); };
      document.getElementById('btn-close-version-modal').addEventListener('click', closeFn);
      document.getElementById('btn-ok-version-modal').addEventListener('click', closeFn);
      modal.addEventListener('click', function (e) { if (e.target === modal) closeFn(); });
    }
    btn.addEventListener('click', function () {
      document.getElementById('modal-version-info').classList.add('open');
    });
  }

  function mountPublicFooter(targetId) {
    var el = document.getElementById(targetId);
    if (el) {
      el.className = 'mt-auto w-full';
      el.innerHTML = buildFooterHtml();
      bindVersionModal();
      initActionDropdowns();
      var btnHeaderCache = document.getElementById('btn-header-clear-cache');
      if (btnHeaderCache) {
        btnHeaderCache.addEventListener('click', function () {
          clearAllWebCacheAndReload(btnHeaderCache);
        });
      }
      var btnProfile = document.getElementById('btn-header-profile');
      var menuProfile = document.getElementById('header-profile-menu');
      var wrapProfile = document.getElementById('header-profile-wrap');
      if (btnProfile && menuProfile) {
        btnProfile.addEventListener('click', function (e) {
          e.stopPropagation();
          var willShow = menuProfile.classList.contains('hidden');
          menuProfile.classList.toggle('hidden', !willShow);
          btnProfile.setAttribute('aria-expanded', willShow ? 'true' : 'false');
        });
        document.addEventListener('click', function (e) {
          if (wrapProfile && !wrapProfile.contains(e.target)) {
            menuProfile.classList.add('hidden');
            btnProfile.setAttribute('aria-expanded', 'false');
          }
        });
        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') {
            menuProfile.classList.add('hidden');
            btnProfile.setAttribute('aria-expanded', 'false');
          }
        });
      }
      var btnHeaderLogout = document.getElementById('btn-header-logout');
      if (btnHeaderLogout) {
        btnHeaderLogout.addEventListener('click', function () {
          doLogout();
        });
      }
      try {
        if (sessionStorage.getItem('sip_cache_just_cleared') === '1') {
          sessionStorage.removeItem('sip_cache_just_cleared');
          showToast('Cache web & server berhasil dibersihkan. Halaman dimuat ulang dengan data terbaru.', 'success');
        }
      } catch (e) {}
    }
  }

  /* ==================== CUSTOM SEARCHABLE COMBOBOX ==================== */
  function createComboBox(inputEl, opts) {
    if (!inputEl) return null;
    opts = opts || {};
    var items = []; // normalized: [{ value, label, sub, raw }]
    var wrap = inputEl.closest('.combo-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'combo-wrap';
      inputEl.parentNode.insertBefore(wrap, inputEl);
      wrap.appendChild(inputEl);
    }
    var chev = wrap.querySelector('.combo-chevron-btn');
    if (!chev) {
      chev = document.createElement('button');
      chev.type = 'button';
      chev.className = 'combo-chevron-btn';
      chev.setAttribute('aria-label', 'Tampilkan pilihan');
      chev.innerHTML = '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"/></svg>';
      wrap.appendChild(chev);
    }
    var menu = wrap.querySelector('.combo-dropdown');
    if (!menu) {
      menu = document.createElement('div');
      menu.className = 'combo-dropdown';
      wrap.appendChild(menu);
    }

    function normalizeItems(arr) {
      return (arr || []).map(function (it) {
        if (typeof it === 'string') return { value: it, label: it, sub: '', raw: it };
        return {
          value: String(it.value !== undefined ? it.value : (it.label || '')),
          label: String(it.label !== undefined ? it.label : (it.value || '')),
          sub: it.sub ? String(it.sub) : '',
          raw: it.raw !== undefined ? it.raw : it
        };
      });
    }

    function renderMenu(filterText) {
      var q = String(filterText || '').trim().toLowerCase();
      var matched = q ? items.filter(function (it) {
        return (it.label + ' ' + it.sub + ' ' + it.value).toLowerCase().indexOf(q) !== -1;
      }) : items;

      if (!matched.length) {
        menu.innerHTML = '<div class="combo-empty">' + escapeHtml(opts.emptyText || 'Belum ada daftar; Anda tetap bisa ketik manual.') + '</div>';
        return;
      }
      menu.innerHTML = matched.slice(0, 60).map(function (it, idx) {
        var subHtml = it.sub ? '<span class="combo-option-sub">' + escapeHtml(it.sub) + '</span>' : '';
        return '<button type="button" data-combo-idx="' + idx + '" class="combo-option">' +
          '<span class="truncate font-medium">' + escapeHtml(it.label) + '</span>' + subHtml +
        '</button>';
      }).join('');

      menu.querySelectorAll('[data-combo-idx]').forEach(function (btn) {
        btn.addEventListener('mousedown', function (e) {
          e.preventDefault();
          var item = matched[parseInt(btn.getAttribute('data-combo-idx'), 10)];
          if (!item) return;
          inputEl.value = item.value;
          closeMenu();
          inputEl.dispatchEvent(new Event('input', { bubbles: true }));
          inputEl.dispatchEvent(new Event('change', { bubbles: true }));
          if (opts.onSelect) opts.onSelect(item.raw, item);
        });
      });
    }

    function openMenu(showAll) {
      if (inputEl.disabled) return;
      renderMenu(showAll ? '' : inputEl.value);
      wrap.classList.add('open');
      if (wrap.closest('.morph-modal')) {
        setTimeout(function () {
          try { menu.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
        }, 40);
      }
    }

    function closeMenu() {
      wrap.classList.remove('open');
    }

    if (!inputEl.dataset.comboBound) {
      inputEl.dataset.comboBound = '1';
      inputEl.setAttribute('autocomplete', 'off');
      inputEl.addEventListener('focus', function () { openMenu(true); });
      inputEl.addEventListener('click', function () { openMenu(true); });
      inputEl.addEventListener('input', function () {
        renderMenu(inputEl.value);
        wrap.classList.add('open');
      });
      chev.addEventListener('mousedown', function (e) {
        e.preventDefault();
        if (wrap.classList.contains('open')) closeMenu();
        else { inputEl.focus(); openMenu(true); }
      });
      document.addEventListener('mousedown', function (e) {
        if (!wrap.contains(e.target)) closeMenu();
      });
    }

    items = normalizeItems(opts.items || []);
    return {
      setItems: function (newItems) {
        items = normalizeItems(newItems);
        if (wrap.classList.contains('open')) renderMenu(inputEl.value);
      },
      open: function () { openMenu(true); },
      close: closeMenu
    };
  }

  function initActionDropdowns(scopeEl) {
    var root = scopeEl || document;
    var wraps = Array.prototype.slice.call(root.querySelectorAll('.action-dd-wrap'));
    wraps.forEach(function (w) {
      if (w.dataset.ddBound) return;
      w.dataset.ddBound = '1';
      var trg = w.querySelector('[data-dd-trigger]');
      if (!trg) return;
      trg.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var willOpen = !w.classList.contains('open');
        document.querySelectorAll('.action-dd-wrap.open').forEach(function (other) { other.classList.remove('open'); });
        if (willOpen) w.classList.add('open');
      });
      var menu = w.querySelector('.action-dd-menu');
      if (menu) {
        menu.querySelectorAll('button, a').forEach(function (item) {
          item.addEventListener('click', function () {
            w.classList.remove('open');
          });
        });
        menu.querySelectorAll('input[type="file"]').forEach(function (inp) {
          inp.addEventListener('change', function () {
            w.classList.remove('open');
          });
        });
      }
    });
    if (!global.__sipActionDdGlobalBound) {
      global.__sipActionDdGlobalBound = true;
      document.addEventListener('click', function (e) {
        if (!e.target || !e.target.closest('.action-dd-wrap')) {
          document.querySelectorAll('.action-dd-wrap.open').forEach(function (w) { w.classList.remove('open'); });
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          document.querySelectorAll('.action-dd-wrap.open').forEach(function (w) { w.classList.remove('open'); });
        }
      });
    }
  }

  function exportToExcel(filename, sheetName, rows) {
    if (typeof XLSX === 'undefined') {
      showToast('Library Excel belum termuat.', 'error');
      return;
    }
    var ws = XLSX.utils.json_to_sheet(rows);
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName || 'Data');
    XLSX.writeFile(wb, filename);
  }

  global.AppCore = {
    isRunningInsideGas: isRunningInsideGas,
    isValidGasExecUrl: isValidGasExecUrl,
    getActiveWebAppUrl: getActiveWebAppUrl,
    setWebAppUrlOverride: setWebAppUrlOverride,
    apiCall: apiCall,
    invalidateApiCache: invalidateApiCache,
    clearLocalDataCachesOnly: clearLocalDataCachesOnly,
    clearAllWebCacheAndReload: clearAllWebCacheAndReload,
    swrFetch: swrFetch,
    readSwr: readSwr,
    writeSwr: writeSwr,
    getAuthToken: getAuthToken,
    getAuthUser: getAuthUser,
    setAuthSession: setAuthSession,
    clearAuthSession: clearAuthSession,
    getCachedSettings: getCachedSettings,
    setCachedSettings: setCachedSettings,
    requireAuthPage: requireAuthPage,
    doLogout: doLogout,
    escapeHtml: escapeHtml,
    padNisn10: padNisn10,
    normalizeGender: normalizeGender,
    todayYmd: todayYmd,
    formatDateId: formatDateId,
    formatDateLongId: formatDateLongId,
    getDriveThumbUrl: getDriveThumbUrl,
    getCurrentPageFile: getCurrentPageFile,
    iconSvg: iconSvg,
    showToast: showToast,
    confirmPopup: confirmPopup,
    renderAdminShell: renderAdminShell,
    mountPublicFooter: mountPublicFooter,
    createComboBox: createComboBox,
    initActionDropdowns: initActionDropdowns,
    compressImageFile: compressImageFile,
    createEvidenceManager: createEvidenceManager,
    initMorphPills: initMorphPills,
    exportToExcel: exportToExcel
  };
})(window);
