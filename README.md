# Aksara - JWT Auth + Keamanan Dasar (Tugas Pekan 11)

Aplikasi manajemen tugas kuliah fullstack menggunakan **NestJS** (backend), **React + Vite** (frontend), dan **PostgreSQL + Prisma ORM** (database) yang telah dilengkapi autentikasi **JWT (JSON Web Token)**, hashing password **bcrypt**, serta perlindungan keamanan dasar (**Helmet**, **Rate Limiting**, dan mitigasi **SQL Injection / XSS / CSRF**).

---

## 1. Fitur Keamanan & Autentikasi yang Diimplementasikan

1. **Registrasi & Login dengan Bcrypt**
   - `POST /auth/register`: Mendaftarkan pengguna baru ke tabel `users` dengan password yang di-hash menggunakan `bcrypt.hash(password, 10)` (bukan plaintext).
   - `POST /auth/login`: Memverifikasi email dan password menggunakan `bcrypt.compare()`, lalu menerbitkan `accessToken` JWT.
2. **Proteksi Endpoint Privat (`JwtAuthGuard`)**
   - Seluruh endpoint resource `tugas` (`/tugas`, `/tugas/:id`, `/tugas/statistik`) dan `/auth/profile` diproteksi menggunakan `@UseGuards(JwtAuthGuard)`.
   - Request tanpa header `Authorization: Bearer <token>` atau dengan token tidak valid otomatis ditolak dengan status `401 Unauthorized`.
3. **Security Headers (`helmet`)**
   - Middleware `helmet()` dipasang di `backend/src/main.ts` untuk menambahkan security headers seperti `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Strict-Transport-Security`, dan menghapus header `X-Powered-By`.
4. **Rate Limiting pada Endpoint Login (`@nestjs/throttler`)**
   - `ThrottlerGuard` dan `@Throttle({ default: { limit: 5, ttl: 60000 } })` diterapkan pada `POST /auth/login`. Jika percobaan login melebihi 5 kali dalam 60 detik, server merespons `429 Too Many Requests`.

---

## 2. Penjelasan Singkat Kode (JWT Auth, Keamanan Dasar & Mitigasi Ancaman)

### Penanganan JWT Auth
- **Penerbitan Token & Hashing (`backend/src/auth/auth.service.ts`)**: Method `register()` memanggil `bcrypt.hash(registerDto.password, 10)` sebelum menyimpan pengguna ke tabel `users` melalui `PrismaService`. Method `login()` mencocokkan password memakai `bcrypt.compare()` dan menandatangani payload `{ sub, email, nama }` dengan `this.jwtService.signAsync(payload)` menggunakan konfigurasi `JwtModule.register(...)` di `backend/src/auth/auth.module.ts`.
- **Proteksi Endpoint (`backend/src/auth/jwt-auth.guard.ts` & `backend/src/tugas/tugas.controller.ts`)**: `JwtAuthGuard` mengekstrak token dari header `Authorization: Bearer <token>` dan memverifikasinya memakai `this.jwtService.verifyAsync(token)`. Jika token kosong, formatnya salah, atau verifikasi gagal, guard melempar `UnauthorizedException` (`401`). Guard ini diterapkan pada `TugasController` melalui `@UseGuards(JwtAuthGuard)`.
- **Pengiriman Token di Frontend (`src/App.jsx` & `src/components/AuthSection.jsx`)**: Setelah login berhasil, `accessToken` disimpan dan dilampirkan pada header `Authorization: Bearer <token>` di setiap pemanggilan `fetch()` ke endpoint `/tugas`.

### Penanganan Keamanan Dasar & Mitigasi Ancaman
- **Security Headers & Rate Limiting**: `app.use(helmet())` pada `backend/src/main.ts` mengamankan header HTTP respons secara global, sedangkan `ThrottlerModule` di `backend/src/app.module.ts` dan `@UseGuards(ThrottlerGuard)` pada `AuthController.login()` membatasi percobaan brute-force login maksimal 5 kali per menit (`429`).
- **Mitigasi SQL Injection, XSS, dan CSRF**:
  - **SQL Injection**: Seluruh query database menggunakan Prisma ORM (`findUnique`, `findMany`, `create`, `update`, `delete`) yang secara otomatis memakai parameterized query, ditambah `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })` untuk memvalidasi input DTO.
  - **XSS**: Frontend React secara bawaan melakukan escaping pada setiap data yang dirender di JSX (tanpa `dangerouslySetInnerHTML`), diperkuat oleh header `Content-Security-Policy` dan `X-Content-Type-Options: nosniff` dari Helmet.
  - **CSRF**: Autentikasi menggunakan header `Authorization: Bearer <token>` (bukan cookie otomatis) serta pembatasan `enableCors({ origin: ... })` di `main.ts`, sehingga situs eksternal tidak dapat memalsukan request terautentikasi secara otomatis.

---

## 3. Dokumentasi Screenshot

### 1. Tabel `users` PostgreSQL (Password Ter-hash Bcrypt)
![Tabel Users Bcrypt](docs/screenshots/01-database-users-bcrypt.png)

### 2. Endpoint `POST /auth/register`
![Auth Register](docs/screenshots/02-auth-register-bcrypt.png)

### 3. Response Login Berisi `accessToken` JWT
![Auth Login JWT](docs/screenshots/03-auth-login-jwt.png)

### 4. Header `Authorization: Bearer ...` pada Tab Network Browser
![Network Authorization Bearer](docs/screenshots/04-network-authorization-bearer.png)

### 5. Response `401 Unauthorized` Tanpa Token
![Endpoint Privat 401](docs/screenshots/05-endpoint-privat-401.png)

### 6. Security Headers (`helmet`) pada Tab Network
![Network Security Headers](docs/screenshots/06-network-security-headers.png)

### 7. Rate Limiting Login (`429 Too Many Requests`)
![Rate Limit Login 429](docs/screenshots/07-rate-limit-login-429.png)

### 8. Halaman Login Frontend
![Frontend Login](docs/screenshots/08-frontend-login.png)

### 9. Dashboard Frontend Terautentikasi
![Frontend Dashboard Auth](docs/screenshots/09-frontend-dashboard-auth.png)

---

## 4. Cara Menjalankan Aplikasi

### 1. Backend (NestJS + Prisma + PostgreSQL)
```bash
cd backend
npm install
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```
Backend berjalan pada: `http://localhost:3000`

### 2. Frontend (React + Vite)
```bash
npm install
npm run dev
```
Frontend berjalan pada: `http://localhost:5173`
