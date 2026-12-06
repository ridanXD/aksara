import { describe, it, expect } from 'vitest'
import {
  validasiFormTugas,
  filterDanCariTugas,
  hitungRingkasanTugas
} from './tugasUtils.js'

describe('validasiFormTugas', () => {
  it('mengembalikan valid: true dan data ter-trim untuk input normal (happy path)', () => {
    const input = {
      kursus: '  Pemrograman Web  ',
      nama: '  Tugas 12 Testing  ',
      deadline: '2026-12-15',
      status: 'Sedang Dikerjakan',
      prioritas: 'Tinggi',
      estimasiJam: 4
    }

    const hasil = validasiFormTugas(input)

    expect(hasil.valid).toBe(true)
    expect(hasil.errors).toEqual([])
    expect(hasil.data).toEqual({
      judul: 'Tugas 12 Testing',
      mataKuliah: 'Pemrograman Web',
      deadline: '2026-12-15',
      status: 'Sedang Dikerjakan',
      prioritas: 'Tinggi',
      estimasiJam: 4
    })
  })

  it('menggunakan nilai default untuk status, prioritas, dan estimasiJam jika tidak diisi', () => {
    const input = {
      kursus: 'Basis Data',
      nama: 'Normalisasi ERD',
      deadline: '2026-12-20'
    }

    const hasil = validasiFormTugas(input)

    expect(hasil.valid).toBe(true)
    expect(hasil.data.status).toBe('Belum Dikerjakan')
    expect(hasil.data.prioritas).toBe('Sedang')
    expect(hasil.data.estimasiJam).toBe(2)
  })

  it('menolak input ketika field wajib kosong atau hanya spasi (edge case)', () => {
    const input = {
      kursus: '   ',
      nama: '',
      deadline: '2026-12-20'
    }

    const hasil = validasiFormTugas(input)

    expect(hasil.valid).toBe(false)
    expect(hasil.data).toBeNull()
    expect(hasil.errors).toContain('Mata kuliah wajib diisi')
    expect(hasil.errors).toContain('Judul tugas wajib diisi')
  })

  it('menolak tanggal tidak valid dan estimasiJam negatif atau nol', () => {
    const input = {
      kursus: 'Algoritma',
      nama: 'Sorting',
      deadline: '2026-02-30',
      estimasiJam: -3
    }

    const hasil = validasiFormTugas(input)

    expect(hasil.valid).toBe(false)
    expect(hasil.errors).toContain('Tanggal batas waktu tidak valid')
    expect(hasil.errors).toContain('Estimasi jam harus berupa angka positif')
  })

  it('menangani input null atau bukan objek tanpa melempar error', () => {
    const input = null

    const hasil = validasiFormTugas(input)

    expect(hasil.valid).toBe(false)
    expect(hasil.errors).toEqual(['Data form tidak valid'])
    expect(hasil.data).toBeNull()
  })
})

describe('filterDanCariTugas', () => {
  const contohTugas = [
    { id: 1, judul: 'Setup Vitest', mataKuliah: 'Pemrograman Web', status: 'Selesai' },
    { id: 2, judul: 'Optimisasi React', mataKuliah: 'Pemrograman Web', status: 'Sedang Dikerjakan' },
    { id: 3, judul: 'Desain UI Mobile', mataKuliah: 'Pemrograman Mobile', status: 'Belum Dikerjakan' }
  ]

  it('menyaring tugas berdasarkan status dan kata kunci secara case-insensitive (happy path)', () => {
    const filterStatus = 'Sedang Dikerjakan'
    const kataKunci = '  react  '

    const hasil = filterDanCariTugas(contohTugas, filterStatus, kataKunci)

    expect(hasil).toHaveLength(1)
    expect(hasil[0].id).toBe(2)
  })

  it('mencocokkan kata kunci pada mataKuliah ketika filterStatus Semua', () => {
    const filterStatus = 'Semua'
    const kataKunci = 'mobile'

    const hasil = filterDanCariTugas(contohTugas, filterStatus, kataKunci)

    expect(hasil).toHaveLength(1)
    expect(hasil[0].judul).toBe('Desain UI Mobile')
  })

  it('tidak memutasi array input asli saat melakukan filtering', () => {
    const salinanAwal = [...contohTugas]

    const hasil = filterDanCariTugas(contohTugas, 'Selesai', '')

    expect(hasil).toHaveLength(1)
    expect(contohTugas).toEqual(salinanAwal)
  })

  it('mengembalikan array kosong jika daftarTugas null atau undefined (edge case)', () => {
    const inputTidakValid = null

    const hasil = filterDanCariTugas(inputTidakValid, 'Semua', 'web')

    expect(hasil).toEqual([])
  })
})

describe('hitungRingkasanTugas', () => {
  it('menghitung total, belumSelesai, selesai, dan totalEstimasiJam dengan benar (happy path)', () => {
    const daftarTugas = [
      { id: 1, status: 'Selesai', estimasiJam: 2 },
      { id: 2, status: 'Sedang Dikerjakan', estimasiJam: 3 },
      { id: 3, status: 'Belum Dikerjakan', estimasiJam: 5 }
    ]

    const ringkasan = hitungRingkasanTugas(daftarTugas)

    expect(ringkasan).toEqual({
      total: 3,
      belumSelesai: 2,
      selesai: 1,
      totalEstimasiJam: 10
    })
  })

  it('mengembalikan nilai nol semua untuk array kosong (edge case)', () => {
    const daftarKosong = []

    const ringkasan = hitungRingkasanTugas(daftarKosong)

    expect(ringkasan).toEqual({
      total: 0,
      belumSelesai: 0,
      selesai: 0,
      totalEstimasiJam: 0
    })
  })

  it('mengabaikan estimasiJam tidak valid/negatif agar tidak menghasilkan NaN', () => {
    const daftarCampuran = [
      { id: 1, status: 'Selesai', estimasiJam: 'abc' },
      { id: 2, status: 'Belum Dikerjakan', estimasiJam: -4 },
      { id: 3, status: 'Belum Dikerjakan', estimasiJam: 3 }
    ]

    const ringkasan = hitungRingkasanTugas(daftarCampuran)

    expect(ringkasan).toEqual({
      total: 3,
      belumSelesai: 2,
      selesai: 1,
      totalEstimasiJam: 3
    })
  })

  it('menangani input non-array tanpa melempar error', () => {
    const inputSalah = undefined

    const ringkasan = hitungRingkasanTugas(inputSalah)

    expect(ringkasan).toEqual({
      total: 0,
      belumSelesai: 0,
      selesai: 0,
      totalEstimasiJam: 0
    })
  })
})
