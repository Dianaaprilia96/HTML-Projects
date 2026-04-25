/**
 * HRIS Serikat Pekerja - Google Apps Script backend
 * =================================================
 * Database : Google Sheets (auto-init on first run via setup())
 * Storage  : Google Drive folder (foto anggota, attachment posting)
 * Auth     : NIK ID Card + password = YYYY-MM-DD (tanggal lahir)
 *
 * Cara pakai singkat (baca SETUP.md untuk detail):
 *   1. Buka https://script.google.com -> New project
 *   2. Copy semua file di folder gas/ ke project (Code.gs + *.html)
 *   3. Jalankan fungsi setup() sekali dari editor untuk membuat Spreadsheet
 *      + Folder Drive + akun admin default.
 *   4. Deploy -> New deployment -> Web app -> Execute as "Me", Access "Anyone".
 *
 * Akun admin default:
 *   NIK ID : ADMIN001
 *   Passw. : 1990-01-01
 *   (wajib diganti oleh admin setelah login pertama)
 */

// ======================= KONSTANTA =======================
const APP_TITLE = 'HRIS Serikat Pekerja';
const PROP_SPREADSHEET_ID = 'HRIS_SPREADSHEET_ID';
const PROP_DRIVE_FOLDER_ID = 'HRIS_DRIVE_FOLDER_ID';
const PROP_SESSION_PREFIX = 'HRIS_SESSION_';
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 jam

const SHEETS = {
  ANGGOTA: 'Anggota',
  CUTI: 'Cuti',
  RESIGN: 'Resign',
  PENGUMUMAN: 'Pengumuman',
  POSTING: 'Posting',
  LOGIN_LOG: 'LoginLog'
};

const HEADERS = {
  Anggota: [
    'NIK_ID', 'Nama_Lengkap', 'NIK_KTP', 'Tempat_Lahir', 'Tanggal_Lahir',
    'Jabatan', 'Status_Kerja', 'Lama_Bekerja', 'Pendidikan',
    'Alamat', 'Latitude', 'Longitude', 'No_HP',
    'BPJS_Kesehatan', 'BPJS_Ketenagakerjaan', 'Golongan_Darah',
    'Photo_URL', 'No_KTA', 'Role', 'Locked', 'Active',
    'Dibuat', 'Diubah'
  ],
  Cuti: [
    'ID', 'NIK_ID', 'Nama', 'Tanggal_Mulai', 'Tanggal_Selesai',
    'Jenis_Cuti', 'Alasan', 'Status', 'Catatan_Admin',
    'Diajukan', 'Diproses'
  ],
  Resign: [
    'ID', 'NIK_ID', 'Nama', 'Tanggal_Efektif', 'Alasan',
    'Status', 'Catatan_Admin', 'Diajukan', 'Diproses'
  ],
  Pengumuman: [
    'ID', 'Judul', 'Isi', 'Tanggal', 'Penulis', 'Penting'
  ],
  Posting: [
    'ID', 'Judul', 'Isi', 'Image_URL', 'Link', 'Platform', 'Tanggal'
  ],
  LoginLog: [
    'Waktu', 'NIK_ID', 'Nama', 'Role', 'Action', 'UserAgent'
  ]
};

