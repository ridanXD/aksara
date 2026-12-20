import { memo } from 'react'

const nextStatusMap = {
  'Belum Dikerjakan': 'Sedang Dikerjakan',
  'Sedang Dikerjakan': 'Selesai',
  'Selesai': 'Belum Dikerjakan'
}

const BarisTugas = memo(function BarisTugas({ tugas, onHapus, onUbahStatus }) {
  let warna = '#222222'
  if (tugas.status === 'Belum Dikerjakan') {
    warna = '#c0392b'
  } else if (tugas.status === 'Sedang Dikerjakan') {
    warna = '#b75c09'
  } else if (tugas.status === 'Selesai') {
    warna = '#1e8449'
  }

  const handleNextStatus = () => {
    if (onUbahStatus) {
      onUbahStatus(tugas.id, nextStatusMap[tugas.status] || 'Sedang Dikerjakan')
    }
  }

  return (
    <tr>
      <td>{tugas.mataKuliah || tugas.kursus}</td>
      <td>{tugas.judul || tugas.nama}</td>
      <td>{tugas.deadline}</td>
      <td style={{ fontWeight: 'bold', color: warna }}>{tugas.status}</td>
      <td>
        <button
          type="button"
          className="btn-ubah-status"
          onClick={handleNextStatus}
          style={{
            backgroundColor: '#2471a3',
            color: 'white',
            border: 'none',
            borderRadius: '3px',
            padding: '5px 10px',
            fontSize: '12px',
            cursor: 'pointer',
            marginRight: '6px'
          }}
        >
          Ubah Status
        </button>
        <button
          type="button"
          className="btn-hapus"
          onClick={() => onHapus(tugas.id)}
          style={{
            backgroundColor: '#c0392b',
            color: 'white',
            border: 'none',
            borderRadius: '3px',
            padding: '5px 10px',
            fontSize: '12px',
            cursor: 'pointer'
          }}
        >
          Hapus
        </button>
      </td>
    </tr>
  )
})

export default BarisTugas
