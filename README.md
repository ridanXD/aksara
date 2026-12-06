# Aksara - Testing + Optimisasi Performa (Tugas Pekan 12)

Aplikasi manajemen tugas kuliah fullstack (**React + Vite** di frontend, **NestJS + Prisma + PostgreSQL** di backend) dengan fokus pada pengujian unit (**Vitest** pola Arrange-Act-Assert) dan optimisasi performa frontend berbasis audit **Lighthouse**.

---

## 1. Kontrak Fungsi JavaScript Murni (`src/utils/tugasUtils.js`)

Dipilih 3 fungsi JavaScript murni (non-komponen visual) yang menangani logika utama aplikasi:

1. **`validasiFormTugas(input)`**
   - **Seharusnya**: Mengembalikan `{ valid: true, errors: [], data }` dengan nilai `judul`, `mataKuliah`, dan `deadline` yang sudah di-`trim()`, format tanggal `YYYY-MM-DD` valid, `estimasiJam` bernilai positif, serta mengisi nilai default (`status: 'Belum Dikerjakan'`, `prioritas: 'Sedang'`, `estimasiJam: 2`) bila tidak disertakan.
   - **Tidak seharusnya**: Meloloskan string kosong/hanya spasi, menerima tanggal tidak valid (seperti `2026-02-30`), menerima `estimasiJam <= 0` atau `NaN`, maupun melempar error ketika argumen `null`/`undefined`/bukan objek.

2. **`filterDanCariTugas(daftarTugas, filterStatus, kataKunci)`**
   - **Seharusnya**: Mengembalikan array baru berisi tugas yang cocok dengan `filterStatus` (atau semua status jika `'Semua'`/kosong) dan mengandung `kataKunci` (case-insensitive, sudah di-`trim()`) pada `judul`/`nama` atau `mataKuliah`/`kursus`.
   - **Tidak seharusnya**: Memutasi array input asli atau melempar error ketika `daftarTugas` bukan array (`null`/`undefined`).

3. **`hitungRingkasanTugas(daftarTugas)`**
   - **Seharusnya**: Menghitung dan mengembalikan objek `{ total, belumSelesai, selesai, totalEstimasiJam }` berdasarkan item valid di dalam `daftarTugas`.
   - **Tidak seharusnya**: Menghasilkan `NaN` jika ada item dengan `estimasiJam` tidak valid/negatif, menghitung tugas berstatus `'Selesai'` sebagai `belumSelesai`, atau melempar error jika input bukan array.

---

## 2. Unit Testing dengan Vitest (Arrange-Act-Assert)

Unit test ditulis pada `src/utils/tugasUtils.test.js` menggunakan **Vitest** dengan minimal 4–5 test case per fungsi (total **13 test cases**), mencakup kasus normal (*happy path*) dan kasus tepi/input tidak valid (*edge case*):
- `validasiFormTugas`: 5 test cases
- `filterDanCariTugas`: 4 test cases
- `hitungRingkasanTugas`: 4 test cases

Semua 13 test lulus (`npm test`).

![Hasil Unit Test Vitest](docs/screenshots/01-unit-test-vitest.png)

---

## 3. Audit Performa Lighthouse & Optimisasi

### Hasil Audit Sebelum Optimisasi (Baseline)
Audit dijalankan pada build produksi (`npm run build && npx vite preview --port 4173`) menggunakan Chrome/Lighthouse:
- **Performance**: `100` (FCP `1.5 s`, LCP `1.5 s`, TBT `0 ms`, CLS `0`, Speed Index `1.5 s`)
- **Accessibility**: `95`
- **Best Practices**: `96`
- **SEO**: `82`
- **Rekomendasi teratas yang muncul**:
  1. *Reduce unused JavaScript* (estimasi penghematan `45 KiB`) — seluruh komponen dimuat dalam satu bundle awal (`240.76 kB`).
  2. *Render-blocking requests* (estimasi `180 ms`) pada stylesheet awal.
  3. *Background and foreground colors do not have a sufficient contrast ratio* (skor Accessibility `95`) dan tidak adanya `<meta name="description">` (skor SEO `82`).