// ======================= ENTRYPOINT =======================
function doGet(e) {
  const tpl = HtmlService.createTemplateFromFile('Index');
  tpl.appTitle = APP_TITLE;
  return tpl.evaluate()
    .setTitle(APP_TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

// ======================= SETUP =======================
/**
 * Jalankan sekali dari editor Apps Script (Run > setup).
 * Membuat Spreadsheet HRIS, folder Drive, dan akun admin default.
 */
function setup() {
  const props = PropertiesService.getScriptProperties();
  let ssId = props.getProperty(PROP_SPREADSHEET_ID);
  let ss;
  if (ssId) {
    try { ss = SpreadsheetApp.openById(ssId); } catch (err) { ssId = null; }
  }
  if (!ssId) {
    ss = SpreadsheetApp.create('HRIS Serikat Pekerja - Database');
    props.setProperty(PROP_SPREADSHEET_ID, ss.getId());
  }

  Object.keys(HEADERS).forEach(function(name) {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    const headers = HEADERS[name];
    const existing = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), headers.length))
      .getValues()[0].filter(String);
    if (existing.length === 0) {
      sh.getRange(1, 1, 1, headers.length).setValues([headers])
        .setFontWeight('bold').setBackground('#1e40af').setFontColor('#ffffff');
      sh.setFrozenRows(1);
    }
  });
  // Remove default Sheet1 jika ada
  const def = ss.getSheetByName('Sheet1');
  if (def && ss.getSheets().length > 1) ss.deleteSheet(def);

  // Folder Drive
  let folderId = props.getProperty(PROP_DRIVE_FOLDER_ID);
  let folder;
  if (folderId) {
    try { folder = DriveApp.getFolderById(folderId); } catch (err) { folderId = null; }
  }
  if (!folderId) {
    folder = DriveApp.createFolder('HRIS Serikat Pekerja - Foto Anggota');
    props.setProperty(PROP_DRIVE_FOLDER_ID, folder.getId());
  }

  // Admin default
  const shA = ss.getSheetByName(SHEETS.ANGGOTA);
  const data = shA.getDataRange().getValues();
  const hasAdmin = data.slice(1).some(function(r){ return r[0] === 'ADMIN001'; });
  if (!hasAdmin) {
    const now = new Date();
    shA.appendRow([
      'ADMIN001', 'Administrator', '0000000000000000',
      'Jakarta', '1990-01-01',
      'Administrator Sistem', 'Aktif', '0 tahun', 'S1',
      '-', '', '', '-',
      '', '', '',
      '', 'KTA-ADMIN', 'admin', false, 'Aktif',
      now, now
    ]);
  }

  return {
    spreadsheetId: ss.getId(),
    spreadsheetUrl: ss.getUrl(),
    driveFolderId: folder.getId(),
    driveFolderUrl: folder.getUrl(),
    message: 'Setup selesai. Login admin: ADMIN001 / 1990-01-01'
  };
}

// ======================= HELPERS DB =======================
function _ss() {
  const id = PropertiesService.getScriptProperties().getProperty(PROP_SPREADSHEET_ID);
  if (!id) throw new Error('Spreadsheet belum diinisialisasi. Jalankan setup() dulu.');
  return SpreadsheetApp.openById(id);
}
function _sheet(name) { return _ss().getSheetByName(name); }
function _folder() {
  const id = PropertiesService.getScriptProperties().getProperty(PROP_DRIVE_FOLDER_ID);
  if (!id) throw new Error('Folder Drive belum diinisialisasi. Jalankan setup() dulu.');
  return DriveApp.getFolderById(id);
}

function _rowsAsObjects(sheet) {
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return { headers: values[0] || [], rows: [] };
  const headers = values[0];
  const rows = values.slice(1).map(function(r, idx) {
    const o = { _row: idx + 2 };
    headers.forEach(function(h, i) { o[h] = r[i]; });
    return o;
  });
  return { headers: headers, rows: rows };
}

function _findRowByKey(sheet, colName, key) {
  const data = _rowsAsObjects(sheet);
  return data.rows.find(function(r){ return String(r[colName]) === String(key); });
}

function _fmtDate(d) {
  if (!d) return '';
  if (d instanceof Date) {
    return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  return String(d);
}
function _fmtDateTime(d) {
  if (!d) return '';
  if (d instanceof Date) {
    return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
  }
  return String(d);
}
function _uid(prefix) {
  return (prefix || 'ID') + '-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMddHHmmss') + '-' + Math.floor(Math.random()*1000);
}

