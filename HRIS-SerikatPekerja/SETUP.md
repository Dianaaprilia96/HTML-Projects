# Panduan Deploy HRIS Serikat Pekerja

Dokumen ini berisi dua bagian:
1. **Bagian A — Google Apps Script (default, sudah siap pakai)**
2. **Bagian B — Migrasi / Alternatif ke Firebase** (panduan detail untuk referensi)

---

## Bagian A. Deploy dengan Google Apps Script

### Prasyarat
- Akun Google (pribadi atau Workspace).
- Browser modern (Chrome/Edge/Firefox).
- Akses internet.

### Langkah 1 — Buat Project Apps Script

1. Buka <https://script.google.com> dan login dengan akun Google Anda.
2. Klik **+ New project** di kiri atas. Project baru bernama "Untitled project" akan terbuka.
3. Klik nama project di atas, ganti menjadi **HRIS Serikat Pekerja**.

### Langkah 2 — Upload File

Ada 5 file yang harus disalin dari folder `gas/` di repo ini:

| File repo | Di Apps Script |
|---|---|
| `gas/Code.gs` | Buka file `Code.gs` yang sudah ada, **replace** seluruh isi dengan ini |
| `gas/Index.html` | **+ File → HTML**, beri nama `Index`, paste isinya |
| `gas/Styles.html` | **+ File → HTML**, beri nama `Styles`, paste isinya |
| `gas/Scripts.html` | **+ File → HTML**, beri nama `Scripts`, paste isinya |
| `gas/appsscript.json` | Aktifkan: klik **⚙ Project Settings** (ikon roda gigi kiri) → centang **Show "appsscript.json" manifest file in editor**. Kembali ke editor, buka `appsscript.json`, replace isinya. |

> Catatan: Saat membuat file HTML di editor Apps Script, jangan tulis `.html` di nama file — cukup `Index`, `Styles`, `Scripts`.

### Langkah 3 — Simpan & Jalankan Setup

1. Klik ikon **💾 Save** (Ctrl+S).
2. Di dropdown fungsi (di toolbar atas), pilih **`setup`**.
3. Klik **▶ Run**.
4. Akan muncul dialog **"Authorization required"** → klik **Review permissions**.
5. Pilih akun Google Anda → klik **Advanced** → **Go to HRIS Serikat Pekerja (unsafe)** → **Allow**.
   (Karena ini script pribadi, Google menandainya "unsafe". Itu normal.)
6. Tunggu beberapa detik. Buka menu **View → Logs** (atau Ctrl+Enter) untuk memastikan tidak ada error.

Setup akan otomatis membuat:
- Spreadsheet **"HRIS Serikat Pekerja - Database"** di Google Drive Anda, dengan 6 sheet: `Anggota`, `Cuti`, `Resign`, `Pengumuman`, `Posting`, `LoginLog`.
- Folder Drive **"HRIS Serikat Pekerja - Foto Anggota"** untuk menyimpan foto.
- Satu akun admin default: `ADMIN001` / `1990-01-01`.

### Langkah 4 — Deploy sebagai Web App

1. Klik **Deploy** (kanan atas) → **New deployment**.
2. Klik ikon ⚙ di samping **Select type** → pilih **Web app**.
3. Isi:
   - **Description**: `HRIS v1`
   - **Execute as**: **Me** (wajib — agar script bisa akses Sheets & Drive Anda)
   - **Who has access**: **Anyone** (agar semua anggota bisa membuka tanpa login Google). Kalau seluruh anggota pakai Google Workspace satu organisasi, Anda boleh pilih **Anyone in [Organisasi]**.
4. Klik **Deploy**.
5. Authorize lagi jika diminta.
6. Salin **Web app URL** yang muncul. URL inilah yang dibagikan ke seluruh anggota serikat.

### Langkah 5 — Login Pertama

1. Buka URL web app di browser.
2. Login dengan:
   ```
   NIK ID Card : ADMIN001
   Password    : 1990-01-01
   ```
3. Setelah masuk, Anda punya akses admin penuh. Langkah yang disarankan:
   - Masuk tab **Anggota** → tambah anggota serikat pekerja satu per satu, atau edit akun `ADMIN001` untuk mengganti tanggal lahir (= password) supaya tidak default.
   - Buat **pengumuman** pertama di tab **Pengumuman**.
   - Uji login dengan salah satu akun anggota (NIK ID + tanggal lahir YYYY-MM-DD).

### Langkah 6 — Update / Versioning

Setiap kali Anda mengubah kode dan ingin perubahan muncul di web:
1. Save semua file.
2. **Deploy → Manage deployments** → klik ✏ di samping deployment yang sudah ada → **Version: New version** → **Deploy**.
3. URL tetap sama.

