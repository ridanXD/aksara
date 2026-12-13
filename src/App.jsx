import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react'
import Header from './components/Header.jsx'
import AuthSection from './components/AuthSection.jsx'
import Footer from './components/Footer.jsx'
import './App.css'

const KursusSaatIni = lazy(() => import('./components/KursusSaatIni.jsx'))
const DaftarTugas = lazy(() => import('./components/DaftarTugas.jsx'))
const RingkasanKehadiran = lazy(() => import('./components/RingkasanKehadiran.jsx'))
const NilaiTerbaru = lazy(() => import('./components/NilaiTerbaru.jsx'))
const KutipanMotivasi = lazy(() => import('./components/KutipanMotivasi.jsx'))

const API_ORIGIN = 'http://localhost:3000'
const API_BASE = `${API_ORIGIN}/tugas`

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('aksara_token') || '')
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('aksara_user')
    if (!saved) return null
    try {
      return JSON.parse(saved)
    } catch {
      return null
    }
  })
  const [dataTugas, setDataTugas] = useState([])
  const [notif, setNotif] = useState('')
  const timerRef = useRef(null)

  const tampilkanNotif = useCallback((pesan) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }
    setNotif(pesan)
    timerRef.current = setTimeout(() => {
      setNotif('')
    }, 3000)
  }, [])

  const handleLogout = useCallback(() => {
    localStorage.removeItem('aksara_token')
    localStorage.removeItem('aksara_user')
    setToken('')
    setUser(null)
    setDataTugas([])
  }, [])

  const muatDataTugas = useCallback(async (activeToken) => {
    if (!activeToken) return
    try {
      const res = await fetch(API_BASE, {
        headers: {
          Authorization: `Bearer ${activeToken}`
        }
      })
      if (res.status === 401) {
        handleLogout()
        return
      }
      if (res.ok) {
        const data = await res.json()
        setDataTugas(data)
      }
    } catch {
      tampilkanNotif('Gagal menghubungkan ke backend NestJS')
    }
  }, [handleLogout, tampilkanNotif])

  useEffect(() => {
    if (token) {
      muatDataTugas(token)
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [token, muatDataTugas])

  const handleLoginSuccess = useCallback((accessToken, userData) => {
    localStorage.setItem('aksara_token', accessToken)
    localStorage.setItem('aksara_user', JSON.stringify(userData))
    setToken(accessToken)
    setUser(userData)
    tampilkanNotif(`Selamat datang, ${userData.nama}!`)
  }, [tampilkanNotif])

  const handleTambahTugas = useCallback(async (tugasBaru) => {
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(tugasBaru)
      })
      if (res.status === 401) {
        handleLogout()
        return false
      }
      if (!res.ok) {
        const errData = await res.json()
        const errMsg = Array.isArray(errData.message)
          ? errData.message.join(', ')
          : errData.message || 'Gagal menambahkan tugas'
        tampilkanNotif(`Error: ${errMsg}`)
        return false
      }
      const data = await res.json()
      setDataTugas((prev) => [...prev, data])
      tampilkanNotif('Tugas baru berhasil ditambahkan!')
      return true
    } catch {
      tampilkanNotif('Gagal mengirim data ke backend')
      return false
    }
  }, [token, handleLogout, tampilkanNotif])

  const handleUbahStatus = useCallback(async (id, statusBaru) => {
    try {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: statusBaru })
      })
      if (res.status === 401) {
        handleLogout()
        return
      }
      if (!res.ok) {
        tampilkanNotif('Gagal mengubah status tugas')
        return
      }
      const dataUpdated = await res.json()
      setDataTugas((prev) =>
        prev.map((t) => (t.id === id ? dataUpdated : t))
      )
      tampilkanNotif(`Status tugas diperbarui: ${statusBaru}`)
    } catch {
      tampilkanNotif('Gagal memperbarui status di backend')
    }
  }, [token, handleLogout, tampilkanNotif])

  const handleHapusTugas = useCallback(async (id) => {
    try {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      if (res.status === 401) {
        handleLogout()
        return
      }
      if (!res.ok) {
        tampilkanNotif('Gagal menghapus tugas dari backend')
        return
      }
      setDataTugas((prev) => prev.filter((t) => t.id !== id))
      tampilkanNotif('Tugas berhasil dihapus!')
    } catch {
      tampilkanNotif('Gagal menghapus tugas dari backend')
    }
  }, [token, handleLogout, tampilkanNotif])

  return (
    <div>
      <Header user={user} onLogout={handleLogout} />
      <main>
        <Suspense fallback={<p style={{ textAlign: 'center', padding: '20px' }}>Memuat halaman...</p>}>
          {!token ? (
            <AuthSection
              apiOrigin={API_ORIGIN}
              onLoginSuccess={handleLoginSuccess}
            />
          ) : (
            <>
              <KursusSaatIni />
              <DaftarTugas
                token={token}
                dataTugas={dataTugas}
                onTambahTugas={handleTambahTugas}
                onHapusTugas={handleHapusTugas}
                onUbahStatus={handleUbahStatus}
                notif={notif}
              />
              <RingkasanKehadiran />
              <NilaiTerbaru />
              <KutipanMotivasi />
            </>
          )}
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}

export default App