// ======================= AUTH =======================
/**
 * Login.
 * @param {string} nikId     - NIK ID Card
 * @param {string} password  - Tahun-Bulan-Tanggal lahir (yyyy-mm-dd)
 * @param {string} userAgent
 */
function login(nikId, password, userAgent) {
  if (!nikId || !password) throw new Error('NIK ID Card dan password wajib diisi');
  const user = _findRowByKey(_sheet(SHEETS.ANGGOTA), 'NIK_ID', nikId.trim());
  if (!user) throw new Error('NIK ID Card tidak ditemukan');
  if (user.Locked === true || String(user.Locked).toLowerCase() === 'true') {
    throw new Error('Akun Anda terkunci. Hubungi admin.');
  }
  if (String(user.Active).toLowerCase() === 'resign' || String(user.Active).toLowerCase() === 'nonaktif') {
    throw new Error('Status akun: ' + user.Active + '. Tidak dapat login.');
  }
  const expected = _fmtDate(user.Tanggal_Lahir);
  if (String(password).trim() !== expected) {
    throw new Error('Password salah. Format: Tahun-Bulan-Tanggal (YYYY-MM-DD)');
  }
  const token = Utilities.getUuid();
  const session = {
    token: token,
    nikId: user.NIK_ID,
    nama: user.Nama_Lengkap,
    role: user.Role || 'anggota',
    expiresAt: Date.now() + SESSION_TTL_MS
  };
  PropertiesService.getScriptProperties()
    .setProperty(PROP_SESSION_PREFIX + token, JSON.stringify(session));

  _log(user.NIK_ID, user.Nama_Lengkap, session.role, 'LOGIN', userAgent || '');

  return {
    token: token,
    user: _publicUser(user),
    expiresAt: session.expiresAt
  };
}

function logout(token) {
  const session = _session(token, { silent: true });
  PropertiesService.getScriptProperties().deleteProperty(PROP_SESSION_PREFIX + token);
  if (session) _log(session.nikId, session.nama, session.role, 'LOGOUT', '');
  return { ok: true };
}

function _session(token, opts) {
  opts = opts || {};
  if (!token) {
    if (opts.silent) return null;
    throw new Error('Sesi tidak valid. Silakan login ulang.');
  }
  const raw = PropertiesService.getScriptProperties().getProperty(PROP_SESSION_PREFIX + token);
  if (!raw) {
    if (opts.silent) return null;
    throw new Error('Sesi berakhir. Silakan login ulang.');
  }
  const s = JSON.parse(raw);
  if (Date.now() > s.expiresAt) {
    PropertiesService.getScriptProperties().deleteProperty(PROP_SESSION_PREFIX + token);
    if (opts.silent) return null;
    throw new Error('Sesi berakhir. Silakan login ulang.');
  }
  return s;
}

function _requireAdmin(token) {
  const s = _session(token);
  if (s.role !== 'admin') throw new Error('Akses ditolak. Hanya admin.');
  return s;
}

function _publicUser(u) {
  return {
    nikId: u.NIK_ID,
    nama: u.Nama_Lengkap,
    nikKtp: u.NIK_KTP,
    tempatLahir: u.Tempat_Lahir,
    tanggalLahir: _fmtDate(u.Tanggal_Lahir),
    jabatan: u.Jabatan,
    statusKerja: u.Status_Kerja,
    lamaBekerja: u.Lama_Bekerja,
    pendidikan: u.Pendidikan,
    alamat: u.Alamat,
    latitude: u.Latitude,
    longitude: u.Longitude,
    noHp: u.No_HP,
    bpjsKes: u.BPJS_Kesehatan,
    bpjsTk: u.BPJS_Ketenagakerjaan,
    golDarah: u.Golongan_Darah,
    photoUrl: u.Photo_URL,
    noKta: u.No_KTA,
    role: u.Role,
    locked: u.Locked === true || String(u.Locked).toLowerCase() === 'true',
    active: u.Active
  };
}