> Jika pakai "Test deployments" (Deploy → Test deployments), perubahan tampil langsung tanpa deploy ulang, tapi URL berbeda dan tidak untuk publik.

### Tips & Troubleshooting

| Masalah | Solusi |
|---|---|
| Login bilang "NIK tidak ditemukan" | Pastikan `NIK_ID` di Sheet `Anggota` sama persis (case-sensitive, tanpa spasi). |
| Password selalu ditolak | Format password = tanggal lahir `YYYY-MM-DD`. Pastikan kolom `Tanggal_Lahir` di Sheet diisi sebagai **Date** (bukan teks). Apps Script akan format ulang otomatis ke YYYY-MM-DD. |
| Foto tidak muncul | Pastikan foto sudah di-share sebagai "Anyone with link can view". Script sudah melakukan ini otomatis; jika diblokir oleh kebijakan Workspace, buka folder Drive-nya dan set sharing manual. |
| Session expired terus | Default TTL 8 jam. Ubah `SESSION_TTL_MS` di `Code.gs` bila perlu. |
| Mau ganti zona waktu | Edit `appsscript.json` → `timeZone`. Default `Asia/Jakarta`. |
| Data anggota banyak, load lambat | Sheets mulai lambat di >5.000 baris. Pertimbangkan arsip anggota lama, atau migrasi ke Firebase (lihat Bagian B). |
| Error "Service invoked too many times" | Quota harian GAS: ~20.000 pemanggilan URL/hari akun gratis. Biasanya cukup untuk serikat pekerja ukuran kecil-menengah. |

### Backup & Restore

- Database = Google Spreadsheet biasa. Backup: **File → Make a copy** di Sheets.
- Folder Drive foto: klik kanan folder → **Download** → zip.
- Untuk restore total, ganti ID di **Project Settings → Script Properties**:
  - `HRIS_SPREADSHEET_ID` → ID Spreadsheet baru
  - `HRIS_DRIVE_FOLDER_ID` → ID Folder Drive baru

---

## Bagian B. Panduan Firebase (Alternatif / Upgrade Path)

Panduan ini dibuat sesuai permintaan Anda — bukan wajib. Gunakan Firebase jika:
- Jumlah anggota **>5.000** dan Sheets mulai lambat.
- Butuh **real-time update** (perubahan langsung nongol di semua device).
- Butuh **notifikasi push**.
- Butuh integrasi mobile app (Android/iOS native).

> **Catatan:** Versi yang ada di repo ini (Apps Script) **tidak** ikut dimigrasikan — ini panduan terpisah untuk membangun versi Firebase sendiri. Arsitekturnya berubah total.

### B.1 Buat Project Firebase

1. Buka <https://console.firebase.google.com> dan login dengan akun Google.
2. Klik **Add project** (atau **Create a project**).
3. Nama project: `hris-serikat-pekerja` (atau sesuai selera). Klik **Continue**.
4. **Google Analytics**: untuk HRIS kecil, disable saja (klik slider off). Klik **Create project**.
5. Tunggu ~30 detik, klik **Continue**.

### B.2 Aktifkan Layanan yang Dibutuhkan

HRIS ini butuh 4 layanan Firebase:

#### (a) Authentication
1. Di sidebar kiri, klik **Build → Authentication → Get started**.
2. Tab **Sign-in method**:
   - Aktifkan **Email/Password** (kita akan pakai `NIKID@hris.local` sebagai email internal).
   - Opsional: aktifkan **Google** jika admin mau login dengan Google.
3. Tab **Users**: nanti akan diisi programatically atau manual.

> Karena kita login pakai NIK (bukan email), trik standarnya: saat admin membuat anggota, buat user di Firebase Auth dengan email = `<NIKID>@hris.local` dan password = tanggal lahir. Frontend gabungkan `nikId + "@hris.local"` saat login.

