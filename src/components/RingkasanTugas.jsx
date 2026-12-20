import { memo, useMemo } from 'react'
import { hitungRingkasanTugas } from '../utils/tugasUtils.js'

const RingkasanTugas = memo(function RingkasanTugas({ dataTugas }) {
  const { total, belumSelesai, totalEstimasiJam } = useMemo(
    () => hitungRingkasanTugas(dataTugas),
    [dataTugas]
  )

  return (
    <p id="info-tugas-ringkasan" style={{ fontWeight: 'bold', marginBottom: '10px' }}>
      Total tugas: {total} | Tugas belum selesai: {belumSelesai} | Estimasi waktu: {totalEstimasiJam} jam
    </p>
  )
})

export default RingkasanTugas
