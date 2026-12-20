import { useState, useMemo, useCallback, useEffect } from 'react'
import BarisTugas from './BarisTugas.jsx'
import FormTugas from './FormTugas.jsx'
import RingkasanTugas from './RingkasanTugas.jsx'
import { filterDanCariTugas } from '../utils/tugasUtils.js'
import { useDebounce } from '../utils/useDebounce.js'

const UKURAN_HALAMAN = 5

function DaftarTugas({ token, dataTugas, onTambahTugas, onHapusTugas, onUbahStatus, notif }) {
  const [showForm, setShowForm] = useState(false)
  const [filterStatus, setFilterStatus] = useState('Semua')
  const [kataKunci, setKataKunci] = useState('')
  const [batasTampil, setBatasTampil] = useState(UKURAN_HALAMAN)

  const kataKunciDebounced = useDebounce(kataKunci, 250)

  useEffect(() => {
    setBatasTampil(UKURAN_HALAMAN)
  }, [filterStatus, kataKunciDebounced])

  const tugasTerfilter = useMemo(
    () => filterDanCariTugas(dataTugas, filterStatus, kataKunciDebounced),
    [dataTugas, filterStatus, kataKunciDebounced]
  )

  const tugasDitampilkan = useMemo(
    () => tugasTerfilter.slice(0, batasTampil),
    [tugasTerfilter, batasTampil]
  )

  const handleSimpanTugas = useCallback(async (tugasBaru) => {
    const berhasil = await onTambahTugas(tugasBaru)
    if (berhasil) setShowForm(false)
    return berhasil
  }, [onTambahTugas])

  const handleMuatLebihBanyak = useCallback(() => {
    setBatasTampil((prev) => prev + UKURAN_HALAMAN)
  }, [])

  return (
    <section id="tugas-mendatang">
      <h2>Tugas Mendatang</h2>

      {notif && (
        <div
          id="notif-box"
          style={{
            padding: '10px',
            backgroundColor: '#d4edda',
            color: '#155724',
            border: '1px solid #c3e6cb',
            marginBottom: '10px',
            borderRadius: '4px'
          }}
        >
          {notif}
        </div>
      )}

      <div className="tugas-toolbar" style={{ marginBottom: '15px', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
        <button
          type="button"
          id="btn-toggle-tambah"
          onClick={() => setShowForm((prev) => !prev)}
          style={{ marginRight: 0 }}
        >
          + Tambah Tugas
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <label
            htmlFor="filter-status"
            style={{ display: 'inline', marginBottom: 0 }}
          >
            Filter Status:
          </label>
          <select
            id="filter-status"
            style={{ width: 'auto', display: 'inline-block' }}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="Semua">Semua</option>
            <option value="Belum Dikerjakan">Belum Dikerjakan</option>
            <option value="Sedang Dikerjakan">Sedang Dikerjakan</option>
            <option value="Selesai">Selesai</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: '1 1 200px' }}>
          <label
            htmlFor="cari-tugas"
            style={{ display: 'inline', marginBottom: 0 }}
          >
            Cari:
          </label>
          <input
            type="text"
            id="cari-tugas"
            placeholder="Cari judul atau mata kuliah..."
            value={kataKunci}
            onChange={(e) => setKataKunci(e.target.value)}
            style={{ minWidth: '160px' }}
          />
        </div>
      </div>

      {showForm && (
        <FormTugas
          token={token}
          onTambahTugas={handleSimpanTugas}
          onBatal={() => setShowForm(false)}
        />
      )}

      <RingkasanTugas dataTugas={dataTugas} />

      <table border="1">
        <caption>Daftar tugas yang akan datang</caption>
        <thead>
          <tr>
            <th scope="col">Kursus</th>
            <th scope="col">Nama Tugas</th>
            <th scope="col">Batas Waktu</th>
            <th scope="col">Status</th>
            <th scope="col">Aksi</th>
          </tr>
        </thead>
        <tbody id="tabel-tugas">
          {tugasDitampilkan.length === 0 ? (
            <tr>
              <td colSpan="5" style={{ textAlign: 'center', padding: '15px', color: '#596566' }}>
                Belum ada data tugas
              </td>
            </tr>
          ) : (
            tugasDitampilkan.map((tugas) => (
              <BarisTugas
                key={tugas.id}
                tugas={tugas}
                onHapus={onHapusTugas}
                onUbahStatus={onUbahStatus}
              />
            ))
          )}
        </tbody>
      </table>

      {tugasTerfilter.length > batasTampil && (
        <div style={{ marginTop: '12px', textAlign: 'center' }}>
          <button
            type="button"
            id="btn-muat-lebih"
            onClick={handleMuatLebihBanyak}
          >
            Muat Lebih Banyak ({tugasDitampilkan.length} dari {tugasTerfilter.length})
          </button>
        </div>
      )}
    </section>
  )
}

export default DaftarTugas