### Optimisasi yang Diterapkan
1. **Menghindari Render Ulang Berlebihan & Code Splitting (`React.memo`, `useMemo`, `useCallback`, `React.lazy`)**:
   - Membungkus `BarisTugas` dan `RingkasanTugas` dengan `React.memo`, serta memoize hasil `filterDanCariTugas`, slice paginasi, dan `hitungRingkasanTugas` dengan `useMemo`.
   - Membungkus handler di `App.jsx` dan `DaftarTugas.jsx` dengan `useCallback` agar referensi props stabil.
   - Memisahkan komponen dashboard (`DaftarTugas`, `KutipanMotivasi`, `KursusSaatIni`, `RingkasanKehadiran`, `NilaiTerbaru`) dengan `React.lazy` + `Suspense` sehingga bundle awal turun dari `240.76 kB` menjadi `231.78 kB` (dan tetap menjaga `AuthSection` eager agar tidak memicu *Layout Shift* / CLS).
2. **Debouncing pada Input Pencarian (`src/utils/useDebounce.js`)**:
   - Menambahkan input pencarian tugas (`#cari-tugas`) dengan `useDebounce(kataKunci, 250)` sehingga penyaringan daftar tugas tidak diproses pada setiap ketikan (*keystroke*).
3. **Pagination / "Muat Lebih Banyak" pada Daftar Tugas (`src/components/DaftarTugas.jsx`)**:
   - Membatasi tampilan awal maksimal `5` baris tugas (`UKURAN_HALAMAN = 5`) dengan tombol **Muat Lebih Banyak**, sehingga browser tidak perlu merender seluruh baris DOM sekaligus saat daftar tugas panjang.
4. **Perbaikan Kontras Warna & Meta Description (`index.html`, `src/App.css`, `AuthSection.jsx`, `BarisTugas.jsx`)**:
   - Menyesuaikan kontras teks sekunder/tombol agar memenuhi rasio kontras WCAG dan menambahkan `<meta name="description">`.

### Perbandingan Skor Sebelum vs Sesudah

| Metrik / Kategori | Sebelum | Sesudah | Perubahan |
| --- | --- | --- | --- |
| **Performance** | 100 | 100 | Stabil maksimal |
| **First Contentful Paint (FCP)** | 1.5 s | 1.3 s | **-0.2 s lebih cepat** |
| **Largest Contentful Paint (LCP)** | 1.5 s | 1.3 s | **-0.2 s lebih cepat** |
| **Total Blocking Time (TBT)** | 0 ms | 0 ms | Stabil |
| **Cumulative Layout Shift (CLS)** | 0 | 0 | Stabil |
| **Speed Index** | 1.5 s | 1.3 s | **-0.2 s lebih cepat** |
| **Accessibility** | 95 | 100 | **+5 poin** |
| **SEO** | 82 | 91 | **+9 poin** |

**Mengapa perubahan ini berdampak:**
Pemecahan bundle (*code splitting*) memperkecil ukuran JavaScript awal yang harus diunduh dan diparsing browser sehingga FCP, LCP, dan Speed Index membaik dari `1.5 s` menjadi `1.3 s`. Penggunaan `useMemo`, `useCallback`, `React.memo`, debouncing 250 ms, serta paginasi 5 item per halaman menjaga main thread tetap ringan (`TBT 0 ms`) saat pengguna mengetik di kolom pencarian atau mengelola daftar tugas yang panjang.

---

## 4. Dokumentasi Screenshot

### 1. Hasil Unit Test (`npm test` / Vitest)
![Unit Test Vitest](docs/screenshots/01-unit-test-vitest.png)

### 2. Skor Performa Lighthouse Sebelum Optimisasi
![Lighthouse Before](docs/screenshots/02-lighthouse-before.png)

### 3. Skor Performa Lighthouse Sesudah Optimisasi
![Lighthouse After](docs/screenshots/03-lighthouse-after.png)

### 4. Tampilan Desktop (1280x800)
![Tampilan Desktop](docs/screenshots/04-desktop-view.png)

### 5. Tampilan Mobile (390x844)
![Tampilan Mobile](docs/screenshots/05-mobile-view.png)

---

## 5. Cara Menjalankan Aplikasi & Testing

```bash
# Install dependencies
npm install

# Menjalankan unit test (Vitest)
npm test

# Build produksi & preview
npm run build
npm run preview

# Menjalankan mode development
npm run dev
```
