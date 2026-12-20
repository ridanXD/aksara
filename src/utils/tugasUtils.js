export function validasiFormTugas(input) {
  if (!input || typeof input !== 'object') {
    return {
      valid: false,
      errors: ['Data form tidak valid'],
      data: null
    }
  }

  const errors = []
  const kursus = typeof input.kursus === 'string' ? input.kursus.trim() : ''
  const nama = typeof input.nama === 'string' ? input.nama.trim() : ''
  const deadline = typeof input.deadline === 'string' ? input.deadline.trim() : ''
  const status = input.status || 'Belum Dikerjakan'
  const prioritas = input.prioritas || 'Sedang'

  if (!kursus) {
    errors.push('Mata kuliah wajib diisi')
  }
  if (!nama) {
    errors.push('Judul tugas wajib diisi')
  }
  if (!deadline) {
    errors.push('Batas waktu wajib diisi')
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
    errors.push('Format batas waktu harus YYYY-MM-DD')
  } else {
    const [tahun, bulan, hari] = deadline.split('-').map(Number)
    const tanggal = new Date(Date.UTC(tahun, bulan - 1, hari))
    const tanggalValid =
      tanggal.getUTCFullYear() === tahun &&
      tanggal.getUTCMonth() === bulan - 1 &&
      tanggal.getUTCDate() === hari
    if (!tanggalValid) {
      errors.push('Tanggal batas waktu tidak valid')
    }
  }

  let estimasiJam = 2
  if (input.estimasiJam !== undefined && input.estimasiJam !== '') {
    const parsed = Number(input.estimasiJam)
    if (!Number.isFinite(parsed) || parsed <= 0) {
      errors.push('Estimasi jam harus berupa angka positif')
    } else {
      estimasiJam = parsed
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors, data: null }
  }

  return {
    valid: true,
    errors: [],
    data: {
      judul: nama,
      mataKuliah: kursus,
      deadline,
      status,
      prioritas,
      estimasiJam
    }
  }
}

export function filterDanCariTugas(daftarTugas, filterStatus = 'Semua', kataKunci = '') {
  if (!Array.isArray(daftarTugas)) {
    return []
  }

  const statusAktif = typeof filterStatus === 'string' && filterStatus.trim()
    ? filterStatus.trim()
    : 'Semua'
  const query = typeof kataKunci === 'string' ? kataKunci.trim().toLowerCase() : ''

  return daftarTugas.filter((tugas) => {
    if (!tugas || typeof tugas !== 'object') return false

    const cocokStatus = statusAktif === 'Semua' || tugas.status === statusAktif
    if (!cocokStatus) return false

    if (!query) return true

    const judul = String(tugas.judul || tugas.nama || '').toLowerCase()
    const mataKuliah = String(tugas.mataKuliah || tugas.kursus || '').toLowerCase()
    return judul.includes(query) || mataKuliah.includes(query)
  })
}

export function hitungRingkasanTugas(daftarTugas) {
  if (!Array.isArray(daftarTugas)) {
    return {
      total: 0,
      belumSelesai: 0,
      selesai: 0,
      totalEstimasiJam: 0
    }
  }

  let selesai = 0
  let belumSelesai = 0
  let totalEstimasiJam = 0

  for (const tugas of daftarTugas) {
    if (!tugas || typeof tugas !== 'object') continue

    if (tugas.status === 'Selesai') {
      selesai += 1
    } else {
      belumSelesai += 1
    }

    const jam = Number(tugas.estimasiJam)
    if (Number.isFinite(jam) && jam > 0) {
      totalEstimasiJam += jam
    }
  }

  return {
    total: selesai + belumSelesai,
    belumSelesai,
    selesai,
    totalEstimasiJam
  }
}
