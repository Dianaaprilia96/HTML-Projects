/* ============================================
   Admin Panel Logic
   Aplikasi Serikat Pekerja
   ============================================ */

if (!Auth.guard()) { /* redirected */ }

const App = {
  currentPage: 'dashboard',
  state: {
    anggotaSearch: '',
    kontrakSearch: ''
  },

  init() {
    const data = Storage.load();
    document.getElementById('brandName').textContent = data.profilPUK.namaPUK;
    const adminName = sessionStorage.getItem('sp_admin_name') || data.admin.nama;
    document.getElementById('adminName').textContent = adminName;
    document.getElementById('topAdminName').textContent = adminName;
    document.getElementById('userAvatar').textContent = adminName.charAt(0).toUpperCase();

    // Sidebar nav
    document.querySelectorAll('.sidebar .menu a[data-page]').forEach(a => {
      a.addEventListener('click', e => {
        e.preventDefault();
        this.navigate(a.getAttribute('data-page'));
        if (window.innerWidth <= 900) {
          document.getElementById('sidebar').classList.remove('open');
        }
      });
    });

    document.getElementById('btnLogout').addEventListener('click', e => {
      e.preventDefault();
      if (spConfirm('Yakin ingin logout?')) {
        Auth.logout();
        window.location.href = 'index.html';
      }
    });

    document.getElementById('sidebarToggle').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
    });

    this.updateBadges();
    this.navigate('dashboard');
  },

  updateBadges() {
    const data = Storage.load();
    const pendingResign = data.resign.filter(r => r.status === 'Pending').length;
    const baruPengaduan = data.pengaduan.filter(p => p.status === 'Baru').length;

    const br = document.getElementById('badgeResign');
    if (pendingResign > 0) { br.style.display = 'inline-block'; br.textContent = pendingResign; }
    else br.style.display = 'none';

    const bp = document.getElementById('badgePengaduan');
    if (baruPengaduan > 0) { bp.style.display = 'inline-block'; bp.textContent = baruPengaduan; }
    else bp.style.display = 'none';
  },

  navigate(page) {
    this.currentPage = page;
    document.querySelectorAll('.sidebar .menu a[data-page]').forEach(a => {
      a.classList.toggle('active', a.getAttribute('data-page') === page);
    });
    const titles = {
      dashboard: 'Dashboard',
      anggota: 'Manajemen Anggota',
      pengumuman: 'Pengumuman',
      resign: 'Pengajuan Resign',
      pengaduan: 'Pengaduan',
      kontrak: 'Data Kontrak Pekerja',
      pengurus: 'WhatsApp Pengurus',
      medsos: 'Media Sosial',
      profil: 'Profil PUK',
      ai: 'AI Gemini Assistant'
    };
    document.getElementById('pageTitle').textContent = titles[page] || page;

    const renderer = Pages[page];
    if (renderer) renderer();
    else document.getElementById('contentArea').innerHTML = '<div class="alert alert-warning">Halaman tidak ditemukan</div>';

    this.updateBadges();
  }
};

// Helper: render to content area
function render(html) {
  document.getElementById('contentArea').innerHTML = html;
}

// =====================================================
// PAGES
// =====================================================
const Pages = {};

// -----------------------------------------------------
// DASHBOARD
// -----------------------------------------------------
Pages.dashboard = function () {
  const data = Storage.load();
  const totalAnggota = data.anggota.length;
  const aktif = data.anggota.filter(a => a.status === 'Aktif').length;
  const totalKontrak = data.kontrak.length;
  const kontrakAktif = data.kontrak.filter(k => k.status === 'Aktif').length;
  const pendingResign = data.resign.filter(r => r.status === 'Pending').length;
  const baruPengaduan = data.pengaduan.filter(p => p.status === 'Baru').length;
  const totalPengumuman = data.pengumuman.length;

  // Hitung kontrak yang akan berakhir dalam 30 hari
  const today = new Date();
  const in30 = new Date(today.getTime() + 30 * 86400000);
  const willExpire = data.kontrak.filter(k => {
    if (!k.tanggalBerakhir || k.status !== 'Aktif') return false;
    const d = new Date(k.tanggalBerakhir);
    return d >= today && d <= in30;
  });

  // Pengumuman terbaru
  const recentP = [...data.pengumuman].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal)).slice(0, 5);

  render(`
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon bg-primary">👥</div>
        <div>
          <div class="stat-value">${totalAnggota}</div>
          <div class="stat-label">Total Anggota (${aktif} aktif)</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon bg-info">📄</div>
        <div>
          <div class="stat-value">${totalKontrak}</div>
          <div class="stat-label">Pekerja Kontrak (${kontrakAktif} aktif)</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon bg-warning">📤</div>
        <div>
          <div class="stat-value">${pendingResign}</div>
          <div class="stat-label">Pengajuan Resign Pending</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon bg-danger">📨</div>
        <div>
          <div class="stat-value">${baruPengaduan}</div>
          <div class="stat-label">Pengaduan Baru</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon bg-success">📢</div>
        <div>
          <div class="stat-value">${totalPengumuman}</div>
          <div class="stat-label">Total Pengumuman</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon bg-purple">⏰</div>
        <div>
          <div class="stat-value">${willExpire.length}</div>
          <div class="stat-label">Kontrak Berakhir (30 hari)</div>
        </div>
      </div>
    </div>

    <div class="form-row">
      <div class="panel">
        <div class="panel-header"><h2>📢 Pengumuman Terbaru</h2></div>
        <div class="panel-body">
          ${recentP.length === 0 ? '<div class="text-muted">Belum ada pengumuman.</div>' :
            recentP.map(p => `
              <div class="list-card" style="padding: .75rem; margin-bottom: .5rem;">
                <h4 style="font-size: 1rem;">${p.penting ? '⭐ ' : ''}${escapeHtml(p.judul)}</h4>
                <div class="meta">${fmtDate(p.tanggal)} &middot; ${escapeHtml(p.kategori)}</div>
              </div>
            `).join('')}
        </div>
      </div>

      <div class="panel">
        <div class="panel-header"><h2>⏰ Kontrak Akan Berakhir</h2></div>
        <div class="panel-body">
          ${willExpire.length === 0 ? '<div class="text-muted">Tidak ada kontrak yang akan berakhir dalam 30 hari.</div>' :
            willExpire.map(k => `
              <div class="list-card" style="padding: .75rem; margin-bottom: .5rem;">
                <h4 style="font-size: 1rem;">${escapeHtml(k.nama)} <span class="text-muted" style="font-weight:400;">(${escapeHtml(k.nip)})</span></h4>
                <div class="meta">${escapeHtml(k.jabatan)} &middot; Berakhir: ${fmtDate(k.tanggalBerakhir)}</div>
              </div>
            `).join('')}
        </div>
      </div>
    </div>

    <div class="alert mt-2">
      <strong>Tips:</strong> Gunakan menu di sidebar untuk mengakses semua fitur. Data disimpan secara lokal di browser Anda — jangan lupa <em>backup</em> data secara berkala melalui fitur Export di setiap modul.
    </div>
  `);
};

