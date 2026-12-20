# Alternatif tanpa Render: frontend + backend Vercel, database Neon

Neon project `red-morning-95487828` dalam organisasi
`org-small-butterfly-88431893` sudah ditautkan melalui Neon CLI pada branch
`production`. Dua migrasi Prisma sudah diterapkan dan tabel `users` serta
`tugas` berhasil dibaca. Kredensial tetap hanya berada pada file env lokal
yang diabaikan Git; project backend Vercel belum otomatis menerima variabel
tersebut.

Gunakan **dua project Vercel terpisah** dari repo dan branch `tugas14` yang
sama. Project frontend memakai root directory `./` (Vite). Project backend
memakai root directory `backend` (NestJS). Database production adalah
Neon PostgreSQL. File `render.yaml` tidak dipakai untuk jalur ini.

## 1. Database Neon

1. Buat project pada paket Free di Neon.
2. Salin connection string **direct** (non-pooled). Simpan secara privat
   sebagai `DATABASE_URL` di `backend/.env` lokal, lalu jalankan:

   ```sh
   cd backend
   npx prisma migrate deploy
   ```

   Perintah ini menerapkan migrasi yang sudah ada, tanpa membuat skema baru.
   Jangan commit `backend/.env` atau menempelkan connection string ke chat.
3. Untuk aplikasi Vercel, gunakan connection string **pooled** Neon sebagai
   `DATABASE_URL` di environment variables project backend. Jika tidak
   ada pilihan pooled, direct dapat dipakai untuk uji kecil, tetapi
   perhatikan batas koneksi database.

## 2. Backend Vercel

1. Di Vercel, buat **project baru khusus backend** dari `ridanXD/aksara`.
   Pilih branch `tugas14`, Root Directory `backend`, framework NestJS
   jika tersedia. Jangan gunakan preset Other yang melewati build.
2. Biarkan Build Command dan Output Directory pada deteksi otomatis NestJS.
   `postinstall` pada `backend/package.json` menjalankan
   `prisma generate` saat dependency diinstal.
3. Tambahkan environment variables backend:

   | Key | Value |
   | --- | --- |
   | `DATABASE_URL` | Neon pooled connection string |
   | `JWT_SECRET` | secret acak panjang, bukan contoh dari repo |
   | `GROQ_API_KEY` | key Groq milik sendiri |
   | `FRONTEND_ORIGIN` | `https://aksaralms.vercel.app` |

   Jangan masukkan rahasia tersebut di frontend atau GitHub.
4. Deploy backend dan buka URL backend `/`; respons HTTP 200 menunjukkan
   proses API berjalan. Uji registrasi/login untuk memastikan database
   terhubung. URL backend baru dianggap aktif setelah pengujian ini.

## 3. Frontend Vercel

Pada project frontend, set `VITE_API_URL` ke URL HTTPS backend Vercel yang
aktual (tanpa slash akhir), lalu redeploy branch `tugas14`. Pastikan
production branch/domain yang dipakai memang menunjuk deploy baru, bukan
halaman statis lama. Uji login, tugas, dan draf AI; periksa tab Network
untuk respons lintas origin tanpa CORS error.

**Catatan:** Migrasi production dijalankan secara eksplisit sebelum deploy,
bukan di build Vercel atau setiap request serverless. Jangan gunakan
`prisma migrate dev` pada database production.
