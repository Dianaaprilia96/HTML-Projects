/* ============================================
   Storage utilities & seed data
   Aplikasi Serikat Pekerja
   ============================================ */

const SP_KEY = 'serikat_pekerja_v1';

const SP_DEFAULT = {
  // Admin credentials (default — bisa diubah lewat profil)
  admin: {
    username: 'admin',
    password: 'admin123',
    nama: 'Administrator PUK',
    email: 'admin@serikatpekerja.id'
  },

  // Profil PUK
  profilPUK: {
    namaPUK: 'PUK SP-LEM SPSI Contoh',
    namaPerusahaan: 'PT Contoh Sejahtera',
    alamat: 'Jl. Industri No. 1, Bekasi, Jawa Barat',
    telepon: '021-1234567',
    email: 'puk@contoh.id',
    tanggalBerdiri: '2010-05-01',
    visi: 'Menjadi serikat pekerja yang independen, demokratis, dan profesional dalam memperjuangkan hak-hak pekerja.',
    misi: '1. Memperjuangkan kesejahteraan anggota.\n2. Mendorong hubungan industrial yang harmonis.\n3. Memberikan pendidikan dan advokasi kepada anggota.\n4. Menjalin kerja sama dengan instansi terkait.',
    deskripsi: 'PUK SP-LEM SPSI adalah unit kerja serikat pekerja tingkat perusahaan yang menjadi wadah aspirasi dan perjuangan pekerja.'
  },

  // Pengurus dengan WhatsApp
  pengurus: [
    { id: 1, nama: 'Budi Santoso', jabatan: 'Ketua', whatsapp: '628123456789', email: 'budi@example.com' },
    { id: 2, nama: 'Siti Nurhaliza', jabatan: 'Sekretaris', whatsapp: '628234567890', email: 'siti@example.com' },
    { id: 3, nama: 'Ahmad Hidayat', jabatan: 'Bendahara', whatsapp: '628345678901', email: 'ahmad@example.com' },
    { id: 4, nama: 'Dewi Lestari', jabatan: 'Wakil Ketua', whatsapp: '628456789012', email: 'dewi@example.com' }
  ],

  // Media Sosial
  mediaSosial: {
    instagram: 'https://instagram.com/serikatpekerja',
    tiktok: 'https://tiktok.com/@serikatpekerja',
    web: 'https://serikatpekerja.id',
    blogger: 'https://serikatpekerja.blogspot.com'
  },

  // Anggota
  anggota: [
    { id: 1, nia: 'SP-2023001', nama: 'Andi Wijaya', nik: '3275012345678901', jenisKelamin: 'Laki-laki', tanggalLahir: '1990-03-15', alamat: 'Jl. Mawar No. 10', telepon: '081234567890', email: 'andi@example.com', departemen: 'Produksi', jabatan: 'Operator', tanggalMasuk: '2018-04-01', tanggalGabung: '2023-01-15', status: 'Aktif' },
    { id: 2, nia: 'SP-2023002', nama: 'Rina Marlina', nik: '3275012345678902', jenisKelamin: 'Perempuan', tanggalLahir: '1992-07-22', alamat: 'Jl. Melati No. 5', telepon: '081234567891', email: 'rina@example.com', departemen: 'QC', jabatan: 'Inspektur QC', tanggalMasuk: '2019-08-12', tanggalGabung: '2023-02-10', status: 'Aktif' },
    { id: 3, nia: 'SP-2023003', nama: 'Hendra Kusuma', nik: '3275012345678903', jenisKelamin: 'Laki-laki', tanggalLahir: '1988-11-30', alamat: 'Jl. Anggrek No. 8', telepon: '081234567892', email: 'hendra@example.com', departemen: 'Maintenance', jabatan: 'Teknisi', tanggalMasuk: '2015-06-15', tanggalGabung: '2023-03-05', status: 'Aktif' },
    { id: 4, nia: 'SP-2024001', nama: 'Lia Permata', nik: '3275012345678904', jenisKelamin: 'Perempuan', tanggalLahir: '1995-02-18', alamat: 'Jl. Kenanga No. 3', telepon: '081234567893', email: 'lia@example.com', departemen: 'Logistik', jabatan: 'Staff Gudang', tanggalMasuk: '2020-11-20', tanggalGabung: '2024-01-10', status: 'Aktif' },
    { id: 5, nia: 'SP-2024002', nama: 'Bagus Setiawan', nik: '3275012345678905', jenisKelamin: 'Laki-laki', tanggalLahir: '1987-05-09', alamat: 'Jl. Cempaka No. 12', telepon: '081234567894', email: 'bagus@example.com', departemen: 'Produksi', jabatan: 'Foreman', tanggalMasuk: '2014-03-08', tanggalGabung: '2024-02-15', status: 'Nonaktif' }
  ],

  // Pengumuman
  pengumuman: [
    { id: 1, judul: 'Rapat Anggota Tahunan 2025', isi: 'Diberitahukan kepada seluruh anggota bahwa Rapat Anggota Tahunan akan dilaksanakan pada tanggal 15 Juni 2025 di Aula Pertemuan PT Contoh.', tanggal: '2025-05-01', kategori: 'Rapat', penting: true },
    { id: 2, judul: 'Pelatihan K3 Lanjutan', isi: 'Akan diadakan pelatihan Keselamatan dan Kesehatan Kerja (K3) tingkat lanjut. Anggota yang berminat dapat mendaftar ke sekretariat.', tanggal: '2025-04-20', kategori: 'Pelatihan', penting: false },
    { id: 3, judul: 'Pembagian THR 2025', isi: 'Pembagian Tunjangan Hari Raya tahun 2025 akan dilakukan paling lambat H-7 Idul Fitri sesuai ketentuan perusahaan dan PKB.', tanggal: '2025-03-25', kategori: 'Informasi', penting: true }
  ],

  // Pengajuan Resign
  resign: [
    { id: 1, nama: 'Joko Susilo', nia: 'SP-2022015', departemen: 'Produksi', tanggalKeluar: '2025-06-01', alasan: 'Mendapat pekerjaan baru di luar kota.', tanggalPengajuan: '2025-04-10', status: 'Pending' },
    { id: 2, nama: 'Nina Aprilia', nia: 'SP-2021008', departemen: 'Admin', tanggalKeluar: '2025-05-15', alasan: 'Melanjutkan pendidikan S2.', tanggalPengajuan: '2025-04-05', status: 'Disetujui' }
  ],

  // Pengaduan
  pengaduan: [
    { id: 1, nama: 'Anggota Anonim', nia: 'SP-2023001', kategori: 'Lingkungan Kerja', subjek: 'Ventilasi area produksi kurang baik', isi: 'Kami merasa ventilasi di area produksi line 2 kurang memadai sehingga sirkulasi udara tidak lancar.', tanggal: '2025-04-15', status: 'Baru' },
    { id: 2, nama: 'Rina Marlina', nia: 'SP-2023002', kategori: 'Hak Pekerja', subjek: 'Permintaan kejelasan jam lembur', isi: 'Mohon kejelasan terkait perhitungan jam lembur untuk shift malam yang berbeda dengan PKB.', tanggal: '2025-04-18', status: 'Diproses' }
  ],

  // Data Kontrak Pekerja
  kontrak: [
    { id: 1, nip: 'KP-001', nama: 'Setyo Budi', departemen: 'Produksi', jabatan: 'Operator Mesin', jenisKontrak: 'PKWT', tanggalMulai: '2024-01-01', tanggalBerakhir: '2025-01-01', gajiPokok: 4500000, status: 'Aktif', catatan: 'Kontrak pertama' },
    { id: 2, nip: 'KP-002', nama: 'Wahyu Hidayat', departemen: 'QC', jabatan: 'QC Inspector', jenisKontrak: 'PKWT', tanggalMulai: '2024-03-15', tanggalBerakhir: '2025-03-15', gajiPokok: 4800000, status: 'Aktif', catatan: 'Perpanjangan ke-1' },
    { id: 3, nip: 'KP-003', nama: 'Indri Lestari', departemen: 'Admin', jabatan: 'Staff Admin', jenisKontrak: 'PKWTT', tanggalMulai: '2022-08-01', tanggalBerakhir: '', gajiPokok: 5200000, status: 'Aktif', catatan: 'Karyawan tetap' },
    { id: 4, nip: 'KP-004', nama: 'Faisal Rahman', departemen: 'Maintenance', jabatan: 'Helper', jenisKontrak: 'Harian Lepas', tanggalMulai: '2025-02-01', tanggalBerakhir: '2025-05-01', gajiPokok: 3500000, status: 'Berakhir', catatan: 'Kontrak harian' }
  ],

  // AI Gemini API key
  geminiApiKey: '',

  // Counter untuk ID
  counters: { anggota: 5, pengurus: 4, pengumuman: 3, resign: 2, pengaduan: 2, kontrak: 4 },

  // Sesi login
  authenticated: false
};