// -----------------------------------------------------
// MANAJEMEN ANGGOTA
// -----------------------------------------------------
Pages.anggota = function () {
  const data = Storage.load();
  const search = App.state.anggotaSearch.toLowerCase();
  const filtered = data.anggota.filter(a => {
    if (!search) return true;
    return [a.nia, a.nama, a.nik, a.departemen, a.jabatan, a.status, a.email, a.telepon]
      .some(v => String(v || '').toLowerCase().includes(search));
  });

  render(`
    <div class="panel">
      <div class="panel-header">
        <h2>Database Anggota (${filtered.length}/${data.anggota.length})</h2>
        <div class="toolbar">
          <div class="search-box">
            <input type="search" id="searchAnggota" placeholder="Cari NIA, nama, NIK, departemen..." value="${escapeHtml(App.state.anggotaSearch)}" />
          </div>
          <button class="btn btn-success btn-sm" onclick="Anggota.exportExcel()">📥 Export Excel</button>
          <button class="btn btn-info btn-sm" onclick="Anggota.exportCSV()">📥 Export CSV</button>
          <button class="btn btn-warning btn-sm" onclick="Anggota.importTrigger()">📤 Import</button>
          <input type="file" id="importAnggotaFile" accept=".csv,.xlsx,.xls" style="display:none;" onchange="Anggota.importFile(this)" />
          <button class="btn btn-primary btn-sm" onclick="Anggota.openForm()">+ Tambah Anggota</button>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>NIA</th>
              <th>Nama</th>
              <th>NIK</th>
              <th>Departemen</th>
              <th>Jabatan</th>
              <th>Telepon</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length === 0 ? '<tr><td colspan="8" class="empty">Tidak ada data anggota.</td></tr>' :
              filtered.map(a => `
                <tr>
                  <td><strong>${escapeHtml(a.nia)}</strong></td>
                  <td>${escapeHtml(a.nama)}</td>
                  <td>${escapeHtml(a.nik)}</td>
                  <td>${escapeHtml(a.departemen)}</td>
                  <td>${escapeHtml(a.jabatan)}</td>
                  <td>${escapeHtml(a.telepon)}</td>
                  <td><span class="badge-status ${a.status === 'Aktif' ? 'aktif' : 'nonaktif'}">${escapeHtml(a.status)}</span></td>
                  <td class="actions">
                    <button class="btn btn-sm btn-info" onclick="Anggota.view(${a.id})" title="Detail">👁</button>
                    <button class="btn btn-sm btn-primary" onclick="Anggota.openForm(${a.id})" title="Edit">✏️</button>
                    <button class="btn btn-sm btn-danger" onclick="Anggota.del(${a.id})" title="Hapus">🗑</button>
                  </td>
                </tr>
              `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `);

  document.getElementById('searchAnggota').addEventListener('input', e => {
    App.state.anggotaSearch = e.target.value;
    Pages.anggota();
  });
};

