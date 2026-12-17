import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { roleLabel } from "../api/client.js";

const navByRole = {
  patient: [
    { to: "/pasien", label: "Dashboard", end: true, icon: "home" },
    { to: "/pasien/jadwal", label: "Jadwal Dokter", icon: "calendar" },
    { to: "/pasien/daftar-antrean", label: "Daftar Antrean", icon: "plus" },
    { to: "/pasien/status-antrean", label: "Status Antrean", icon: "queue" },
  ],
  admin: [
    { to: "/admin", label: "Dashboard", end: true, icon: "home" },
    { to: "/admin/antrean", label: "Kelola Antrean", icon: "queue" },
    { to: "/admin/jadwal", label: "Jadwal Praktik", icon: "calendar" },
    { to: "/admin/pasien", label: "Data Pasien", icon: "users" },
    { to: "/admin/dokter", label: "Data Dokter", icon: "doctor" },
  ],
  doctor: [
    { to: "/dokter", label: "Antrean Pasien", end: true, icon: "queue" },
  ],
  super_admin: [
    { to: "/super-admin", label: "Dashboard", end: true, icon: "home" },
    { to: "/super-admin/pengguna", label: "Manajemen Pengguna", icon: "users" },
    { to: "/super-admin/hak-akses", label: "Hak Akses", icon: "shield" },
    { to: "/super-admin/konfigurasi", label: "Konfigurasi Sistem", icon: "settings" },
  ],
};

function Icon({ name }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
  switch (name) {
    case "home": return <svg {...common}><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>;
    case "calendar": return <svg {...common}><path d="M8 2v4M16 2v4M3 9h18"/><rect x="3" y="4" width="18" height="18" rx="2"/></svg>;
    case "plus": return <svg {...common}><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>;
    case "queue": return <svg {...common}><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>;
    case "users": return <svg {...common}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
    case "doctor": return <svg {...common}><path d="M3 10a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9H3v-9Z"/><path d="M8 8V6a4 4 0 1 1 8 0v2"/><path d="M12 13v4M10 15h4"/></svg>;
    case "shield": return <svg {...common}><path d="M12 3 20 6v6c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V6l8-3Z"/><path d="m9 12 2 2 4-5"/></svg>;
    case "settings": return <svg {...common}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 1-2.1-.08l-.16-.1a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.2a2 2 0 0 1-1 1.72l-.15.08a2 2 0 0 0-.73 2.74l.22.38a2 2 0 0 0 2.73.73l.16-.1a2 2 0 0 1 2.1-.08l.15.09a2 2 0 0 1 1 1.74V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 1 2.1.08l.16.1a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.72v-.2a2 2 0 0 1 1-1.72l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.16.1a2 2 0 0 1-2.1.08l-.15-.09a2 2 0 0 1-1-1.74V4a2 2 0 0 0-2-2Z"/><circle cx="12" cy="12" r="3"/></svg>;
    default: return <span className="size-[18px]" />;
  }
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navItems = navByRole[user?.role] || [];

  useEffect(() => { setMobileOpen(false); }, [navigate]);

  const handleLogout = async () => {
    await logout();
    toast.info("Anda telah keluar.");
    navigate("/login");
  };

  const SidebarContent = () => (
    <>
      <div className="flex items-center gap-3 px-4 py-5">
        <span className="grid size-10 place-items-center rounded-btn bg-brand-600 text-sm font-bold text-white">QQ</span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">QQ Clinic</p>
          <p className="truncate text-xs text-ink-muted">{roleLabel(user?.role)}</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-2" aria-label="Menu dashboard">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end}
            className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}
            onClick={() => setMobileOpen(false)}>
            <Icon name={item.icon} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-line p-4">
        <div className="mb-3 flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
            {(user?.name || "U").slice(0,1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink">{user?.name}</p>
            <p className="truncate text-xs text-ink-muted">{user?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="btn btn-secondary w-full justify-center">Keluar</button>
      </div>
    </>
  );

  return (
    <div className="min-h-dvh bg-surface text-ink">
      <div className="mx-auto flex max-w-[1600px]">
        <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 border-r border-line bg-white lg:flex lg:flex-col">
          <SidebarContent />
        </aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
            <aside className="relative flex h-full w-80 max-w-[85vw] flex-col border-r border-line bg-white">
              <SidebarContent />
            </aside>
          </div>
        )}

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
            <div className="flex items-center gap-3">
              <button className="inline-flex rounded-field border border-line p-2 text-ink-muted hover:bg-slate-50 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Buka menu">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
              </button>
              <div>
                <p className="text-sm font-semibold text-ink">{roleLabel(user?.role)}</p>
                <p className="text-xs text-ink-muted">QQ Clinic</p>
              </div>
            </div>
            <Link to="/" className="text-sm text-brand-700 hover:underline">Ke Beranda</Link>
          </header>
          <main className="p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