const Storage = {
  load() {
    try {
      const raw = localStorage.getItem(SP_KEY);
      if (!raw) {
        this.save(SP_DEFAULT);
        return JSON.parse(JSON.stringify(SP_DEFAULT));
      }
      const data = JSON.parse(raw);
      // Merge defaults untuk field baru
      return Object.assign({}, SP_DEFAULT, data);
    } catch (e) {
      console.error('Storage load error', e);
      return JSON.parse(JSON.stringify(SP_DEFAULT));
    }
  },
  save(data) {
    try {
      localStorage.setItem(SP_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Storage save error', e);
    }
  },
  reset() {
    localStorage.removeItem(SP_KEY);
    return this.load();
  },
  get state() { return this.load(); },

  // Helper: nextId untuk koleksi
  nextId(collectionName) {
    const data = this.load();
    data.counters[collectionName] = (data.counters[collectionName] || 0) + 1;
    this.save(data);
    return data.counters[collectionName];
  }
};

// Toast utility
const Toast = {
  show(message, type = 'info', duration = 3000) {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.animation = 'toastOut .25s ease forwards';
      setTimeout(() => el.remove(), 260);
    }, duration);
  },
  success(m) { this.show(m, 'success'); },
  error(m) { this.show(m, 'error'); },
  warning(m) { this.show(m, 'warning'); }
};