const Anggota = {
  openForm(id) {
    const data = Storage.load();
    const a = id ? data.anggota.find(x => x.id === id) : {
      nia: '', nama: '', nik: '', jenisKelamin: '', tanggalLahir: '', alamat: '',
      telepon: '', email: '', departemen: '', jabatan: '', tanggalMasuk: '',
      tanggalGabung: new Date().toISOString().slice(0, 10), status: 'Aktif'
    };
    document.getElementById('modalTitle').textContent = id ? 'Edit Anggota' : 'Tambah Anggota';
    document.getElementById('modalBody').innerHTML = `
      <form id="formAnggota">
        <div class="form-row">
          <div class="form-group">
            <label>NIA *</label>
            <input name="nia" required value="${escapeHtml(a.nia)}" />
            <div class="help-text">Nomor Induk Anggota (otomatis untuk anggota baru jika dikosongkan)</div>
          </div>
          <div class="form-group">
            <label>Status</label>
            <select name="status">
              <option ${a.status === 'Aktif' ? 'selected' : ''}>Aktif</option>
              <option ${a.status === 'Nonaktif' ? 'selected' : ''}>Nonaktif</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>Nama Lengkap *</label>
          <input name="nama" required value="${escapeHtml(a.nama)}" />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>NIK *</label>
            <input name="nik" required pattern="\\d{16}" maxlength="16" value="${escapeHtml(a.nik)}" />
          </div>
          <div class="form-group">
            <label>Jenis Kelamin *</label>
            <select name="jenisKelamin" required>
              <option value="">-- pilih --</option>
              <option ${a.jenisKelamin === 'Laki-laki' ? 'selected' : ''}>Laki-laki</option>
              <option ${a.jenisKelamin === 'Perempuan' ? 'selected' : ''}>Perempuan</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Tanggal Lahir *</label>
            <input type="date" name="tanggalLahir" required value="${escapeHtml(a.tanggalLahir)}" />
          </div>
          <div class="form-group">
            <label>Telepon *</label>
            <input name="telepon" required value="${escapeHtml(a.telepon)}" />
          </div>
        </div>
        <div class="form-group">
          <label>Alamat *</label>
          <textarea name="alamat" required>${escapeHtml(a.alamat)}</textarea>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Email</label>
            <input type="email" name="email" value="${escapeHtml(a.email)}" />
          </div>
          <div class="form-group">
            <label>Departemen *</label>
            <input name="departemen" required value="${escapeHtml(a.departemen)}" />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Jabatan *</label>
            <input name="jabatan" required value="${escapeHtml(a.jabatan)}" />
          </div>
          <div class="form-group">
            <label>Tanggal Mulai Bekerja</label>
            <input type="date" name="tanggalMasuk" value="${escapeHtml(a.tanggalMasuk)}" />
          </div>
        </div>
        <div class="form-group">
          <label>Tanggal Bergabung Serikat</label>
          <input type="date" name="tanggalGabung" value="${escapeHtml(a.tanggalGabung)}" />
        </div>
      </form>
    `;
    document.getElementById('modalFooter').innerHTML = `
      <button class="btn btn-secondary" onclick="Modal.close('genericModal')">Batal</button>
      <button class="btn btn-primary" onclick="Anggota.save(${id || 0})">Simpan</button>
    `;
    Modal.open('genericModal');
  },

  save(id) {
    const f = document.getElementById('formAnggota');
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const fd = new FormData(f);
    const obj = Object.fromEntries(fd.entries());
    if (!/^\d{16}$/.test(obj.nik)) { Toast.error('NIK harus 16 digit angka'); return; }
    const data = Storage.load();
    if (id) {
      const idx = data.anggota.findIndex(x => x.id === id);
      if (idx >= 0) data.anggota[idx] = Object.assign({}, data.anggota[idx], obj);
      Toast.success('Data anggota diperbarui.');
    } else {
      const newId = Storage.nextId('anggota');
      let nia = obj.nia;
      if (!nia) {
        const year = new Date().getFullYear();
        nia = `SP-${year}${String(newId).padStart(3, '0')}`;
      }
      // Cek duplikasi NIK / NIA
      if (data.anggota.some(a => a.nik === obj.nik)) { Toast.error('NIK sudah terdaftar'); return; }
      if (data.anggota.some(a => a.nia === nia)) { Toast.error('NIA sudah dipakai'); return; }
      data.anggota.push(Object.assign({ id: newId, nia }, obj));
      Toast.success(`Anggota baru ditambahkan. NIA: ${nia}`);
    }
    Storage.save(data);
    Modal.close('genericModal');
    Pages.anggota();
  },

  del(id) {
    if (!spConfirm('Yakin hapus anggota ini?')) return;
    const data = Storage.load();
    data.anggota = data.anggota.filter(x => x.id !== id);
    Storage.save(data);
    Toast.success('Anggota dihapus.');
    Pages.anggota();
  },

  view(id) {
    const data = Storage.load();
    const a = data.anggota.find(x => x.id === id);
    if (!a) return;
    document.getElementById('modalTitle').textContent = `Detail: ${a.nama}`;
    document.getElementById('modalBody').innerHTML = `
      <div class="form-row">
        <div><strong>NIA:</strong> ${escapeHtml(a.nia)}</div>
        <div><strong>Status:</strong> <span class="badge-status ${a.status === 'Aktif' ? 'aktif' : 'nonaktif'}">${escapeHtml(a.status)}</span></div>
        <div><strong>NIK:</strong> ${escapeHtml(a.nik)}</div>
        <div><strong>Jenis Kelamin:</strong> ${escapeHtml(a.jenisKelamin)}</div>
        <div><strong>Tanggal Lahir:</strong> ${fmtDate(a.tanggalLahir)}</div>
        <div><strong>Telepon:</strong> ${escapeHtml(a.telepon)}</div>
        <div><strong>Email:</strong> ${escapeHtml(a.email || '-')}</div>
        <div><strong>Departemen:</strong> ${escapeHtml(a.departemen)}</div>
        <div><strong>Jabatan:</strong> ${escapeHtml(a.jabatan)}</div>
        <div><strong>Mulai Kerja:</strong> ${fmtDate(a.tanggalMasuk)}</div>
        <div><strong>Gabung Serikat:</strong> ${fmtDate(a.tanggalGabung)}</div>
        <div style="grid-column: 1 / -1;"><strong>Alamat:</strong><br>${escapeHtml(a.alamat)}</div>
      </div>
    `;
    document.getElementById('modalFooter').innerHTML = `
      <button class="btn btn-secondary" onclick="Modal.close('genericModal')">Tutup</button>
      <button class="btn btn-primary" onclick="Modal.close('genericModal'); Anggota.openForm(${a.id})">Edit</button>
    `;
    Modal.open('genericModal');
  },

  exportCSV() {
    const data = Storage.load();
    const cols = ['nia','nama','nik','jenisKelamin','tanggalLahir','alamat','telepon','email','departemen','jabatan','tanggalMasuk','tanggalGabung','status'];
    const csv = CSV.stringify(data.anggota, cols);
    CSV.download(`anggota_${new Date().toISOString().slice(0,10)}.csv`, csv);
    Toast.success('Data anggota diekspor ke CSV.');
  },

  exportExcel() {
    const data = Storage.load();
    const ws = XLSX.utils.json_to_sheet(data.anggota.map(a => ({
      NIA: a.nia, Nama: a.nama, NIK: a.nik, 'Jenis Kelamin': a.jenisKelamin,
      'Tanggal Lahir': a.tanggalLahir, Alamat: a.alamat, Telepon: a.telepon, Email: a.email,
      Departemen: a.departemen, Jabatan: a.jabatan, 'Mulai Kerja': a.tanggalMasuk,
      'Gabung Serikat': a.tanggalGabung, Status: a.status
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Anggota');
    XLSX.writeFile(wb, `anggota_${new Date().toISOString().slice(0,10)}.xlsx`);
    Toast.success('Data anggota diekspor ke Excel.');
  },

  importTrigger() {
    document.getElementById('importAnggotaFile').click();
  },

  importFile(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        let rows = [];
        if (file.name.endsWith('.csv')) {
          rows = CSV.parse(e.target.result);
        } else {
          const wb = XLSX.read(e.target.result, { type: 'array' });
          const ws = wb.Sheets[wb.SheetNames[0]];
          rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
        }
        if (!rows.length) { Toast.error('File kosong'); return; }
        const data = Storage.load();
        let added = 0, skipped = 0;
        rows.forEach(r => {
          // Normalize keys
          const norm = {};
          Object.keys(r).forEach(k => norm[k.toLowerCase().trim()] = r[k]);
          const nia = norm.nia || norm.NIA || '';
          const nama = norm.nama || norm.Nama || '';
          const nik = String(norm.nik || norm.NIK || '').replace(/\D/g, '');
          if (!nama || !nik) { skipped++; return; }
          if (data.anggota.some(x => x.nik === nik)) { skipped++; return; }
          const newId = Storage.nextId('anggota');
          const finalNia = nia || `SP-${new Date().getFullYear()}${String(newId).padStart(3,'0')}`;
          // Refresh data karena nextId menyimpan
          const fresh = Storage.load();
          fresh.anggota.push({
            id: newId, nia: finalNia, nama, nik,
            jenisKelamin: norm['jenis kelamin'] || norm.jeniskelamin || '',
            tanggalLahir: norm['tanggal lahir'] || norm.tanggallahir || '',
            alamat: norm.alamat || '',
            telepon: String(norm.telepon || ''),
            email: norm.email || '',
            departemen: norm.departemen || '',
            jabatan: norm.jabatan || '',
            tanggalMasuk: norm['mulai kerja'] || norm.tanggalmasuk || '',
            tanggalGabung: norm['gabung serikat'] || norm.tanggalgabung || new Date().toISOString().slice(0, 10),
            status: norm.status || 'Aktif'
          });
          Storage.save(fresh);
          added++;
        });
        Toast.success(`Import selesai: ${added} ditambahkan, ${skipped} dilewati (duplikasi/data tidak lengkap).`);
        Pages.anggota();
      } catch (err) {
        console.error(err);
        Toast.error('Gagal membaca file: ' + err.message);
      }
    };
    if (file.name.endsWith('.csv')) reader.readAsText(file);
    else reader.readAsArrayBuffer(file);
    input.value = '';
  }
};

// -----------------------------------------------------
// PENGUMUMAN
// -----------------------------------------------------
Pages.pengumuman = function () {
  const data = Storage.load();
  const sorted = [...data.pengumuman].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
  render(`
    <div class="panel">
      <div class="panel-header">
        <h2>Pengumuman (${sorted.length})</h2>
        <button class="btn btn-primary btn-sm" onclick="Pengumuman.openForm()">+ Buat Pengumuman</button>
      </div>
      <div class="panel-body">
        ${sorted.length === 0 ? '<div class="text-muted text-center" style="padding:2rem;">Belum ada pengumuman.</div>' :
          sorted.map(p => `
            <div class="list-card">
              <h4>${p.penting ? '⭐ ' : ''}${escapeHtml(p.judul)}</h4>
              <div class="meta">${fmtDate(p.tanggal)} &middot; ${escapeHtml(p.kategori)}${p.penting ? ' &middot; <strong style="color:var(--accent);">PENTING</strong>' : ''}</div>
              <div class="body">${escapeHtml(p.isi)}</div>
              <div class="actions">
                <button class="btn btn-sm btn-primary" onclick="Pengumuman.openForm(${p.id})">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="Pengumuman.del(${p.id})">Hapus</button>
              </div>
            </div>
          `).join('')}
      </div>
    </div>
  `);
};

const Pengumuman = {
  openForm(id) {
    const data = Storage.load();
    const p = id ? data.pengumuman.find(x => x.id === id) : {
      judul: '', isi: '', tanggal: new Date().toISOString().slice(0, 10), kategori: 'Informasi', penting: false
    };
    document.getElementById('modalTitle').textContent = id ? 'Edit Pengumuman' : 'Buat Pengumuman Baru';
    document.getElementById('modalBody').innerHTML = `
      <form id="formPengumuman">
        <div class="form-group">
          <label>Judul *</label>
          <input name="judul" required value="${escapeHtml(p.judul)}" />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Tanggal *</label>
            <input type="date" name="tanggal" required value="${escapeHtml(p.tanggal)}" />
          </div>
          <div class="form-group">
            <label>Kategori *</label>
            <select name="kategori">
              ${['Informasi', 'Rapat', 'Pelatihan', 'Kegiatan', 'Pengumuman Penting'].map(c =>
                `<option ${p.kategori === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>Isi *</label>
          <textarea name="isi" rows="5" required>${escapeHtml(p.isi)}</textarea>
        </div>
        <div class="form-group">
          <label><input type="checkbox" name="penting" ${p.penting ? 'checked' : ''} /> Tandai sebagai pengumuman penting</label>
        </div>
      </form>
    `;
    document.getElementById('modalFooter').innerHTML = `
      <button class="btn btn-secondary" onclick="Modal.close('genericModal')">Batal</button>
      <button class="btn btn-primary" onclick="Pengumuman.save(${id || 0})">Simpan</button>
    `;
    Modal.open('genericModal');
  },

  save(id) {
    const f = document.getElementById('formPengumuman');
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const fd = new FormData(f);
    const obj = Object.fromEntries(fd.entries());
    obj.penting = f.penting.checked;
    const data = Storage.load();
    if (id) {
      const idx = data.pengumuman.findIndex(x => x.id === id);
      if (idx >= 0) data.pengumuman[idx] = Object.assign({}, data.pengumuman[idx], obj);
      Toast.success('Pengumuman diperbarui.');
    } else {
      const newId = Storage.nextId('pengumuman');
      data.pengumuman.push(Object.assign({ id: newId }, obj));
      Toast.success('Pengumuman dibuat.');
    }
    Storage.save(data);
    Modal.close('genericModal');
    Pages.pengumuman();
  },

  del(id) {
    if (!spConfirm('Hapus pengumuman ini?')) return;
    const data = Storage.load();
    data.pengumuman = data.pengumuman.filter(x => x.id !== id);
    Storage.save(data);
    Toast.success('Pengumuman dihapus.');
    Pages.pengumuman();
  }
};

// -----------------------------------------------------
// PENGAJUAN RESIGN
// -----------------------------------------------------
Pages.resign = function () {
  const data = Storage.load();
  const sorted = [...data.resign].sort((a, b) => new Date(b.tanggalPengajuan) - new Date(a.tanggalPengajuan));
  render(`
    <div class="panel">
      <div class="panel-header">
        <h2>Pengajuan Resign (${sorted.length})</h2>
        <button class="btn btn-primary btn-sm" onclick="Resign.openForm()">+ Tambah Manual</button>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>NIA</th><th>Nama</th><th>Departemen</th><th>Tgl Keluar</th><th>Tgl Pengajuan</th><th>Status</th><th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${sorted.length === 0 ? '<tr><td colspan="7" class="empty">Tidak ada pengajuan.</td></tr>' :
              sorted.map(r => `
                <tr>
                  <td><strong>${escapeHtml(r.nia)}</strong></td>
                  <td>${escapeHtml(r.nama)}</td>
                  <td>${escapeHtml(r.departemen)}</td>
                  <td>${fmtDate(r.tanggalKeluar)}</td>
                  <td>${fmtDate(r.tanggalPengajuan)}</td>
                  <td><span class="badge-status ${r.status.toLowerCase()}">${escapeHtml(r.status)}</span></td>
                  <td class="actions">
                    <button class="btn btn-sm btn-info" onclick="Resign.view(${r.id})">👁</button>
                    ${r.status === 'Pending' ? `
                      <button class="btn btn-sm btn-success" onclick="Resign.setStatus(${r.id}, 'Disetujui')">✓</button>
                      <button class="btn btn-sm btn-danger" onclick="Resign.setStatus(${r.id}, 'Ditolak')">✗</button>
                    ` : ''}
                    <button class="btn btn-sm btn-danger" onclick="Resign.del(${r.id})">🗑</button>
                  </td>
                </tr>
              `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `);
};

const Resign = {
  openForm(id) {
    const data = Storage.load();
    const r = id ? data.resign.find(x => x.id === id) : {
      nama: '', nia: '', departemen: '', tanggalKeluar: '', alasan: '',
      tanggalPengajuan: new Date().toISOString().slice(0, 10), status: 'Pending'
    };
    document.getElementById('modalTitle').textContent = id ? 'Edit Pengajuan Resign' : 'Tambah Pengajuan Resign';
    document.getElementById('modalBody').innerHTML = `
      <form id="formResign2">
        <div class="form-row">
          <div class="form-group"><label>Nama *</label><input name="nama" required value="${escapeHtml(r.nama)}" /></div>
          <div class="form-group"><label>NIA *</label><input name="nia" required value="${escapeHtml(r.nia)}" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Departemen *</label><input name="departemen" required value="${escapeHtml(r.departemen)}" /></div>
          <div class="form-group"><label>Tanggal Keluar *</label><input type="date" name="tanggalKeluar" required value="${escapeHtml(r.tanggalKeluar)}" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Tgl Pengajuan</label><input type="date" name="tanggalPengajuan" value="${escapeHtml(r.tanggalPengajuan)}" /></div>
          <div class="form-group"><label>Status</label>
            <select name="status">
              ${['Pending','Disetujui','Ditolak'].map(s => `<option ${r.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group"><label>Alasan *</label><textarea name="alasan" required>${escapeHtml(r.alasan)}</textarea></div>
      </form>
    `;
    document.getElementById('modalFooter').innerHTML = `
      <button class="btn btn-secondary" onclick="Modal.close('genericModal')">Batal</button>
      <button class="btn btn-primary" onclick="Resign.save(${id || 0})">Simpan</button>
    `;
    Modal.open('genericModal');
  },

  save(id) {
    const f = document.getElementById('formResign2');
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const obj = Object.fromEntries(new FormData(f).entries());
    const data = Storage.load();
    if (id) {
      const idx = data.resign.findIndex(x => x.id === id);
      if (idx >= 0) data.resign[idx] = Object.assign({}, data.resign[idx], obj);
      Toast.success('Pengajuan diperbarui.');
    } else {
      const newId = Storage.nextId('resign');
      data.resign.push(Object.assign({ id: newId }, obj));
      Toast.success('Pengajuan ditambahkan.');
    }
    Storage.save(data);
    Modal.close('genericModal');
    Pages.resign();
    App.updateBadges();
  },

  setStatus(id, status) {
    if (!spConfirm(`Tetapkan status menjadi "${status}"?`)) return;
    const data = Storage.load();
    const r = data.resign.find(x => x.id === id);
    if (r) {
      r.status = status;
      Storage.save(data);
      Toast.success(`Status diubah ke ${status}.`);
      Pages.resign();
      App.updateBadges();
    }
  },

  view(id) {
    const data = Storage.load();
    const r = data.resign.find(x => x.id === id);
    if (!r) return;
    document.getElementById('modalTitle').textContent = `Pengajuan Resign: ${r.nama}`;
    document.getElementById('modalBody').innerHTML = `
      <p><strong>NIA:</strong> ${escapeHtml(r.nia)}</p>
      <p><strong>Nama:</strong> ${escapeHtml(r.nama)}</p>
      <p><strong>Departemen:</strong> ${escapeHtml(r.departemen)}</p>
      <p><strong>Tanggal Keluar:</strong> ${fmtDate(r.tanggalKeluar)}</p>
      <p><strong>Tanggal Pengajuan:</strong> ${fmtDate(r.tanggalPengajuan)}</p>
      <p><strong>Status:</strong> <span class="badge-status ${r.status.toLowerCase()}">${escapeHtml(r.status)}</span></p>
      <p style="margin-top:.75rem;"><strong>Alasan:</strong></p>
      <p style="white-space:pre-wrap;">${escapeHtml(r.alasan)}</p>
    `;
    document.getElementById('modalFooter').innerHTML = `
      <button class="btn btn-secondary" onclick="Modal.close('genericModal')">Tutup</button>
      ${r.status === 'Pending' ? `
        <button class="btn btn-danger" onclick="Modal.close('genericModal'); Resign.setStatus(${r.id},'Ditolak')">Tolak</button>
        <button class="btn btn-success" onclick="Modal.close('genericModal'); Resign.setStatus(${r.id},'Disetujui')">Setujui</button>
      ` : ''}
    `;
    Modal.open('genericModal');
  },

  del(id) {
    if (!spConfirm('Hapus pengajuan ini?')) return;
    const data = Storage.load();
    data.resign = data.resign.filter(x => x.id !== id);
    Storage.save(data);
    Toast.success('Pengajuan dihapus.');
    Pages.resign();
    App.updateBadges();
  }
};

// -----------------------------------------------------
// PENGADUAN
// -----------------------------------------------------
Pages.pengaduan = function () {
  const data = Storage.load();
  const sorted = [...data.pengaduan].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
  render(`
    <div class="panel">
      <div class="panel-header">
        <h2>Pengaduan (${sorted.length})</h2>
        <button class="btn btn-primary btn-sm" onclick="Pengaduan.openForm()">+ Tambah Manual</button>
      </div>
      <div class="panel-body">
        ${sorted.length === 0 ? '<div class="text-muted text-center" style="padding:2rem;">Belum ada pengaduan.</div>' :
          sorted.map(p => `
            <div class="list-card">
              <h4>${escapeHtml(p.subjek)} <span class="badge-status ${p.status.toLowerCase()}" style="margin-left:.5rem;">${escapeHtml(p.status)}</span></h4>
              <div class="meta">
                ${fmtDate(p.tanggal)} &middot; ${escapeHtml(p.kategori)} &middot;
                Pelapor: ${escapeHtml(p.nama)}${p.nia ? ` (${escapeHtml(p.nia)})` : ''}
              </div>
              <div class="body">${escapeHtml(p.isi)}</div>
              <div class="actions">
                ${p.status !== 'Diproses' ? `<button class="btn btn-sm btn-info" onclick="Pengaduan.setStatus(${p.id}, 'Diproses')">Proses</button>` : ''}
                ${p.status !== 'Selesai' ? `<button class="btn btn-sm btn-success" onclick="Pengaduan.setStatus(${p.id}, 'Selesai')">Tandai Selesai</button>` : ''}
                <button class="btn btn-sm btn-primary" onclick="Pengaduan.openForm(${p.id})">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="Pengaduan.del(${p.id})">Hapus</button>
              </div>
            </div>
          `).join('')}
      </div>
    </div>
  `);
};

const Pengaduan = {
  openForm(id) {
    const data = Storage.load();
    const p = id ? data.pengaduan.find(x => x.id === id) : {
      nama: '', nia: '', kategori: 'Lainnya', subjek: '', isi: '',
      tanggal: new Date().toISOString().slice(0, 10), status: 'Baru'
    };
    document.getElementById('modalTitle').textContent = id ? 'Edit Pengaduan' : 'Tambah Pengaduan';
    document.getElementById('modalBody').innerHTML = `
      <form id="formPengaduan2">
        <div class="form-row">
          <div class="form-group"><label>Nama Pelapor</label><input name="nama" value="${escapeHtml(p.nama)}" /></div>
          <div class="form-group"><label>NIA</label><input name="nia" value="${escapeHtml(p.nia)}" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Kategori *</label>
            <select name="kategori" required>
              ${['Hak Pekerja','Lingkungan Kerja','Hubungan Industrial','Gaji & Tunjangan','Lainnya'].map(c =>
                `<option ${p.kategori === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="form-group"><label>Status</label>
            <select name="status">
              ${['Baru','Diproses','Selesai'].map(s => `<option ${p.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group"><label>Subjek *</label><input name="subjek" required value="${escapeHtml(p.subjek)}" /></div>
        <div class="form-group"><label>Tanggal *</label><input type="date" name="tanggal" required value="${escapeHtml(p.tanggal)}" /></div>
        <div class="form-group"><label>Isi Pengaduan *</label><textarea name="isi" rows="4" required>${escapeHtml(p.isi)}</textarea></div>
      </form>
    `;
    document.getElementById('modalFooter').innerHTML = `
      <button class="btn btn-secondary" onclick="Modal.close('genericModal')">Batal</button>
      <button class="btn btn-primary" onclick="Pengaduan.save(${id || 0})">Simpan</button>
    `;
    Modal.open('genericModal');
  },

  save(id) {
    const f = document.getElementById('formPengaduan2');
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const obj = Object.fromEntries(new FormData(f).entries());
    if (!obj.nama) obj.nama = 'Anonim';
    const data = Storage.load();
    if (id) {
      const idx = data.pengaduan.findIndex(x => x.id === id);
      if (idx >= 0) data.pengaduan[idx] = Object.assign({}, data.pengaduan[idx], obj);
      Toast.success('Pengaduan diperbarui.');
    } else {
      const newId = Storage.nextId('pengaduan');
      data.pengaduan.push(Object.assign({ id: newId }, obj));
      Toast.success('Pengaduan ditambahkan.');
    }
    Storage.save(data);
    Modal.close('genericModal');
    Pages.pengaduan();
    App.updateBadges();
  },

  setStatus(id, status) {
    const data = Storage.load();
    const p = data.pengaduan.find(x => x.id === id);
    if (p) {
      p.status = status;
      Storage.save(data);
      Toast.success(`Status diubah ke ${status}.`);
      Pages.pengaduan();
      App.updateBadges();
    }
  },

  del(id) {
    if (!spConfirm('Hapus pengaduan ini?')) return;
    const data = Storage.load();
    data.pengaduan = data.pengaduan.filter(x => x.id !== id);
    Storage.save(data);
    Toast.success('Pengaduan dihapus.');
    Pages.pengaduan();
    App.updateBadges();
  }
};

// -----------------------------------------------------
// DATA KONTRAK PEKERJA
// -----------------------------------------------------
Pages.kontrak = function () {
  const data = Storage.load();
  const search = App.state.kontrakSearch.toLowerCase();
  const filtered = data.kontrak.filter(k => {
    if (!search) return true;
    return [k.nip, k.nama, k.departemen, k.jabatan, k.jenisKontrak, k.status]
      .some(v => String(v || '').toLowerCase().includes(search));
  });

  render(`
    <div class="panel">
      <div class="panel-header">
        <h2>Data Kontrak Pekerja (${filtered.length}/${data.kontrak.length})</h2>
        <div class="toolbar">
          <div class="search-box">
            <input type="search" id="searchKontrak" placeholder="Cari NIP, nama, departemen..." value="${escapeHtml(App.state.kontrakSearch)}" />
          </div>
          <button class="btn btn-success btn-sm" onclick="Kontrak.exportExcel()">📥 Export Excel</button>
          <button class="btn btn-info btn-sm" onclick="Kontrak.exportCSV()">📥 Export CSV</button>
          <button class="btn btn-warning btn-sm" onclick="Kontrak.importTrigger()">📤 Import</button>
          <input type="file" id="importKontrakFile" accept=".csv,.xlsx,.xls" style="display:none;" onchange="Kontrak.importFile(this)" />
          <button class="btn btn-primary btn-sm" onclick="Kontrak.openForm()">+ Tambah Kontrak</button>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>NIP</th><th>Nama</th><th>Departemen</th><th>Jabatan</th><th>Jenis</th>
              <th>Mulai</th><th>Berakhir</th><th>Gaji</th><th>Status</th><th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length === 0 ? '<tr><td colspan="10" class="empty">Tidak ada data kontrak.</td></tr>' :
              filtered.map(k => `
                <tr>
                  <td><strong>${escapeHtml(k.nip)}</strong></td>
                  <td>${escapeHtml(k.nama)}</td>
                  <td>${escapeHtml(k.departemen)}</td>
                  <td>${escapeHtml(k.jabatan)}</td>
                  <td>${escapeHtml(k.jenisKontrak)}</td>
                  <td>${fmtDate(k.tanggalMulai)}</td>
                  <td>${fmtDate(k.tanggalBerakhir)}</td>
                  <td>${fmtRupiah(k.gajiPokok)}</td>
                  <td><span class="badge-status ${k.status === 'Aktif' ? 'aktif' : 'nonaktif'}">${escapeHtml(k.status)}</span></td>
                  <td class="actions">
                    <button class="btn btn-sm btn-info" onclick="Kontrak.view(${k.id})">👁</button>
                    <button class="btn btn-sm btn-primary" onclick="Kontrak.openForm(${k.id})">✏️</button>
                    <button class="btn btn-sm btn-danger" onclick="Kontrak.del(${k.id})">🗑</button>
                  </td>
                </tr>
              `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `);

  document.getElementById('searchKontrak').addEventListener('input', e => {
    App.state.kontrakSearch = e.target.value;
    Pages.kontrak();
  });
};

const Kontrak = {
  openForm(id) {
    const data = Storage.load();
    const k = id ? data.kontrak.find(x => x.id === id) : {
      nip: '', nama: '', departemen: '', jabatan: '', jenisKontrak: 'PKWT',
      tanggalMulai: '', tanggalBerakhir: '', gajiPokok: 0, status: 'Aktif', catatan: ''
    };
    document.getElementById('modalTitle').textContent = id ? 'Edit Kontrak Pekerja' : 'Tambah Kontrak Pekerja';
    document.getElementById('modalBody').innerHTML = `
      <form id="formKontrak">
        <div class="form-row">
          <div class="form-group"><label>NIP *</label><input name="nip" required value="${escapeHtml(k.nip)}" /></div>
          <div class="form-group"><label>Nama *</label><input name="nama" required value="${escapeHtml(k.nama)}" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Departemen *</label><input name="departemen" required value="${escapeHtml(k.departemen)}" /></div>
          <div class="form-group"><label>Jabatan *</label><input name="jabatan" required value="${escapeHtml(k.jabatan)}" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Jenis Kontrak *</label>
            <select name="jenisKontrak" required>
              ${['PKWT','PKWTT','Harian Lepas','Magang','Outsourcing'].map(j =>
                `<option ${k.jenisKontrak === j ? 'selected' : ''}>${j}</option>`).join('')}
            </select>
          </div>
          <div class="form-group"><label>Status</label>
            <select name="status">
              ${['Aktif','Berakhir','Diberhentikan'].map(s => `<option ${k.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Tanggal Mulai *</label><input type="date" name="tanggalMulai" required value="${escapeHtml(k.tanggalMulai)}" /></div>
          <div class="form-group"><label>Tanggal Berakhir</label><input type="date" name="tanggalBerakhir" value="${escapeHtml(k.tanggalBerakhir)}" /><div class="help-text">Kosongkan untuk PKWTT</div></div>
        </div>
        <div class="form-group"><label>Gaji Pokok (Rp) *</label><input type="number" name="gajiPokok" min="0" required value="${k.gajiPokok}" /></div>
        <div class="form-group"><label>Catatan</label><textarea name="catatan">${escapeHtml(k.catatan)}</textarea></div>
      </form>
    `;
    document.getElementById('modalFooter').innerHTML = `
      <button class="btn btn-secondary" onclick="Modal.close('genericModal')">Batal</button>
      <button class="btn btn-primary" onclick="Kontrak.save(${id || 0})">Simpan</button>
    `;
    Modal.open('genericModal');
  },

  save(id) {
    const f = document.getElementById('formKontrak');
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const obj = Object.fromEntries(new FormData(f).entries());
    obj.gajiPokok = Number(obj.gajiPokok) || 0;
    const data = Storage.load();
    if (id) {
      const idx = data.kontrak.findIndex(x => x.id === id);
      if (idx >= 0) data.kontrak[idx] = Object.assign({}, data.kontrak[idx], obj);
      Toast.success('Kontrak diperbarui.');
    } else {
      if (data.kontrak.some(x => x.nip === obj.nip)) { Toast.error('NIP sudah dipakai'); return; }
      const newId = Storage.nextId('kontrak');
      data.kontrak.push(Object.assign({ id: newId }, obj));
      Toast.success('Kontrak ditambahkan.');
    }
    Storage.save(data);
    Modal.close('genericModal');
    Pages.kontrak();
  },

  view(id) {
    const data = Storage.load();
    const k = data.kontrak.find(x => x.id === id);
    if (!k) return;
    document.getElementById('modalTitle').textContent = `Detail Kontrak: ${k.nama}`;
    document.getElementById('modalBody').innerHTML = `
      <div class="form-row">
        <div><strong>NIP:</strong> ${escapeHtml(k.nip)}</div>
        <div><strong>Status:</strong> <span class="badge-status ${k.status === 'Aktif' ? 'aktif' : 'nonaktif'}">${escapeHtml(k.status)}</span></div>
        <div><strong>Departemen:</strong> ${escapeHtml(k.departemen)}</div>
        <div><strong>Jabatan:</strong> ${escapeHtml(k.jabatan)}</div>
        <div><strong>Jenis Kontrak:</strong> ${escapeHtml(k.jenisKontrak)}</div>
        <div><strong>Gaji Pokok:</strong> ${fmtRupiah(k.gajiPokok)}</div>
        <div><strong>Tgl Mulai:</strong> ${fmtDate(k.tanggalMulai)}</div>
        <div><strong>Tgl Berakhir:</strong> ${fmtDate(k.tanggalBerakhir)}</div>
        <div style="grid-column:1/-1;"><strong>Catatan:</strong><br>${escapeHtml(k.catatan || '-')}</div>
      </div>
    `;
    document.getElementById('modalFooter').innerHTML = `
      <button class="btn btn-secondary" onclick="Modal.close('genericModal')">Tutup</button>
      <button class="btn btn-primary" onclick="Modal.close('genericModal'); Kontrak.openForm(${k.id})">Edit</button>
    `;
    Modal.open('genericModal');
  },

  del(id) {
    if (!spConfirm('Hapus kontrak ini?')) return;
    const data = Storage.load();
    data.kontrak = data.kontrak.filter(x => x.id !== id);
    Storage.save(data);
    Toast.success('Kontrak dihapus.');
    Pages.kontrak();
  },

  exportCSV() {
    const data = Storage.load();
    const cols = ['nip','nama','departemen','jabatan','jenisKontrak','tanggalMulai','tanggalBerakhir','gajiPokok','status','catatan'];
    const csv = CSV.stringify(data.kontrak, cols);
    CSV.download(`kontrak_${new Date().toISOString().slice(0,10)}.csv`, csv);
    Toast.success('Data kontrak diekspor ke CSV.');
  },

  exportExcel() {
    const data = Storage.load();
    const ws = XLSX.utils.json_to_sheet(data.kontrak.map(k => ({
      NIP: k.nip, Nama: k.nama, Departemen: k.departemen, Jabatan: k.jabatan,
      'Jenis Kontrak': k.jenisKontrak, 'Tgl Mulai': k.tanggalMulai, 'Tgl Berakhir': k.tanggalBerakhir,
      'Gaji Pokok': k.gajiPokok, Status: k.status, Catatan: k.catatan
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Kontrak');
    XLSX.writeFile(wb, `kontrak_${new Date().toISOString().slice(0,10)}.xlsx`);
    Toast.success('Data kontrak diekspor ke Excel.');
  },

  importTrigger() {
    document.getElementById('importKontrakFile').click();
  },

  importFile(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        let rows = [];
        if (file.name.endsWith('.csv')) rows = CSV.parse(e.target.result);
        else {
          const wb = XLSX.read(e.target.result, { type: 'array' });
          rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' });
        }
        if (!rows.length) { Toast.error('File kosong'); return; }
        let added = 0, skipped = 0;
        rows.forEach(r => {
          const norm = {};
          Object.keys(r).forEach(k => norm[k.toLowerCase().trim()] = r[k]);
          const nip = String(norm.nip || '').trim();
          const nama = norm.nama || '';
          if (!nip || !nama) { skipped++; return; }
          const fresh = Storage.load();
          if (fresh.kontrak.some(x => x.nip === nip)) { skipped++; return; }
          const newId = Storage.nextId('kontrak');
          const fresh2 = Storage.load();
          fresh2.kontrak.push({
            id: newId, nip, nama,
            departemen: norm.departemen || '',
            jabatan: norm.jabatan || '',
            jenisKontrak: norm['jenis kontrak'] || norm.jeniskontrak || 'PKWT',
            tanggalMulai: norm['tgl mulai'] || norm.tanggalmulai || '',
            tanggalBerakhir: norm['tgl berakhir'] || norm.tanggalberakhir || '',
            gajiPokok: Number(String(norm['gaji pokok'] || norm.gajipokok || 0).replace(/[^\d.-]/g, '')) || 0,
            status: norm.status || 'Aktif',
            catatan: norm.catatan || ''
          });
          Storage.save(fresh2);
          added++;
        });
        Toast.success(`Import selesai: ${added} ditambahkan, ${skipped} dilewati.`);
        Pages.kontrak();
      } catch (err) {
        console.error(err);
        Toast.error('Gagal membaca file: ' + err.message);
      }
    };
    if (file.name.endsWith('.csv')) reader.readAsText(file);
    else reader.readAsArrayBuffer(file);
    input.value = '';
  }
};

// -----------------------------------------------------
// PENGURUS (WhatsApp)
// -----------------------------------------------------
Pages.pengurus = function () {
  const data = Storage.load();
  render(`
    <div class="panel">
      <div class="panel-header">
        <h2>WhatsApp Pengurus (${data.pengurus.length})</h2>
        <button class="btn btn-primary btn-sm" onclick="Pengurus.openForm()">+ Tambah Pengurus</button>
      </div>
      <div class="panel-body">
        <div class="card-grid">
          ${data.pengurus.length === 0 ? '<div class="text-muted">Belum ada pengurus.</div>' :
            data.pengurus.map(p => `
              <div class="feature-card">
                <div class="icon" style="background: linear-gradient(135deg, #128c7e, #25d366);">💬</div>
                <h3>${escapeHtml(p.nama)}</h3>
                <p class="text-muted">${escapeHtml(p.jabatan)}</p>
                <p class="text-muted" style="font-size:.85rem;">${escapeHtml(p.email || '')}</p>
                <a class="btn btn-success btn-sm mt-2" target="_blank" href="https://wa.me/${encodeURIComponent(p.whatsapp)}">
                  WhatsApp ${escapeHtml(p.whatsapp)}
                </a>
                <div class="mt-2" style="display:flex; gap:.4rem;">
                  <button class="btn btn-sm btn-primary" onclick="Pengurus.openForm(${p.id})">Edit</button>
                  <button class="btn btn-sm btn-danger" onclick="Pengurus.del(${p.id})">Hapus</button>
                </div>
              </div>
            `).join('')}
        </div>
      </div>
    </div>
  `);
};

const Pengurus = {
  openForm(id) {
    const data = Storage.load();
    const p = id ? data.pengurus.find(x => x.id === id) : { nama: '', jabatan: '', whatsapp: '', email: '' };
    document.getElementById('modalTitle').textContent = id ? 'Edit Pengurus' : 'Tambah Pengurus';
    document.getElementById('modalBody').innerHTML = `
      <form id="formPengurus">
        <div class="form-group"><label>Nama *</label><input name="nama" required value="${escapeHtml(p.nama)}" /></div>
        <div class="form-group"><label>Jabatan *</label><input name="jabatan" required value="${escapeHtml(p.jabatan)}" /></div>
        <div class="form-group">
          <label>Nomor WhatsApp *</label>
          <input name="whatsapp" required value="${escapeHtml(p.whatsapp)}" placeholder="628xxxxxxxxxx" />
          <div class="help-text">Format internasional tanpa "+", contoh: 628123456789</div>
        </div>
        <div class="form-group"><label>Email</label><input type="email" name="email" value="${escapeHtml(p.email)}" /></div>
      </form>
    `;
    document.getElementById('modalFooter').innerHTML = `
      <button class="btn btn-secondary" onclick="Modal.close('genericModal')">Batal</button>
      <button class="btn btn-primary" onclick="Pengurus.save(${id || 0})">Simpan</button>
    `;
    Modal.open('genericModal');
  },

  save(id) {
    const f = document.getElementById('formPengurus');
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const obj = Object.fromEntries(new FormData(f).entries());
    const data = Storage.load();
    if (id) {
      const idx = data.pengurus.findIndex(x => x.id === id);
      if (idx >= 0) data.pengurus[idx] = Object.assign({}, data.pengurus[idx], obj);
      Toast.success('Pengurus diperbarui.');
    } else {
      const newId = Storage.nextId('pengurus');
      data.pengurus.push(Object.assign({ id: newId }, obj));
      Toast.success('Pengurus ditambahkan.');
    }
    Storage.save(data);
    Modal.close('genericModal');
    Pages.pengurus();
  },

  del(id) {
    if (!spConfirm('Hapus pengurus ini?')) return;
    const data = Storage.load();
    data.pengurus = data.pengurus.filter(x => x.id !== id);
    Storage.save(data);
    Toast.success('Pengurus dihapus.');
    Pages.pengurus();
  }
};

// -----------------------------------------------------
// MEDIA SOSIAL
// -----------------------------------------------------
Pages.medsos = function () {
  const data = Storage.load();
  const ms = data.mediaSosial;
  render(`
    <div class="panel">
      <div class="panel-header"><h2>Pengaturan Media Sosial</h2></div>
      <div class="panel-body">
        <div class="alert">Atur tautan media sosial resmi PUK. Tautan akan ditampilkan di halaman publik.</div>
        <form id="formMedsos">
          <div class="form-row">
            <div class="form-group">
              <label>Instagram</label>
              <input type="url" name="instagram" value="${escapeHtml(ms.instagram)}" placeholder="https://instagram.com/..." />
            </div>
            <div class="form-group">
              <label>TikTok</label>
              <input type="url" name="tiktok" value="${escapeHtml(ms.tiktok)}" placeholder="https://tiktok.com/@..." />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Website</label>
              <input type="url" name="web" value="${escapeHtml(ms.web)}" placeholder="https://..." />
            </div>
            <div class="form-group">
              <label>Blogger</label>
              <input type="url" name="blogger" value="${escapeHtml(ms.blogger)}" placeholder="https://...blogspot.com" />
            </div>
          </div>
          <button type="button" class="btn btn-primary" onclick="Medsos.save()">Simpan Pengaturan</button>
        </form>

        <h3 style="margin: 1.5rem 0 .75rem; color:var(--primary-dark);">Preview</h3>
        <div class="social-grid" id="medsosPreview"></div>
      </div>
    </div>
  `);
  Medsos.renderPreview();
};

const Medsos = {
  save() {
    const f = document.getElementById('formMedsos');
    const obj = Object.fromEntries(new FormData(f).entries());
    const data = Storage.load();
    data.mediaSosial = Object.assign({}, data.mediaSosial, obj);
    Storage.save(data);
    Toast.success('Pengaturan media sosial disimpan.');
    Medsos.renderPreview();
  },
  renderPreview() {
    const data = Storage.load();
    const ms = data.mediaSosial;
    const items = [
      { key: 'instagram', label: 'Instagram', cls: 'ig', icon: 'IG', url: ms.instagram },
      { key: 'tiktok', label: 'TikTok', cls: 'tt', icon: 'TT', url: ms.tiktok },
      { key: 'web', label: 'Website', cls: 'web', icon: '🌐', url: ms.web },
      { key: 'blogger', label: 'Blogger', cls: 'blog', icon: '📝', url: ms.blogger }
    ];
    const cont = document.getElementById('medsosPreview');
    if (!cont) return;
    cont.innerHTML = items.filter(i => i.url).map(i => `
      <a class="social-card" href="${escapeHtml(i.url)}" target="_blank" rel="noopener">
        <div class="icon ${i.cls}">${i.icon}</div>
        <div>
          <div class="label">${i.label}</div>
          <div class="url">${escapeHtml(i.url)}</div>
        </div>
      </a>
    `).join('') || '<div class="text-muted">Belum ada media sosial yang diisi.</div>';
  }
};

// -----------------------------------------------------
// PROFIL PUK
// -----------------------------------------------------
Pages.profil = function () {
  const data = Storage.load();
  const p = data.profilPUK;
  render(`
    <div class="panel">
      <div class="panel-header"><h2>Profil PUK</h2></div>
      <div class="panel-body">
        <form id="formProfil">
          <div class="form-row">
            <div class="form-group"><label>Nama PUK *</label><input name="namaPUK" required value="${escapeHtml(p.namaPUK)}" /></div>
            <div class="form-group"><label>Nama Perusahaan *</label><input name="namaPerusahaan" required value="${escapeHtml(p.namaPerusahaan)}" /></div>
          </div>
          <div class="form-group"><label>Alamat *</label><textarea name="alamat" required>${escapeHtml(p.alamat)}</textarea></div>
          <div class="form-row">
            <div class="form-group"><label>Telepon</label><input name="telepon" value="${escapeHtml(p.telepon)}" /></div>
            <div class="form-group"><label>Email</label><input type="email" name="email" value="${escapeHtml(p.email)}" /></div>
          </div>
          <div class="form-group"><label>Tanggal Berdiri</label><input type="date" name="tanggalBerdiri" value="${escapeHtml(p.tanggalBerdiri)}" /></div>
          <div class="form-group"><label>Deskripsi Singkat</label><textarea name="deskripsi">${escapeHtml(p.deskripsi)}</textarea></div>
          <div class="form-group"><label>Visi</label><textarea name="visi" rows="3">${escapeHtml(p.visi)}</textarea></div>
          <div class="form-group"><label>Misi</label><textarea name="misi" rows="5">${escapeHtml(p.misi)}</textarea></div>
          <button type="button" class="btn btn-primary" onclick="Profil.save()">Simpan Profil</button>
        </form>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header"><h2>Akun Admin</h2></div>
      <div class="panel-body">
        <form id="formAdmin">
          <div class="form-row">
            <div class="form-group"><label>Nama Admin</label><input name="nama" value="${escapeHtml(data.admin.nama)}" /></div>
            <div class="form-group"><label>Email Admin</label><input type="email" name="email" value="${escapeHtml(data.admin.email)}" /></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Username</label><input name="username" value="${escapeHtml(data.admin.username)}" /></div>
            <div class="form-group"><label>Password Baru</label><input type="password" name="password" placeholder="(kosongkan jika tidak ganti)" /></div>
          </div>
          <button type="button" class="btn btn-primary" onclick="Profil.saveAdmin()">Simpan Akun</button>
        </form>

        <hr style="margin: 1.5rem 0; border:none; border-top:1px solid var(--border);" />
        <h3 style="color: var(--danger); margin-bottom:.5rem;">Reset Aplikasi</h3>
        <p class="text-muted mb-2">Hapus semua data lokal dan kembali ke kondisi awal. Aksi ini tidak dapat dibatalkan.</p>
        <button class="btn btn-danger" onclick="Profil.reset()">🗑 Reset Semua Data</button>
      </div>
    </div>
  `);
};

const Profil = {
  save() {
    const f = document.getElementById('formProfil');
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const obj = Object.fromEntries(new FormData(f).entries());
    const data = Storage.load();
    data.profilPUK = Object.assign({}, data.profilPUK, obj);
    Storage.save(data);
    document.getElementById('brandName').textContent = data.profilPUK.namaPUK;
    Toast.success('Profil PUK disimpan.');
  },
  saveAdmin() {
    const f = document.getElementById('formAdmin');
    const obj = Object.fromEntries(new FormData(f).entries());
    const data = Storage.load();
    if (obj.nama) data.admin.nama = obj.nama;
    if (obj.email) data.admin.email = obj.email;
    if (obj.username) data.admin.username = obj.username;
    if (obj.password) data.admin.password = obj.password;
    Storage.save(data);
    sessionStorage.setItem('sp_admin_name', data.admin.nama);
    document.getElementById('adminName').textContent = data.admin.nama;
    document.getElementById('topAdminName').textContent = data.admin.nama;
    document.getElementById('userAvatar').textContent = data.admin.nama.charAt(0).toUpperCase();
    Toast.success('Akun admin diperbarui.');
  },
  reset() {
    if (!spConfirm('PERINGATAN: Semua data akan dihapus permanen. Lanjutkan?')) return;
    if (!spConfirm('Konfirmasi sekali lagi: hapus SEMUA data?')) return;
    Storage.reset();
    Toast.success('Data direset. Mengalihkan...');
    setTimeout(() => location.reload(), 800);
  }
};

// -----------------------------------------------------
// AI GEMINI
// -----------------------------------------------------
Pages.ai = function () {
  const data = Storage.load();
  const hasKey = !!data.geminiApiKey;
  render(`
    <div class="panel">
      <div class="panel-header">
        <h2>🤖 Asisten AI Gemini</h2>
        <button class="btn btn-secondary btn-sm" onclick="AI.openSettings()">⚙ API Key</button>
      </div>
      <div class="panel-body">
        ${!hasKey ? `
          <div class="alert alert-warning">
            <strong>API Key belum diatur.</strong> Klik tombol "API Key" di kanan atas untuk mengatur Google Gemini API Key Anda.
            <br>Dapatkan API key gratis di <a href="https://aistudio.google.com/app/apikey" target="_blank">Google AI Studio</a>.
          </div>` : ''}

        <div class="alert">
          <strong>Tips:</strong> Gunakan asisten ini untuk membuat draf surat, menjawab pertanyaan tentang ketenagakerjaan, atau merangkum dokumen.
        </div>

        <div class="chat-wrap">
          <div class="chat-messages" id="chatMessages">
            <div class="chat-bubble ai">
              <div class="label">Gemini</div>
              Halo! Saya asisten AI untuk pengurus serikat pekerja. Saya bisa membantu Anda:
              - Menyusun draf surat resmi (himbauan, undangan rapat, dll)
              - Menjelaskan UU Ketenagakerjaan
              - Menjawab pertanyaan tentang PKB & hubungan industrial
              - Merangkum laporan atau dokumen

              Silakan ajukan pertanyaan!
            </div>
          </div>

          <div class="chat-input-row">
            <textarea id="chatInput" placeholder="Ketik pesan untuk Gemini... (Shift+Enter = baris baru, Enter = kirim)"></textarea>
            <button class="btn btn-primary" id="btnSendChat" onclick="AI.send()">Kirim</button>
          </div>

          <div class="mt-2" style="display:flex; gap:.5rem; flex-wrap:wrap;">
            <button class="btn btn-sm btn-secondary" onclick="AI.preset('Buat draf surat undangan rapat anggota tahunan PUK SP-LEM SPSI')">📝 Surat Undangan Rapat</button>
            <button class="btn btn-sm btn-secondary" onclick="AI.preset('Apa hak pekerja terkait jam lembur menurut UU Ketenagakerjaan Indonesia?')">⚖ Hak Lembur</button>
            <button class="btn btn-sm btn-secondary" onclick="AI.preset('Buat himbauan kepada anggota agar disiplin K3 di tempat kerja')">📢 Himbauan K3</button>
            <button class="btn btn-sm btn-secondary" onclick="AI.preset('Apa perbedaan PKWT dan PKWTT?')">📚 PKWT vs PKWTT</button>
          </div>
        </div>
      </div>
    </div>
  `);

  const input = document.getElementById('chatInput');
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      AI.send();
    }
  });
};

const AI = {
  history: [],

  openSettings() {
    const data = Storage.load();
    document.getElementById('modalTitle').textContent = 'Pengaturan API Key Gemini';
    document.getElementById('modalBody').innerHTML = `
      <p class="mb-2">Masukkan API Key Google Gemini Anda. Dapatkan gratis di <a href="https://aistudio.google.com/app/apikey" target="_blank">Google AI Studio</a>.</p>
      <div class="form-group">
        <label>API Key</label>
        <input type="password" id="geminiKeyInput" value="${escapeHtml(data.geminiApiKey || '')}" placeholder="AIza..." />
        <div class="help-text">Disimpan secara lokal di browser Anda.</div>
      </div>
      <div class="alert alert-warning">
        <strong>Catatan:</strong> Jangan bagikan API key Anda. Hapus jika menggunakan komputer publik.
      </div>
    `;
    document.getElementById('modalFooter').innerHTML = `
      <button class="btn btn-secondary" onclick="Modal.close('genericModal')">Batal</button>
      <button class="btn btn-danger" onclick="AI.clearKey()">Hapus Key</button>
      <button class="btn btn-primary" onclick="AI.saveKey()">Simpan</button>
    `;
    Modal.open('genericModal');
  },

  saveKey() {
    const key = document.getElementById('geminiKeyInput').value.trim();
    const data = Storage.load();
    data.geminiApiKey = key;
    Storage.save(data);
    Toast.success('API key disimpan.');
    Modal.close('genericModal');
    Pages.ai();
  },

  clearKey() {
    if (!spConfirm('Hapus API key?')) return;
    const data = Storage.load();
    data.geminiApiKey = '';
    Storage.save(data);
    Toast.success('API key dihapus.');
    Modal.close('genericModal');
    Pages.ai();
  },

  preset(text) {
    document.getElementById('chatInput').value = text;
    document.getElementById('chatInput').focus();
  },

  appendMessage(role, text) {
    const cont = document.getElementById('chatMessages');
    const el = document.createElement('div');
    el.className = `chat-bubble ${role}`;
    if (role === 'ai') {
      el.innerHTML = `<div class="label">Gemini</div>${escapeHtml(text)}`;
    } else {
      el.textContent = text;
    }
    cont.appendChild(el);
    cont.scrollTop = cont.scrollHeight;
    return el;
  },

  async send() {
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    if (!text) return;
    const data = Storage.load();
    if (!data.geminiApiKey) {
      Toast.error('API key belum diatur. Klik tombol "API Key" untuk mengatur.');
      AI.openSettings();
      return;
    }
    input.value = '';
    this.appendMessage('user', text);
    this.history.push({ role: 'user', parts: [{ text }] });

    const btn = document.getElementById('btnSendChat');
    btn.disabled = true;
    const typingEl = this.appendMessage('ai', '⌛ sedang berpikir...');

    try {
      const systemPrompt = 'Anda adalah asisten AI untuk pengurus serikat pekerja Indonesia. Jawab dalam Bahasa Indonesia yang sopan, profesional, dan informatif. Berikan jawaban yang membantu pengurus dalam mengelola organisasi dan membantu anggota.';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(data.geminiApiKey)}`;
      const body = {
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: this.history.slice(-10),
        generationConfig: { temperature: 0.7, maxOutputTokens: 1024 }
      };
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const json = await resp.json();
      typingEl.remove();
      if (!resp.ok) {
        const errMsg = json.error?.message || `HTTP ${resp.status}`;
        this.appendMessage('ai', '❌ Error: ' + errMsg);
        Toast.error('Gagal: ' + errMsg);
        return;
      }
      const aiText = json.candidates?.[0]?.content?.parts?.[0]?.text || '(tidak ada balasan)';
      this.appendMessage('ai', aiText);
      this.history.push({ role: 'model', parts: [{ text: aiText }] });
    } catch (err) {
      typingEl.remove();
      this.appendMessage('ai', '❌ Gagal terhubung ke API: ' + err.message);
      Toast.error('Gagal terhubung: ' + err.message);
    } finally {
      btn.disabled = false;
    }
  }
};

// =====================================================
// INIT
// =====================================================
document.addEventListener('DOMContentLoaded', () => App.init());
