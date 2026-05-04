# Aplikasi Serikat Pekerja

Aplikasi web pendaftaran dan manajemen serikat pekerja (PUK) berbasis HTML/CSS/JavaScript murni.
Tidak memerlukan backend — seluruh data disimpan di `localStorage` browser, sehingga aplikasi bisa
langsung dibuka dengan dobel-klik pada `index.html` atau dihosting di static hosting (GitHub Pages, Netlify, dll).

## Fitur Utama

### Halaman Publik (`index.html`)
- Landing page dengan profil PUK (nama, perusahaan, alamat, visi & misi).
- Daftar pengumuman terbaru.
- Form pendaftaran anggota baru (otomatis menghasilkan NIA).
- Form pengaduan (boleh anonim).
- Form pengajuan resign.
- Daftar kontak pengurus (langsung ke WhatsApp).
- Tautan media sosial resmi (Instagram, TikTok, Website, Blogger).

### Halaman Admin (`admin.html`)
Login dengan kredensial default: **username `admin`, password `admin123`** (bisa diganti di menu Profil PUK).

| Menu | Fitur |
|------|-------|
| 📊 **Dashboard** | Statistik anggota, kontrak, pengaduan baru, pengajuan resign pending, pengumuman terbaru, kontrak yang akan berakhir |
| 👥 **Manajemen Anggota** | CRUD anggota, pencarian (NIA/nama/NIK/departemen), Import & Export Excel/CSV |
| 📢 **Pengumuman** | CRUD pengumuman dengan kategori & flag "penting" |
| 📤 **Pengajuan Resign** | Review pengajuan: setujui / tolak / pending |
| 📨 **Pengaduan** | Review pengaduan: baru / diproses / selesai |
| 📄 **Data Kontrak Pekerja** | CRUD pekerja kontrak (PKWT/PKWTT/Harian Lepas), search, Import & Export Excel/CSV |
| 📞 **WhatsApp Pengurus** | Kelola daftar pengurus dengan tombol langsung WA |
| 🌐 **Media Sosial** | Atur tautan IG, TikTok, Website, Blogger |
| 🏢 **Profil PUK** | Edit nama PUK, perusahaan, alamat, visi, misi, akun admin |
| 🤖 **AI Gemini** | Asisten AI untuk membuat draf surat, menjawab pertanyaan ketenagakerjaan |

## Cara Pakai

1. Buka `index.html` di browser modern (Chrome, Firefox, Edge).
2. Klik tombol **Login Admin** untuk masuk ke panel admin.
3. Untuk fitur AI Gemini, atur API key Anda lewat menu *AI Gemini → ⚙ API Key*.
   Dapatkan API key gratis di https://aistudio.google.com/app/apikey
4. Backup data secara berkala melalui menu **Export** di Manajemen Anggota / Kontrak.

## Struktur Folder

```
Serikat-Pekerja/
├── index.html       # Landing page publik
├── login.html       # Halaman login admin
├── admin.html       # Single-page admin dashboard
├── README.md
├── css/
│   └── style.css    # Stylesheet
└── js/
    ├── storage.js   # Storage util + seed data + helpers
    ├── public.js    # Logika halaman publik
    └── admin.js     # Logika dashboard admin
```

## Teknologi

- HTML5, CSS3 (custom properties), Vanilla JavaScript ES6+
- [SheetJS](https://sheetjs.com/) (via CDN) untuk import/export Excel
- Google Gemini API (opsional, butuh API key)
- localStorage untuk persistensi data

## Format Data Import (Anggota)

CSV/Excel dengan kolom (case-insensitive):
`NIA, Nama, NIK, Jenis Kelamin, Tanggal Lahir, Alamat, Telepon, Email, Departemen, Jabatan, Mulai Kerja, Gabung Serikat, Status`

Kolom wajib: **Nama** dan **NIK** (16 digit). NIA akan dibuat otomatis jika kosong.

## Format Data Import (Kontrak)

CSV/Excel dengan kolom (case-insensitive):
`NIP, Nama, Departemen, Jabatan, Jenis Kontrak, Tgl Mulai, Tgl Berakhir, Gaji Pokok, Status, Catatan`

Kolom wajib: **NIP** dan **Nama**.

## Lisensi

Bagian dari koleksi HTML-Projects. Bebas digunakan dan dimodifikasi untuk keperluan PUK / serikat pekerja.