#### (b) Firestore Database
1. Sidebar → **Build → Firestore Database → Create database**.
2. **Start in production mode** (akan kita atur rule di bawah). Klik Next.
3. Pilih region terdekat: **asia-southeast2 (Jakarta)**. Klik Enable.
4. Tab **Rules**, replace dengan:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isSignedIn() { return request.auth != null; }
    function isAdmin() {
      return isSignedIn()
        && get(/databases/$(database)/documents/anggota/$(request.auth.uid)).data.role == 'admin';
    }
    function isMe(id) { return isSignedIn() && request.auth.uid == id; }

    match /anggota/{id} {
      allow read: if isSignedIn();
      allow create, delete: if isAdmin();
      allow update: if isAdmin()
        || (isMe(id)
            // Anggota tidak boleh mengubah field sensitif:
            && !request.resource.data.diff(resource.data).affectedKeys()
               .hasAny(['role','noKta','active','locked','jabatan','statusKerja','lamaBekerja']));
    }

    match /cuti/{id} {
      allow read: if isAdmin() || (isSignedIn() && resource.data.nikId == request.auth.token.nikId);
      allow create: if isSignedIn();
      allow update, delete: if isAdmin();
    }

    match /resign/{id} {
      allow read: if isAdmin() || (isSignedIn() && resource.data.nikId == request.auth.token.nikId);
      allow create: if isSignedIn();
      allow update, delete: if isAdmin();
    }

    match /pengumuman/{id} {
      allow read: if isSignedIn();
      allow create, update, delete: if isAdmin();
    }

    match /posting/{id} {
      allow read: if isSignedIn();
      allow create, update, delete: if isAdmin();
    }

    match /login_log/{id} {
      allow read: if isAdmin();
      allow create: if isSignedIn();
      allow update, delete: if false;
    }
  }
}
```
5. Klik **Publish**.

**Struktur koleksi Firestore yang disarankan** (analog ke Sheet di versi GAS):

```
/anggota/{uid}
  nikId, nama, nikKtp, tempatLahir, tanggalLahir,
  jabatan, statusKerja, lamaBekerja, pendidikan,
  alamat, latitude, longitude, noHp,
  bpjsKes, bpjsTk, golDarah, photoUrl,
  noKta, role ('admin'|'anggota'),
  locked (bool), active ('Aktif'|'Nonaktif'|'Resign'),
  createdAt, updatedAt

/cuti/{docId}
  nikId, nama, mulai, selesai, jenis, alasan,
  status, catatanAdmin, diajukan, diproses

/resign/{docId}
  nikId, nama, efektif, alasan, status,
  catatanAdmin, diajukan, diproses

/pengumuman/{docId}
  judul, isi, tanggal, penulis, penting

/posting/{docId}
  judul, isi, imageUrl, link, platform, tanggal

/login_log/{docId}
  waktu, nikId, nama, role, action, userAgent
```

#### (c) Storage (untuk foto anggota)
1. Sidebar → **Build → Storage → Get started**.
2. Pilih **Start in production mode** → region sama dengan Firestore (`asia-southeast2`). Klik Done.
3. Tab **Rules**:
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /photos/{uid}/{fileName} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == uid
        && request.resource.size < 3 * 1024 * 1024
        && request.resource.contentType.matches('image/.*');
    }
    match /admin/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null
        && get(/databases/(default)/documents/anggota/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```
Klik **Publish**.

#### (d) Hosting (untuk menyajikan file HTML/CSS/JS)
1. Sidebar → **Build → Hosting → Get started**.
2. Ikuti wizard:
   - Install Firebase CLI di terminal lokal Anda: `npm install -g firebase-tools`
   - Login: `firebase login`
   - Di folder project Anda (yang akan berisi frontend Firebase): `firebase init hosting`
   - Pilih existing project → pilih `hris-serikat-pekerja`.
   - Public directory: `public` (default).
   - Configure as single-page app: **Yes**.
   - Set up automatic builds with GitHub: **No** (nanti saja).
3. Deploy: `firebase deploy --only hosting`.

### B.3 Dapatkan Konfigurasi Client

1. Di Firebase console, klik ⚙ di atas sidebar → **Project settings** → tab **General**.
2. Scroll ke **Your apps** → klik ikon web **`</>`**.
3. Nickname: `HRIS Web`. Centang **Also set up Firebase Hosting**. Klik Register app.
4. Anda akan diberi snippet seperti:
```js
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "hris-serikat-pekerja.firebaseapp.com",
  projectId: "hris-serikat-pekerja",
  storageBucket: "hris-serikat-pekerja.appspot.com",
  messagingSenderId: "123...",
  appId: "1:123...:web:abc..."
};
```
Salin config ini, paste ke file `public/js/firebase-config.js` di frontend Anda.

### B.4 Contoh Kode Login Frontend Firebase

