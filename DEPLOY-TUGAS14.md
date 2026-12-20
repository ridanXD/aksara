# Deployment tugas 14 (panduan teknis, bukan laporan)

Kode ini disiapkan untuk Render Blueprint (`render.yaml`) dari branch `tugas14`.
Blueprint mendefinisikan static site React, web service NestJS, dan Render
PostgreSQL. **Belum ada URL publik yang dapat diklaim aktif sebelum Blueprint
dibuat dan diuji di akun Render.**

## Variabel yang perlu diisi di dashboard

| Layanan | Variabel | Nilai |
| --- | --- | --- |
| Backend | `DATABASE_URL` | Otomatis dari Render PostgreSQL |
| Backend | `JWT_SECRET` | Otomatis acak dari Blueprint |
| Backend | `GROQ_API_KEY` | API key Groq milik Anda; rahasia, jangan taruh di frontend/repo |
| Backend | `FRONTEND_ORIGIN` | Origin HTTPS static site yang **tepat**, tanpa slash akhir |
| Frontend | `VITE_API_URL` | URL HTTPS web service backend, tanpa slash akhir |

`FRONTEND_ORIGIN` dan `VITE_API_URL` memakai `sync: false` karena URL
akhir perlu dikonfirmasi setelah resource dibuat. Jika Render menambahkan
sufiks pada nama domain, perbarui kedua variabel dengan URL **aktual** lalu
redeploy kedua layanan. `VITE_API_URL` masuk ke bundle browser saat build;
ia bukan tempat untuk menyimpan secret. Build frontend sengaja gagal jika
variabel ini tidak diisi.

## Urutan deploy

1. Di Render, buat **Blueprint** dari repo `ridanXD/aksara`, branch
   `tugas14`, file `render.yaml`. Periksa plan yang dipilih sebelum
   menyetujui pembuatan resource.
2. Isi nilai `sync: false` di dashboard. Gunakan domain aktual backend dan
   frontend untuk kedua variabel origin/URL. Perbarui dan redeploy jika
   URL awal belum diketahui saat pembuatan.
3. Backend menjalankan `prisma migrate deploy` sebelum proses server.
   Ini mengaplikasikan migrasi yang **sudah di-commit**, bukan membuat
   migrasi baru atau memakai `db push` di production. Di lokal, perubahan
   skema dapat dibuat dengan `prisma migrate dev`.
4. Buka URL backend (`/` harus HTTP 200), lalu URL frontend. Daftar akun
   baru, login, tambah tugas, dan gunakan tombol **Buat Draf dengan AI**.
   Jangan gunakan tangkapan layar lokal atau respons API yang di-mock
   sebagai bukti production.
5. Buka DevTools > Network di domain frontend, ulangi permintaan AI, dan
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
