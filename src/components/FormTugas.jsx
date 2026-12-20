import { useState } from 'react'
import { validasiFormTugas } from '../utils/tugasUtils.js'
import { API_ORIGIN } from '../config.js'

function FormTugas({ token, onTambahTugas, onBatal }) {
  const [kursus, setKursus] = useState('')
  const [nama, setNama] = useState('')
  const [deadline, setDeadline] = useState('')
  const [status, setStatus] = useState('Belum Dikerjakan')
  const [prioritas, setPrioritas] = useState('Sedang')
  const [estimasiJam, setEstimasiJam] = useState(2)
  const [errorMsg, setErrorMsg] = useState('')
  const [deskripsi, setDeskripsi] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [draftNotice, setDraftNotice] = useState('')

  const handleBuatDraf = async () => {
    setErrorMsg('')
    setDraftNotice('')
    setAiLoading(true)
    try {
      const res = await fetch(`${API_ORIGIN}/ai/draf-tugas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ deskripsi })
      })
      const data = await res.json()
      if (!res.ok) {
        setErrorMsg(Array.isArray(data.message) ? data.message.join(', ') : data.message || 'Gagal membuat draf AI')
        return
      }
      setKursus(data.mataKuliah)
      setNama(data.judul)
      setDeadline(data.deadline)
      setStatus(data.status)
      setPrioritas(data.prioritas)
      setEstimasiJam(data.estimasiJam)
      setDraftNotice('Draf AI terisi. Periksa semua kolom, lalu tekan Simpan jika sudah benar. Belum ada data yang disimpan.')
    } catch {
      setErrorMsg('Layanan AI tidak dapat dihubungi. Coba lagi nanti.')
    } finally {
      setAiLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const hasil = validasiFormTugas({
      kursus,
      nama,
      deadline,
      status,
      prioritas,
      estimasiJam
    })

    if (!hasil.valid) {
      setErrorMsg(hasil.errors.join(', '))
      return
    }

    setErrorMsg('')
    const berhasil = await onTambahTugas(hasil.data)
    if (!berhasil) return
    setKursus('')
    setNama('')
    setDeadline('')
    setStatus('Belum Dikerjakan')
    setPrioritas('Sedang')
    setEstimasiJam(2)
  }

  return (
    <div
      id="box-form-tambah"
      style={{
        marginBottom: '15px',
        border: '1px solid #bdc3c7',
        padding: '15px',
        borderRadius: '5px',
        backgroundColor: '#fafafa'
      }}
    >
      <h3>Tambah Tugas Baru</h3>
      <div className="ai-draft-box">
        <label htmlFor="input-deskripsi-ai">Deskripsi tugas untuk AI</label>
        <textarea
          id="input-deskripsi-ai"
          rows="3"
          maxLength="1000"
          placeholder="Contoh: Buat presentasi AI untuk Sistem Informasi, tenggat 2026-12-20"
          value={deskripsi}
          onChange={(e) => setDeskripsi(e.target.value)}
        />
        <button type="button" id="btn-draf-ai" disabled={aiLoading || deskripsi.trim().length < 10} onClick={handleBuatDraf}>
          {aiLoading ? 'Membuat draf...' : 'Buat Draf dengan AI'}
        </button>
        <p>Draf AI tidak tersimpan otomatis. Anda dapat mengubah semua kolom sebelum menekan Simpan.</p>
      </div>
      {draftNotice && <div className="auth-alert auth-success" role="status">{draftNotice}</div>}
      {errorMsg && (
        <div
          id="form-tugas-error"
          className="auth-alert auth-error"
          role="alert"
        >
          {errorMsg}
        </div>
      )}
      <form id="form-tambah-tugas" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="input-kursus">Mata Kuliah / Kursus</label>
          <input
            type="text"
            id="input-kursus"
            placeholder="Nama mata kuliah"
            value={kursus}
            onChange={(e) => setKursus(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="input-nama-tugas">Nama / Judul Tugas</label>
          <input
            type="text"
            id="input-nama-tugas"
            placeholder="Judul tugas"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="input-deadline">Batas Waktu</label>
          <input
            type="text"
            id="input-deadline"
            placeholder="Contoh: 2026-12-20"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="input-status">Status</label>
          <select
            id="input-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="Belum Dikerjakan">Belum Dikerjakan</option>
            <option value="Sedang Dikerjakan">Sedang Dikerjakan</option>
            <option value="Selesai">Selesai</option>
          </select>
        </div>
        <div>
          <label htmlFor="input-prioritas">Prioritas</label>
          <select
            id="input-prioritas"
            value={prioritas}
            onChange={(e) => setPrioritas(e.target.value)}
          >
            <option value="Rendah">Rendah</option>
            <option value="Sedang">Sedang</option>
            <option value="Tinggi">Tinggi</option>
          </select>
        </div>
        <div>
          <button type="submit">Simpan</button>
          <button type="button" id="btn-batal-tambah" onClick={onBatal}>
            Batal
          </button>
        </div>
      </form>
    </div>
  )
}

export default FormTugas
