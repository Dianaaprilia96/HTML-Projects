# HRIS Serikat Pekerja

Web aplikasi **HRIS (Human Resource Information System)** untuk anggota Serikat Pekerja, dibangun dengan **Google Apps Script + Google Sheets + Google Drive**. Ringan, responsive, gratis hosting, tidak perlu server.

## Fitur Utama

### Login & Keamanan
- Login menggunakan **NIK ID Card** sebagai username.
- Password default = **tanggal lahir** dengan format `YYYY-MM-DD` (contoh: `1990-05-17`).
- Session token dengan TTL 8 jam (tersimpan di `PropertiesService`).
- Log jam login/logout otomatis (NIK ID, nama, role, waktu, user agent).
- Admin dapat **mengunci** akun anggota (akun terkunci tidak bisa login).

### Hak Akses Admin
- Menambah, mengedit, menonaktifkan, dan menandai **resign** anggota.
- Input **No. KTA** untuk anggota.
- **Mengunci / membuka** akun anggota.
- Menyetujui/menolak pengajuan **cuti** & **resign**.
- Membuat & menghapus **pengumuman** dan **postingan media sosial**.
- Dashboard statistik ringan & detail (login harian, jumlah anggota per status/jabatan/pendidikan/gol. darah, cuti/resign pending, log login terbaru).
- Pencarian anggota cepat (NIK ID, Nama, No. KTA, Jabatan) + filter status.

### Hak Akses Anggota
- Mengisi & memperbarui **form profil** lengkap (lihat daftar field di bawah).
- Mengajukan **cuti** (dengan jenis: Tahunan/Sakit/Melahirkan/Menikah/Keluarga Meninggal/Lainnya).
- Mengajukan **resign** (dengan tanggal efektif).
- Melihat **pengumuman** dan **postingan media sosial** serikat pekerja.
- Upload foto profil → otomatis tersimpan di **Google Drive**.
- Deteksi lokasi otomatis via **GPS browser** (Geolocation API).

### Form Data Anggota
| Field | Wajib | Catatan |
|---|---|---|
| NIK ID Card | ✅ | Primary key (username login) |
| Nama Lengkap | ✅ | |
| NIK KTP | | 16 digit |
| Tempat, Tanggal Lahir | ✅ | Tanggal lahir = password login |
| Jabatan | | Diatur admin |
| Status Kerja | | Tetap/Kontrak/Probation/Magang |
| Lama Bekerja | | |
| Pendidikan Terakhir | | SD s/d S3 |
| Alamat + Geolokasi | | Auto-detect via GPS |
| No. HP | | |
| No. BPJS Kesehatan | | opsional |
| No. BPJS Ketenagakerjaan | | opsional |
| Golongan Darah | | opsional (A/B/AB/O) |
| Foto Profil | | Auto-save ke Google Drive |
| No. KTA | | Hanya admin yang bisa mengisi |

### UI / UX
- Responsive (mobile & desktop).
- Tampilan **friendly**, warna kalem (biru + aksen emas).
- Jam real-time di top bar.
- Toast notification & modal dialog.
- Ringan (tidak memakai framework berat; hanya CSS + vanilla JS).

## Struktur Folder

```
HRIS-SerikatPekerja/
├── README.md              <- Dokumen ini
├── SETUP.md               <- Panduan deploy lengkap (GAS + bonus Firebase)
└── gas/                   <- Semua file yang di-upload ke Google Apps Script
    ├── appsscript.json    <- Manifest (timezone, scopes, webapp config)
    ├── Code.gs            <- Backend (auth, CRUD, dashboard, upload Drive)
    ├── Index.html         <- Shell HTML utama
    ├── Styles.html        <- Stylesheet (diinclude via include('Styles'))
    └── Scripts.html       <- Frontend SPA (diinclude via include('Scripts'))
```

## Cara Pakai (Ringkas)

1. Buka <https://script.google.com> → **New project**.
2. Copy isi folder `gas/` ke project (satu per satu; Index / Styles / Scripts sebagai file HTML, Code sebagai .gs, appsscript.json via **Settings → Show "appsscript.json" manifest**).
3. Jalankan fungsi **`setup()`** sekali dari editor (menu **Run**). Ini otomatis membuat Spreadsheet database, folder Drive, dan akun admin default.
4. Deploy → **New deployment** → Type **Web app** → Execute as **Me**, Access **Anyone** → **Deploy**.
5. Login pertama dengan:
   - NIK ID Card: `ADMIN001`
   - Password    : `1990-01-01`
6. Langkah lengkap dengan screenshot: lihat [`SETUP.md`](./SETUP.md).

## Akun Admin Default

```
NIK ID Card : ADMIN001
Password    : 1990-01-01
```

> **PENTING:** Setelah deploy & login pertama, admin harus mengganti tanggal lahir (= password) melalui menu **Anggota → Edit** untuk keamanan, atau membuat akun admin baru dan menonaktifkan akun default.

## Lisensi

MIT — bebas dipakai, dimodifikasi, dan didistribusikan ulang.
