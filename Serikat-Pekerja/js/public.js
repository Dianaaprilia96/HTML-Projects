/* ============================================
   Public page logic
   ============================================ */

(function () {
  const data = Storage.load();

  // Render brand & profil
  document.getElementById('brandName').textContent = data.profilPUK.namaPUK;
  document.getElementById('footerNama').textContent = data.profilPUK.namaPUK;
  document.getElementById('heroTitle').textContent = `Selamat Datang di ${data.profilPUK.namaPUK}`;
  document.getElementById('pukNama').textContent = data.profilPUK.namaPUK;
  document.getElementById('pukPerusahaan').textContent = data.profilPUK.namaPerusahaan;
  document.getElementById('pukDeskripsi').textContent = data.profilPUK.deskripsi;
  document.getElementById('pukAlamat').textContent = data.profilPUK.alamat;
  document.getElementById('pukTelepon').textContent = data.profilPUK.telepon;
  document.getElementById('pukEmail').textContent = data.profilPUK.email;
  document.getElementById('pukVisi').textContent = data.profilPUK.visi;
  document.getElementById('pukMisi').textContent = data.profilPUK.misi;

  // Render pengumuman publik (yang penting di atas)
  const listP = document.getElementById('listPengumumanPublik');
  const sortedPeng = [...data.pengumuman].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
  if (sortedPeng.length === 0) {
    listP.innerHTML = '<div class="text-muted">Belum ada pengumuman.</div>';
  } else {
    listP.innerHTML = sortedPeng.slice(0, 5).map(p => `
      <div class="list-card">
        <h4>${p.penting ? '⭐ ' : ''}${escapeHtml(p.judul)}</h4>
        <div class="meta">${fmtDate(p.tanggal)} &middot; ${escapeHtml(p.kategori)}</div>
        <div class="body">${escapeHtml(p.isi)}</div>
      </div>
    `).join('');
  }

  // Render pengurus
  const listPg = document.getElementById('listPengurusPublik');
  if (data.pengurus.length === 0) {
    listPg.innerHTML = '<div class="text-muted">Belum ada data pengurus.</div>';
  } else {
    listPg.innerHTML = data.pengurus.map(p => `
      <div class="feature-card">
        <div class="icon" style="background: linear-gradient(135deg, #128c7e, #25d366);">💬</div>
        <h3>${escapeHtml(p.nama)}</h3>
        <p class="text-muted">${escapeHtml(p.jabatan)}</p>
        <a class="btn btn-success btn-sm mt-2" target="_blank" href="https://wa.me/${encodeURIComponent(p.whatsapp)}">
          WhatsApp ${escapeHtml(p.whatsapp)}
        </a>
      </div>
    `).join('');
  }

  // Render media sosial
  const ms = data.mediaSosial;
  const listMs = document.getElementById('listMedsosPublik');
  const items = [
    { key: 'instagram', label: 'Instagram', cls: 'ig', icon: 'IG', url: ms.instagram },
    { key: 'tiktok', label: 'TikTok', cls: 'tt', icon: 'TT', url: ms.tiktok },
    { key: 'web', label: 'Website', cls: 'web', icon: '🌐', url: ms.web },
    { key: 'blogger', label: 'Blogger', cls: 'blog', icon: '📝', url: ms.blogger }
  ];
  listMs.innerHTML = items.filter(i => i.url).map(i => `
    <a class="social-card" href="${escapeHtml(i.url)}" target="_blank" rel="noopener">
      <div class="icon ${i.cls}">${i.icon}</div>
      <div>
        <div class="label">${i.label}</div>
        <div class="url">${escapeHtml(i.url)}</div>
      </div>
    </a>
  `).join('');

  // Form pendaftaran anggota
  document.getElementById('formDaftar').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    const fd = new FormData(f);
    const obj = Object.fromEntries(fd.entries());
    if (obj.nik && !/^\d{16}$/.test(obj.nik)) {
      Toast.error('NIK harus 16 digit angka');
      return;
    }
    const dat = Storage.load();
    // Cek duplikasi NIK
    if (dat.anggota.some(a => a.nik === obj.nik)) {
      Toast.error('NIK sudah terdaftar sebagai anggota.');
      return;
    }
    const id = Storage.nextId('anggota');
    const year = new Date().getFullYear();
    const nia = `SP-${year}${String(id).padStart(3, '0')}`;
    const newAnggota = {
      id, nia, nama: obj.nama, nik: obj.nik,
      jenisKelamin: obj.jenisKelamin, tanggalLahir: obj.tanggalLahir,
      alamat: obj.alamat, telepon: obj.telepon, email: obj.email || '',
      departemen: obj.departemen, jabatan: obj.jabatan,
      tanggalMasuk: obj.tanggalMasuk || '',
      tanggalGabung: new Date().toISOString().slice(0, 10),
      status: 'Aktif'
    };
    const fresh = Storage.load();
    fresh.anggota.push(newAnggota);
    Storage.save(fresh);
    Toast.success(`Pendaftaran berhasil! NIA Anda: ${nia}`);
    f.reset();
  });

  // Form pengaduan
  document.getElementById('formPengaduan').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    const fd = new FormData(f);
    const obj = Object.fromEntries(fd.entries());
    const id = Storage.nextId('pengaduan');
    const baru = {
      id,
      nama: obj.nama || 'Anonim',
      nia: obj.nia || '',
      kategori: obj.kategori,
      subjek: obj.subjek,
      isi: obj.isi,
      tanggal: new Date().toISOString().slice(0, 10),
      status: 'Baru'
    };
    const fresh = Storage.load();
    fresh.pengaduan.push(baru);
    Storage.save(fresh);
    Toast.success('Pengaduan berhasil dikirim.');
    f.reset();
  });

  // Form resign
  document.getElementById('formResign').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    const fd = new FormData(f);
    const obj = Object.fromEntries(fd.entries());
    const id = Storage.nextId('resign');
    const baru = {
      id, nama: obj.nama, nia: obj.nia,
      departemen: obj.departemen,
      tanggalKeluar: obj.tanggalKeluar,
      alasan: obj.alasan,
      tanggalPengajuan: new Date().toISOString().slice(0, 10),
      status: 'Pending'
    };
    const fresh = Storage.load();
    fresh.resign.push(baru);
    Storage.save(fresh);
    Toast.success('Pengajuan resign berhasil dikirim.');
    f.reset();
  });
})();