// Modal utility
const Modal = {
  open(id) {
    const m = document.getElementById(id);
    if (m) m.classList.add('show');
  },
  close(id) {
    const m = document.getElementById(id);
    if (m) m.classList.remove('show');
  },
  closeAll() {
    document.querySelectorAll('.modal-backdrop.show').forEach(m => m.classList.remove('show'));
  }
};

// Confirm dialog (browser native, simple)
function spConfirm(msg) { return window.confirm(msg); }

// Format helpers
function fmtDate(s) {
  if (!s) return '-';
  try {
    const d = new Date(s);
    if (isNaN(d.getTime())) return s;
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch { return s; }
}
function fmtRupiah(n) {
  if (n === null || n === undefined || n === '') return '-';
  const num = Number(n) || 0;
  return 'Rp ' + num.toLocaleString('id-ID');
}
function escapeHtml(s) {
  if (s === null || s === undefined) return '';
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

// CSV Helpers
const CSV = {
  // Convert array of objects -> CSV string
  stringify(rows, headers) {
    if (!rows || rows.length === 0) return headers ? headers.join(',') + '\n' : '';
    const keys = headers || Object.keys(rows[0]);
    const escape = v => {
      if (v === null || v === undefined) return '';
      const s = String(v);
      if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
      return s;
    };
    const lines = [keys.join(',')];
    rows.forEach(r => lines.push(keys.map(k => escape(r[k])).join(',')));
    return lines.join('\n');
  },
  // Parse CSV string -> array of objects
  parse(text) {
    const lines = [];
    let cur = '';
    let inQuote = false;
    let row = [];
    let field = '';
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      const next = text[i + 1];
      if (inQuote) {
        if (c === '"' && next === '"') { field += '"'; i++; }
        else if (c === '"') { inQuote = false; }
        else { field += c; }
      } else {
        if (c === '"') { inQuote = true; }
        else if (c === ',') { row.push(field); field = ''; }
        else if (c === '\n') { row.push(field); lines.push(row); row = []; field = ''; }
        else if (c === '\r') { /* skip */ }
        else { field += c; }
      }
    }
    if (field !== '' || row.length) { row.push(field); lines.push(row); }
    if (lines.length === 0) return [];
    const headers = lines.shift().map(h => h.trim());
    return lines
      .filter(r => r.length && r.some(c => c !== ''))
      .map(r => {
        const obj = {};
        headers.forEach((h, i) => obj[h] = r[i] !== undefined ? r[i] : '');
        return obj;
      });
  },
  download(filename, text) {
    const blob = new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a); URL.revokeObjectURL(url);
  }
};

// Auth helpers
const Auth = {
  isLoggedIn() {
    return sessionStorage.getItem('sp_authed') === '1';
  },
  login(username, password) {
    const data = Storage.load();
    if (username === data.admin.username && password === data.admin.password) {
      sessionStorage.setItem('sp_authed', '1');
      sessionStorage.setItem('sp_admin_name', data.admin.nama);
      return true;
    }
    return false;
  },
  logout() {
    sessionStorage.removeItem('sp_authed');
    sessionStorage.removeItem('sp_admin_name');
  },
  guard() {
    if (!this.isLoggedIn()) {
      window.location.href = 'index.html';
      return false;
    }
    return true;
  }
};