function _log(nikId, nama, role, action, ua) {
  try {
    _sheet(SHEETS.LOGIN_LOG).appendRow([
      new Date(), nikId, nama, role, action, ua || ''
    ]);
  } catch (e) { /* ignore */ }
}

// ======================= ANGGOTA =======================
function getMe(token) {
  const s = _session(token);
  const u = _findRowByKey(_sheet(SHEETS.ANGGOTA), 'NIK_ID', s.nikId);
  if (!u) throw new Error('Data anggota tidak ditemukan');
  return _publicUser(u);
}

function updateProfile(token, data) {
  const s = _session(token);
  return _updateAnggota(s.nikId, data, false);
}

function listAnggota(token, query) {
  _session(token); // semua user login bisa melihat direktori dasar
  const { headers, rows } = _rowsAsObjects(_sheet(SHEETS.ANGGOTA));
  let out = rows.map(_publicUser_row);
  if (query && query.search) {
    const q = String(query.search).toLowerCase();
    out = out.filter(function(a){
      return (a.nikId || '').toLowerCase().indexOf(q) >= 0
        || (a.nama || '').toLowerCase().indexOf(q) >= 0
        || (a.noKta || '').toLowerCase().indexOf(q) >= 0
        || (a.jabatan || '').toLowerCase().indexOf(q) >= 0;
    });
  }
  if (query && query.status) {
    out = out.filter(function(a){ return String(a.active).toLowerCase() === String(query.status).toLowerCase(); });
  }
  return out;
}
function _publicUser_row(r) {
  // r is a row object with column headers as keys
  return _publicUser(r);
}

function createAnggota(token, data) {
  _requireAdmin(token);
  if (!data.nikId) throw new Error('NIK ID Card wajib diisi');
  const existing = _findRowByKey(_sheet(SHEETS.ANGGOTA), 'NIK_ID', data.nikId);
  if (existing) throw new Error('NIK ID Card sudah terdaftar');
  const sh = _sheet(SHEETS.ANGGOTA);
  const now = new Date();
  sh.appendRow([
    data.nikId, data.nama || '', data.nikKtp || '',
    data.tempatLahir || '', data.tanggalLahir || '',
    data.jabatan || '', data.statusKerja || 'Aktif',
    data.lamaBekerja || '', data.pendidikan || '',
    data.alamat || '', data.latitude || '', data.longitude || '',
    data.noHp || '', data.bpjsKes || '', data.bpjsTk || '',
    data.golDarah || '', data.photoUrl || '',
    data.noKta || '', data.role || 'anggota',
    data.locked === true, data.active || 'Aktif',
    now, now
  ]);
  return { ok: true };
}

function updateAnggota(token, nikId, data) {
  _requireAdmin(token);
  return _updateAnggota(nikId, data, true);
}

