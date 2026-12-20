# Deployment tugas 14 (panduan teknis, bukan laporan)

Jika Render meminta verifikasi pembayaran, gunakan jalur
[`DEPLOY-VERCEL-NEON.md`](DEPLOY-VERCEL-NEON.md) sebagai alternatif.

Frontend React ditayangkan di Vercel. Backend NestJS dan PostgreSQL disiapkan
melalui Render Blueprint (`render.yaml`) dari branch `tugas14`. Blueprint
**tidak membuat frontend kedua**. Belum ada URL backend publik yang dapat
diklaim aktif sebelum Blueprint dibuat dan diuji di akun Render.

## Variabel yang perlu diisi di dashboard

| Layanan | Variabel | Nilai |
| --- | --- | --- |
| Backend | `DATABASE_URL` | Otomatis dari Render PostgreSQL |
| Backend | `JWT_SECRET` | Otomatis acak dari Blueprint |
| Backend | `GROQ_API_KEY` | API key Groq milik Anda; rahasia, jangan taruh di frontend/repo |
| Backend (Render) | `FRONTEND_ORIGIN` | `https://aksaralms.vercel.app` (sudah diisi di Blueprint) |
| Frontend (Vercel) | `VITE_API_URL` | URL HTTPS web service backend Render, tanpa slash akhir |

`FRONTEND_ORIGIN` di Render sudah berisi domain Vercel yang diberikan.
Jika domain frontend berubah, perbarui nilainya. `VITE_API_URL` harus
diatur pada Vercel Project Settings
> Environment Variables dan dipilih untuk environment deployment yang
digunakan. Nilainya masuk ke bundle browser saat build; ia bukan tempat
menyimpan secret. Build frontend sengaja gagal jika variabel ini tidak diisi.
Setelah mengubahnya, redeploy frontend Vercel.

## Urutan deploy

1. Catat URL frontend Vercel yang akan dipakai. Pastikan project terhubung
   ke repo `ridanXD/aksara`, root directory repo (`.`), framework Vite,
   build command `npm run build`, output directory `dist`. Jangan
   redeploy commit `tugas14` sebelum `VITE_API_URL` terisi. Jika
   `tugas14` adalah Preview Deployment, atur variabel untuk Preview;
   jika ingin Production Deployment, atur production branch di Vercel ke
   `tugas14` dan variabel untuk Production.
2. Di Render, buat **Blueprint** dari repo yang sama, branch `tugas14`,
   file `render.yaml`. Periksa plan sebelum menyetujui resource.
   Isi `GROQ_API_KEY` saat diminta; `FRONTEND_ORIGIN` sudah disetel.
3. Setelah backend selesai dibuat, salin URL backend yang aktual ke variabel
   `VITE_API_URL` pada Vercel, lalu redeploy frontend. Jika domain Vercel
   berubah, perbarui `FRONTEND_ORIGIN` di Render dan redeploy backend.
4. Backend menjalankan `prisma migrate deploy` sebelum proses server.
   Ini mengaplikasikan migrasi yang **sudah di-commit**, bukan membuat
   migrasi baru atau memakai `db push` di production. Di lokal, perubahan
   skema dapat dibuat dengan `prisma migrate dev`.
5. Buka URL backend (`/` harus HTTP 200), lalu URL frontend. Daftar akun
   baru, login, tambah tugas, dan gunakan tombol **Buat Draf dengan AI**.
   Jangan gunakan tangkapan layar lokal atau respons API yang di-mock
   sebagai bukti production.
6. Buka DevTools > Network di domain frontend, ulangi permintaan AI, dan
   periksa `OPTIONS`/`POST` lintas origin. Respons backend harus memiliki
   `Access-Control-Allow-Origin` yang sama persis dengan domain frontend.
   Simpan tangkapan layar aplikasi dan Network untuk laporan Anda sendiri.

## Pemeriksaan lokal yang sepadan

```sh
VITE_API_URL=https://contoh-backend.example npm run build
npm test
npm --prefix backend test
npm --prefix backend run build
```

Untuk pemeriksaan CORS setelah URL publik tersedia:

```sh
curl -i -X OPTIONS "$BACKEND_URL/ai/draf-tugas" \
  -H "Origin: $FRONTEND_ORIGIN" \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: content-type,authorization'
```

Nilai rahasia di `backend/.env` tetap lokal dan tidak masuk Git. Jangan
menyalin nilainya ke laporan atau tangkapan layar.
