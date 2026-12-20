function Header({ user, onLogout }) {
  return (
    <header>
      <nav aria-label="Navigasi utama">
        <h1>Aksara</h1>
        <ul>
          <li><a href="#beranda">Beranda</a></li>
          <li><a href="#dashboard" aria-current="page">Dashboard</a></li>
          <li><a href="#kursus">Kursus</a></li>
          {user && (
            <li className="nav-user-item">
              <span className="user-badge">{user.nama}</span>
              <button
                type="button"
                id="btn-logout"
                className="btn-nav-logout"
                onClick={onLogout}
              >
                Keluar
              </button>
            </li>
          )}
        </ul>
      </nav>
    </header>
  )
}

export default Header