function _updateAnggota(nikId, data, isAdmin) {
  const sh = _sheet(SHEETS.ANGGOTA);
  const ds = _rowsAsObjects(sh);
  const row = ds.rows.find(function(r){ return r.NIK_ID === nikId; });
  if (!row) throw new Error('Anggota tidak ditemukan');

  // Field yang boleh diubah anggota sendiri
  const selfFields = ['Nama_Lengkap','NIK_KTP','Tempat_Lahir','Tanggal_Lahir','Alamat',
    'Latitude','Longitude','No_HP','BPJS_Kesehatan','BPJS_Ketenagakerjaan',
    'Golongan_Darah','Pendidikan','Photo_URL'];
  const adminFields = selfFields.concat(['Jabatan','Status_Kerja','Lama_Bekerja',
    'No_KTA','Role','Locked','Active']);
  const allowed = isAdmin ? adminFields : selfFields;

  const map = {
    nama: 'Nama_Lengkap', nikKtp: 'NIK_KTP',
    tempatLahir: 'Tempat_Lahir', tanggalLahir: 'Tanggal_Lahir',
    jabatan: 'Jabatan', statusKerja: 'Status_Kerja',
    lamaBekerja: 'Lama_Bekerja', pendidikan: 'Pendidikan',
    alamat: 'Alamat', latitude: 'Latitude', longitude: 'Longitude',
    noHp: 'No_HP', bpjsKes: 'BPJS_Kesehatan', bpjsTk: 'BPJS_Ketenagakerjaan',
    golDarah: 'Golongan_Darah', photoUrl: 'Photo_URL',
    noKta: 'No_KTA', role: 'Role', locked: 'Locked', active: 'Active'
  };

  const headers = ds.headers;
  Object.keys(data).forEach(function(k){
    const col = map[k];
    if (!col) return;
    if (allowed.indexOf(col) < 0) return;
    const colIdx = headers.indexOf(col) + 1;
    if (colIdx > 0) sh.getRange(row._row, colIdx).setValue(data[k]);
  });
  const diubahIdx = headers.indexOf('Diubah') + 1;
  if (diubahIdx > 0) sh.getRange(row._row, diubahIdx).setValue(new Date());
  return { ok: true };
}

function setAnggotaStatus(token, nikId, status) {
  // status: 'Aktif' | 'Nonaktif' | 'Resign'
  _requireAdmin(token);
  return _updateAnggota(nikId, { active: status }, true);
}
function toggleLockAnggota(token, nikId, locked) {
  _requireAdmin(token);
  return _updateAnggota(nikId, { locked: !!locked }, true);
}
function setNoKta(token, nikId, noKta) {
  _requireAdmin(token);
  return _updateAnggota(nikId, { noKta: noKta }, true);
}

/** Upload photo. Client kirim base64 (tanpa header data:), mimeType, filename. */
function uploadPhoto(token, base64, mimeType, filename) {
  const s = _session(token);
  if (!base64) throw new Error('File kosong');
  const folder = _folder();
  const blob = Utilities.newBlob(Utilities.base64Decode(base64), mimeType || 'image/jpeg',
    (filename || (s.nikId + '.jpg')));
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  const id = file.getId();
  const url = 'https://drive.google.com/thumbnail?id=' + id + '&sz=w400';
  _updateAnggota(s.nikId, { photoUrl: url }, false);
  return { ok: true, url: url, fileId: id };
}

// ======================= CUTI =======================
function listCuti(token, mineOnly) {
  const s = _session(token);
  const ds = _rowsAsObjects(_sheet(SHEETS.CUTI));
  let rows = ds.rows.map(function(r){
    return {
      id: r.ID, nikId: r.NIK_ID, nama: r.Nama,
      mulai: _fmtDate(r.Tanggal_Mulai), selesai: _fmtDate(r.Tanggal_Selesai),
      jenis: r.Jenis_Cuti, alasan: r.Alasan,
      status: r.Status, catatanAdmin: r.Catatan_Admin,
      diajukan: _fmtDateTime(r.Diajukan), diproses: _fmtDateTime(r.Diproses)
    };
  });
  if (mineOnly || s.role !== 'admin') rows = rows.filter(function(r){ return r.nikId === s.nikId; });
  rows.sort(function(a,b){ return (b.diajukan||'').localeCompare(a.diajukan||''); });
  return rows;
}

function ajukanCuti(token, data) {
  const s = _session(token);
  if (!data.mulai || !data.selesai) throw new Error('Tanggal cuti wajib diisi');
  const sh = _sheet(SHEETS.CUTI);
  sh.appendRow([
    _uid('CT'), s.nikId, s.nama,
    data.mulai, data.selesai,
    data.jenis || 'Tahunan', data.alasan || '',
    'Pending', '', new Date(), ''
  ]);
  return { ok: true };
}

