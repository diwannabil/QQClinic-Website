import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, dayName, formatTime } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

const services = [
  { title: "Pendaftaran Online", desc: "Daftar antrean dari rumah tanpa perlu menunggu lama di klinik.", icon: "??" },
  { title: "Pemantauan Antrean", desc: "Pantau nomor dan status antrean Anda secara real-time.", icon: "??" },
  { title: "Jadwal Dokter", desc: "Lihat jadwal praktik dokter dan pilih waktu kunjungan yang sesuai.", icon: "??" },
  { title: "Rekam Medis Digital", desc: "Dokter mencatat hasil pemeriksaan secara rapi dan terstruktur.", icon: "??" },
];

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const [schedules, setSchedules] = useState([]);
  const [loadingSchedules, setLoadingSchedules] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/schedules", { auth: false });
        setSchedules((res.data.schedules || []).slice(0, 8));
      } catch {
        setSchedules([]);
      } finally {
        setLoadingSchedules(false);
      }
    })();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section id="beranda" className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-white to-surface">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div>
            <span className="inline-flex items-center rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">Sistem Informasi Klinik Digital</span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-5xl">
              Layanan klinik lebih tertib, <span className="text-brand-600">tanpa antre panjang.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base text-ink-muted">
              QQ Clinic membantu pasien mendaftar antrean secara online, memantau status pelayanan, dan memudahkan klinik mengelola operasional harian secara terintegrasi.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to={isAuthenticated ? (user?.role === "patient" ? "/pasien/daftar-antrean" : "/login") : "/register"} className="btn btn-primary px-5 py-3">
                Daftar Antrean
              </Link>
              <a href="#jadwal" className="btn btn-secondary px-5 py-3">Lihat Jadwal Dokter</a>
            </div>
            <div className="mt-8 flex flex-wrap gap-6 text-sm text-ink-muted">
              <div><span className="block text-lg font-semibold text-ink">4 Peran</span>Pasien, Admin, Dokter, Super Admin</div>
              <div><span className="block text-lg font-semibold text-ink">Real-time</span>Pemantauan status antrean</div>
              <div><span className="block text-lg font-semibold text-ink">Aman</span>JWT + RBAC + Audit Log</div>
            </div>
          </div>
          <div className="relative">
            <div className="card overflow-hidden">
              <div className="bg-brand-600 px-6 py-5 text-white">
                <p className="text-sm text-brand-100">Antrean Hari Ini</p>
                <p className="mt-1 text-2xl font-semibold">QQ Clinic</p>
              </div>
              <div className="card-body space-y-4">
                {[
                  { no: "A-001", name: "Pasien Umum", status: "Selesai", cls: "badge-done" },
                  { no: "A-002", name: "Pemeriksaan", status: "Diperiksa", cls: "badge-examining" },
                  { no: "A-003", name: "Pasien Umum", status: "Dipanggil", cls: "badge-called" },
                  { no: "A-004", name: "Pasien Umum", status: "Menunggu", cls: "badge-waiting" },
                ].map((q) => (
                  <div key={q.no} className="flex items-center justify-between gap-3 rounded-field border border-line px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-field bg-brand-50 text-sm font-bold text-brand-700">{q.no}</span>
                      <div>
                        <p className="text-sm font-medium text-ink">{q.no}</p>
                        <p className="text-xs text-ink-muted">{q.name}</p>
                      </div>
                    </div>
                    <span className={`badge ${q.cls}`}>{q.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="layanan" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-brand-700">Layanan Kami</p>
          <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">Pelayanan klinik yang lebih mudah</h2>
          <p className="mt-3 text-sm text-ink-muted">Satu platform untuk pasien, petugas, dokter, dan pengelola sistem.</p>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <div key={s.title} className="card">
              <div className="card-body">
                <div className="grid size-11 place-items-center rounded-field bg-brand-50 text-xl">{s.icon}</div>
                <h3 className="mt-4 text-base font-semibold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm text-ink-muted">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Schedule */}
      <section id="jadwal" className="border-y border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-brand-700">Jadwal Praktik Dokter</p>
              <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">Temukan jadwal yang sesuai</h2>
              <p className="mt-3 text-sm text-ink-muted">Lihat ketersediaan dokter sebelum mendaftar antrean.</p>
            </div>
            <Link to="/register" className="btn btn-secondary">Daftar untuk Ambil Antrean</Link>
          </div>
          <div className="mt-8 overflow-x-auto card">
            <table className="table-base min-w-[720px]">
              <thead>
                <tr>
                  <th>Dokter</th>
                  <th>Spesialisasi</th>
                  <th>Hari</th>
                  <th>Jam Praktik</th>
                  <th>Kuota</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {loadingSchedules ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-ink-muted">Memuat jadwal...</td></tr>
                ) : schedules.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-ink-muted">Jadwal belum tersedia. Silakan login sebagai admin untuk menambahkan jadwal.</td></tr>
                ) : schedules.map((s) => (
                  <tr key={s.id}>
                    <td className="font-medium">{s.doctor_name}</td>
                    <td>{s.specialty || "-"}</td>
                    <td>{dayName(s.day_of_week)}</td>
                    <td>{formatTime(s.start_time)} - {formatTime(s.end_time)}</td>
                    <td>{s.quota} pasien</td>
                    <td>
                      <span className={`badge ${s.is_available ? "badge-done" : "badge-skipped"}`}>
                        {s.is_available ? "Tersedia" : "Tutup"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Flow */}
      <section id="alur" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-brand-700">Cara Daftar Antrean</p>
          <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">Mudah dalam 3 langkah</h2>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            { step: "1", title: "Buat Akun / Login", desc: "Daftar sebagai pasien atau masuk ke akun Anda." },
            { step: "2", title: "Pilih Jadwal Dokter", desc: "Pilih dokter, tanggal kunjungan, dan konfirmasi pendaftaran." },
            { step: "3", title: "Pantau Status Antrean", desc: "Dapatkan nomor antrean dan pantau status pelayanan secara online." },
          ].map((item) => (
            <div key={item.step} className="card">
              <div className="card-body">
                <div className="grid size-10 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">{item.step}</div>
                <h3 className="mt-4 text-base font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm text-ink-muted">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-card border border-brand-200 bg-brand-50 px-6 py-8 text-center">
          <h3 className="text-xl font-semibold text-ink">Siap menggunakan layanan QQ Clinic?</h3>
          <p className="mt-2 text-sm text-ink-muted">Daftar sekarang dan ambil nomor antrean Anda secara online.</p>
          <div className="mt-5 flex justify-center gap-3">
            <Link to="/register" className="btn btn-primary">Daftar Sekarang</Link>
            <Link to="/login" className="btn btn-secondary">Masuk</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
