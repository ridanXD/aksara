import { useState } from 'react'

function AuthSection({ apiOrigin, onLoginSuccess }) {
  const [mode, setMode] = useState('login')
  const [nama, setNama] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register'
      const payload =
        mode === 'login'
          ? { email: email.trim(), password }
          : { nama: nama.trim(), email: email.trim(), password }

      const res = await fetch(`${apiOrigin}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      const data = await res.json()

      if (!res.ok) {
        const msg = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message || 'Terjadi kesalahan autentikasi'
        setError(`${res.status}: ${msg}`)
        return
      }

      if (mode === 'register') {
        setSuccess('Registrasi berhasil! Silakan masuk menggunakan akun Anda.')
        setMode('login')
        setPassword('')
        return
      }

      onLoginSuccess(data.accessToken, data.user)
    } catch {
      setError('Gagal terhubung ke server backend')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="auth-section" className="auth-section">
      <h2>{mode === 'login' ? 'Masuk ke Aksara' : 'Daftar Akun Baru'}</h2>
      <p style={{ color: '#555', fontSize: '14px' }}>
        {mode === 'login'
          ? 'Silakan login untuk mengakses dan mengelola daftar tugas Anda.'
          : 'Buat akun baru. Password Anda akan di-hash menggunakan bcrypt.'}
      </p>

      <div className="auth-tabs">
        <button
          type="button"
          id="tab-login"
          className={mode === 'login' ? 'auth-tab active' : 'auth-tab'}
          onClick={() => {
            setMode('login')
            setError('')
            setSuccess('')
          }}
        >
          Masuk
        </button>
        <button
          type="button"
          id="tab-register"
          className={mode === 'register' ? 'auth-tab active' : 'auth-tab'}
          onClick={() => {
            setMode('register')
            setError('')
            setSuccess('')
          }}
        >
          Daftar
        </button>
      </div>

      {error && (
        <div id="auth-error" className="auth-alert auth-error">
          {error}
        </div>
      )}

      {success && (
        <div id="auth-success" className="auth-alert auth-success">
          {success}
        </div>
      )}

      <form id="auth-form" onSubmit={handleSubmit}>
        {mode === 'register' && (
          <div>
            <label htmlFor="auth-nama">Nama Lengkap</label>
            <input
              type="text"
              id="auth-nama"
              placeholder="Masukkan nama lengkap"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              required
            />
          </div>
        )}

        <div>
          <label htmlFor="auth-email">Email</label>
          <input
            type="email"
            id="auth-email"
            placeholder="nama@aksara.ac.id"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="auth-password">Password</label>
          <input
            type="password"
            id="auth-password"
            placeholder="Minimal 6 karakter"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <div>
          <button type="submit" id="btn-auth-submit" disabled={loading}>
            {loading
              ? 'Memproses...'
              : mode === 'login'
                ? 'Masuk'
                : 'Daftar Akun'}
          </button>
        </div>
      </form>

      {mode === 'login' && (
        <p style={{ marginTop: '12px', fontSize: '13px', color: '#596566' }}>
          Akun bawaan: <strong>ridan@aksara.ac.id</strong> / <strong>rahasia123</strong>
        </p>
      )}
    </section>
  )
}

export default AuthSection