function prosesCuti(token, id, status, catatan) {
  _requireAdmin(token);
  const sh = _sheet(SHEETS.CUTI);
  const ds = _rowsAsObjects(sh);
  const row = ds.rows.find(function(r){ return r.ID === id; });
  if (!row) throw new Error('Pengajuan cuti tidak ditemukan');
  const h = ds.headers;
  sh.getRange(row._row, h.indexOf('Status') + 1).setValue(status);
  sh.getRange(row._row, h.indexOf('Catatan_Admin') + 1).setValue(catatan || '');
  sh.getRange(row._row, h.indexOf('Diproses') + 1).setValue(new Date());
  return { ok: true };
}

// ======================= RESIGN =======================
function listResign(token, mineOnly) {
  const s = _session(token);
  const ds = _rowsAsObjects(_sheet(SHEETS.RESIGN));
  let rows = ds.rows.map(function(r){
    return {
      id: r.ID, nikId: r.NIK_ID, nama: r.Nama,
      efektif: _fmtDate(r.Tanggal_Efektif), alasan: r.Alasan,
      status: r.Status, catatanAdmin: r.Catatan_Admin,
      diajukan: _fmtDateTime(r.Diajukan), diproses: _fmtDateTime(r.Diproses)
    };
  });
  if (mineOnly || s.role !== 'admin') rows = rows.filter(function(r){ return r.nikId === s.nikId; });
  rows.sort(function(a,b){ return (b.diajukan||'').localeCompare(a.diajukan||''); });
  return rows;
}

function ajukanResign(token, data) {
  const s = _session(token);
  if (!data.efektif) throw new Error('Tanggal efektif wajib diisi');
  _sheet(SHEETS.RESIGN).appendRow([
    _uid('RS'), s.nikId, s.nama,
    data.efektif, data.alasan || '',
    'Pending', '', new Date(), ''
  ]);
  return { ok: true };
}

function prosesResign(token, id, status, catatan) {
  _requireAdmin(token);
  const sh = _sheet(SHEETS.RESIGN);
  const ds = _rowsAsObjects(sh);
  const row = ds.rows.find(function(r){ return r.ID === id; });
  if (!row) throw new Error('Pengajuan resign tidak ditemukan');
  const h = ds.headers;
  sh.getRange(row._row, h.indexOf('Status') + 1).setValue(status);
  sh.getRange(row._row, h.indexOf('Catatan_Admin') + 1).setValue(catatan || '');
  sh.getRange(row._row, h.indexOf('Diproses') + 1).setValue(new Date());
  if (status === 'Disetujui') {
    _updateAnggota(row.NIK_ID, { active: 'Resign', locked: true }, true);
  }
  return { ok: true };
}

// ======================= PENGUMUMAN =======================
function listPengumuman(token) {
  _session(token);
  const ds = _rowsAsObjects(_sheet(SHEETS.PENGUMUMAN));
  return ds.rows.map(function(r){
    return {
      id: r.ID, judul: r.Judul, isi: r.Isi,
      tanggal: _fmtDateTime(r.Tanggal), penulis: r.Penulis,
      penting: r.Penting === true || String(r.Penting).toLowerCase() === 'true'
    };
  }).sort(function(a,b){ return (b.tanggal||'').localeCompare(a.tanggal||''); });
}

function createPengumuman(token, data) {
  const s = _requireAdmin(token);
  if (!data.judul) throw new Error('Judul wajib diisi');
  _sheet(SHEETS.PENGUMUMAN).appendRow([
    _uid('PG'), data.judul, data.isi || '',
    new Date(), s.nama, !!data.penting
  ]);
  return { ok: true };
}
function deletePengumuman(token, id) {
  _requireAdmin(token);
  const sh = _sheet(SHEETS.PENGUMUMAN);
  const ds = _rowsAsObjects(sh);
  const row = ds.rows.find(function(r){ return r.ID === id; });
  if (row) sh.deleteRow(row._row);
  return { ok: true };
}