```html
<script type="module">
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, collection, query, where, getDocs,
  updateDoc, addDoc, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";

const firebaseConfig = { /* paste config dari B.3 */ };
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Login
async function login(nikId, password) {
  const email = nikId.trim() + '@hris.local';
  const cred = await signInWithEmailAndPassword(auth, email, password);
  // Check profile
  const snap = await getDoc(doc(db, 'anggota', cred.user.uid));
  if (!snap.exists()) throw new Error('Profil anggota tidak ditemukan');
  const me = snap.data();
  if (me.locked) { await signOut(auth); throw new Error('Akun terkunci'); }
  // Log login
  await addDoc(collection(db, 'login_log'), {
    waktu: serverTimestamp(), nikId: me.nikId, nama: me.nama,
    role: me.role, action: 'LOGIN', userAgent: navigator.userAgent
  });
  return me;
}

// Upload foto
async function uploadPhoto(uid, file) {
  const r = ref(storage, `photos/${uid}/${Date.now()}_${file.name}`);
  await uploadBytes(r, file);
  const url = await getDownloadURL(r);
  await updateDoc(doc(db, 'anggota', uid), { photoUrl: url });
  return url;
}
</script>
```

### B.5 Membuat Akun Admin Pertama di Firebase

Karena Firestore rule butuh field `role: 'admin'`, Anda perlu membuat admin pertama secara manual:

1. Di Firebase Console → **Authentication → Users → Add user**:
   - Email: `ADMIN001@hris.local`
   - Password: `1990-01-01`
   - Setelah dibuat, salin **User UID** yang muncul.
2. Di **Firestore → Start collection**:
   - Collection ID: `anggota`
   - Document ID: paste **User UID** tadi.
   - Field yang minimal diisi:
     ```
     nikId: "ADMIN001"  (string)
     nama: "Administrator"  (string)
     role: "admin"  (string)
     locked: false  (boolean)
     active: "Aktif"  (string)
     tanggalLahir: "1990-01-01"  (string)
     createdAt: <timestamp now>
     ```
3. Selesai. Sekarang Anda bisa login dari frontend web pakai `ADMIN001` / `1990-01-01`.

### B.6 Deploy & Maintenance

- Deploy frontend: `firebase deploy --only hosting`
- Monitor usage: **Firebase console → Usage and billing**.
- Free tier (Spark plan) cukup untuk HRIS <10.000 anggota dengan traffic normal:
  - Firestore: 50k reads, 20k writes, 20k deletes / hari.
  - Storage: 5 GB total, 1 GB download/hari.
  - Hosting: 10 GB transfer/bulan.
- Saat butuh lebih, upgrade ke **Blaze (pay as you go)** — umumnya tetap murah (<$1/bulan untuk skala kecil) karena ada kuota gratis bulanan.

### B.7 Security Checklist

- [ ] Firestore rules **published** dan di-test di **Rules Playground**.
- [ ] Storage rules membatasi upload per-user (`uid == auth.uid`).
- [ ] Authentication hanya mengizinkan **Email/Password** (matikan sign-up publik jika tidak perlu).
- [ ] Jangan commit `firebase-config.js` ke repo **publik** (nilai `apiKey` sebenarnya bukan rahasia, tapi best practice).
- [ ] Set **App Check** (opsional) untuk anti-bot.
- [ ] Enable budget alert di Google Cloud Billing ketika upgrade ke Blaze.

### B.8 Bedanya dengan Versi Apps Script

| Aspek | Apps Script (A) | Firebase (B) |
|---|---|---|
| Biaya | Gratis total | Gratis untuk skala kecil, pay-as-you-go di atasnya |
| Setup | ~15 menit, no-code | ~1-2 jam, butuh sedikit CLI/JS |
| Skala | ≤5.000 anggota nyaman | puluhan ribu anggota |
| Real-time | polling | native WebSocket (onSnapshot) |
| Mobile app native | harus re-build | SDK resmi Android/iOS |
| Backup | Google Sheet (gampang) | gcloud export / scheduled Firestore export |
| Multi-developer | sulit | git + firebase deploy |

---

## FAQ

**Q: Apa aman password = tanggal lahir?**
Ini sesuai permintaan Anda. Ingat: untuk keamanan, **selalu paksa ganti password saat login pertama** (fitur ini bisa ditambahkan nanti), dan jangan gunakan app ini untuk data yang sangat sensitif tanpa lapisan keamanan tambahan.

**Q: Bisa kirim email/WA notifikasi ke anggota saat cuti disetujui?**
Ya — di Apps Script bisa pakai `MailApp.sendEmail()`. Bisa ditambahkan di fungsi `prosesCuti()` / `prosesResign()` di `Code.gs`. Untuk WhatsApp, gunakan API gateway pihak ketiga (mis. Fonnte / Wablas).

**Q: Bisa export data anggota ke Excel?**
Sudah otomatis: database = Google Sheet. Buka Sheet → **File → Download → .xlsx**.

**Q: Bisa multi-bahasa (EN/ID)?**
Saat ini full Bahasa Indonesia. Bisa ditambahkan sendiri dengan object dictionary di `Scripts.html`.

---

Jika ada pertanyaan lain, tanyakan kembali ya!
