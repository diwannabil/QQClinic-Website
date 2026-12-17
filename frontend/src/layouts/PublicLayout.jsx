import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { roleHome, roleLabel } from "../api/client.js";

export default function PublicLayout() {
  const { isAuthenticated, user, logout } = useAuth();
  return (
    <div className="min-h-dvh bg-surface text-ink">
      <a href="#konten" className="skip-link">Lewati ke konten utama</a>
      <header className="sticky top-0 z-30 border-b border-line/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-btn bg-brand-600 text-sm font-bold text-white shadow-sm">QQ</span>
            <div className="leading-tight">
              <p className="text-sm font-semibold text-ink">QQ Clinic</p>
              <p className="hidden text-xs text-ink-muted sm:block">Antrean & Manajemen Klinik</p>
            </div>
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
            <a href="/#beranda" className="nav-link">Beranda</a>
            <a href="/#layanan" className="nav-link">Layanan</a>
            <a href="/#jadwal" className="nav-link">Jadwal Dokter</a>
            <a href="/#alur" className="nav-link">Antrean</a>
          </nav>
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <Link to={roleHome(user.role)} className="btn btn-secondary hidden sm:inline-flex">Dashboard</Link>
                <button onClick={() => logout()} className="btn btn-ghost text-sm">Keluar</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost">Masuk</Link>
                <Link to="/register" className="btn btn-primary">Daftar</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main id="konten"><Outlet /></main>
      <footer className="border-t border-line bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-btn bg-brand-600 text-sm font-bold text-white">QQ</span>
              <span className="font-semibold">QQ Clinic</span>
            </div>
            <p className="mt-3 text-sm text-ink-muted">Sistem informasi antrean dan manajemen klinik berbasis web untuk pelayanan yang lebih tertib dan efisien.</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">Navigasi</p>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li><a href="/#layanan" className="hover:text-brand-700">Layanan</a></li>
              <li><a href="/#jadwal" className="hover:text-brand-700">Jadwal Dokter</a></li>
              <li><a href="/#alur" className="hover:text-brand-700">Cara Daftar Antrean</a></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">Kontak Klinik</p>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li>Tasikmalaya, Jawa Barat</li>
              <li>Senin ? Sabtu, 08.00 ? 17.00</li>
              <li>admin@qqclinic.test</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-line px-4 py-4 text-center text-xs text-ink-muted">? 2026 QQ Clinic. Sistem Informasi Antrean & Manajemen Klinik.</div>
      </footer>
    </div>
  );
}