// ======================= POSTING MEDSOS =======================
function listPosting(token) {
  _session(token);
  const ds = _rowsAsObjects(_sheet(SHEETS.POSTING));
  return ds.rows.map(function(r){
    return {
      id: r.ID, judul: r.Judul, isi: r.Isi,
      imageUrl: r.Image_URL, link: r.Link,
      platform: r.Platform, tanggal: _fmtDateTime(r.Tanggal)
    };
  }).sort(function(a,b){ return (b.tanggal||'').localeCompare(a.tanggal||''); });
}

function createPosting(token, data) {
  _requireAdmin(token);
  if (!data.judul) throw new Error('Judul wajib diisi');
  _sheet(SHEETS.POSTING).appendRow([
    _uid('PS'), data.judul, data.isi || '',
    data.imageUrl || '', data.link || '',
    data.platform || 'Web', new Date()
  ]);
  return { ok: true };
}
function deletePosting(token, id) {
  _requireAdmin(token);
  const sh = _sheet(SHEETS.POSTING);
  const ds = _rowsAsObjects(sh);
  const row = ds.rows.find(function(r){ return r.ID === id; });
  if (row) sh.deleteRow(row._row);
  return { ok: true };
}

// ======================= DASHBOARD STATISTIK =======================
function getStats(token) {
  _requireAdmin(token);
  const anggota = _rowsAsObjects(_sheet(SHEETS.ANGGOTA)).rows;
  const cuti = _rowsAsObjects(_sheet(SHEETS.CUTI)).rows;
  const resign = _rowsAsObjects(_sheet(SHEETS.RESIGN)).rows;
  const logs = _rowsAsObjects(_sheet(SHEETS.LOGIN_LOG)).rows;

  const byStatus = {};
  const byJabatan = {};
  const byPendidikan = {};
  const byGolDarah = {};
  let terkunci = 0, tanpaKta = 0;
  anggota.forEach(function(a){
    const st = a.Active || 'Aktif';
    byStatus[st] = (byStatus[st]||0)+1;
    if (a.Jabatan) byJabatan[a.Jabatan] = (byJabatan[a.Jabatan]||0)+1;
    if (a.Pendidikan) byPendidikan[a.Pendidikan] = (byPendidikan[a.Pendidikan]||0)+1;
    if (a.Golongan_Darah) byGolDarah[a.Golongan_Darah] = (byGolDarah[a.Golongan_Darah]||0)+1;
    if (a.Locked === true || String(a.Locked).toLowerCase()==='true') terkunci++;
    if (!a.No_KTA) tanpaKta++;
  });

  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  const loginHariIni = logs.filter(function(l){
    return l.Action === 'LOGIN' && _fmtDate(l.Waktu) === today;
  }).length;

  return {
    totalAnggota: anggota.length,
    anggotaPerStatus: byStatus,
    anggotaPerJabatan: byJabatan,
    anggotaPerPendidikan: byPendidikan,
    anggotaPerGolDarah: byGolDarah,
    terkunci: terkunci,
    tanpaKta: tanpaKta,
    cutiPending: cuti.filter(function(c){return c.Status==='Pending';}).length,
    cutiDisetujui: cuti.filter(function(c){return c.Status==='Disetujui';}).length,
    cutiDitolak: cuti.filter(function(c){return c.Status==='Ditolak';}).length,
    resignPending: resign.filter(function(r){return r.Status==='Pending';}).length,
    resignDisetujui: resign.filter(function(r){return r.Status==='Disetujui';}).length,
    loginHariIni: loginHariIni,
    loginTerbaru: logs.slice(-15).reverse().map(function(l){
      return {
        waktu: _fmtDateTime(l.Waktu), nikId: l.NIK_ID,
        nama: l.Nama, role: l.Role, action: l.Action
      };
    })
  };
}

// ======================= UTIL =======================
function serverTime() {
  return {
    iso: new Date().toISOString(),
    formatted: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss'),
    tz: Session.getScriptTimeZone()
  };
}
