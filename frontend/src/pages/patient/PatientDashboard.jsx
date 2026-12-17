import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatDate, formatTime, statusBadgeClass, statusLabel } from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { PageHeader, StatCard, LoadingBlock, EmptyState } from "../../components/ui.jsx";

export default function PatientDashboard() {
  const { user } = useAuth();
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/queues/my-status");
        setQueues(res.data.queues || []);
      } catch {
        setQueues([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const active = queues.find((q) => ["menunggu", "dipanggil", "diperiksa"].includes(q.status));
  const lastDone = queues.find((q) => q.status === "selesai");

  return (
    <div>
      <PageHeader
        title={`Halo, ${user?.name?.split(" ")[0] || "Pasien"}`}
        description="Pantau antrean Anda, lihat jadwal dokter, dan daftar kunjungan baru dari dashboard pasien."
        action={<Link to="/pasien/daftar-antrean" className="btn btn-primary">Daftar Antrean</Link>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Antrean Aktif" value={active ? active.queue_number : "-"} hint={active ? statusLabel(active.status) : "Tidak ada antrean aktif"} tone="brand" />
        <StatCard label="Status Terakhir" value={active ? statusLabel(active.status) : (lastDone ? "Selesai" : "-")} hint={active ? formatDate(active.visit_date) : "Perbarui dengan mendaftar antrean"} tone="amber" />
        <StatCard label="Total Riwayat" value={queues.length} hint="Kunjungan tercatat" tone="slate" />
        <StatCard label="Aksi Cepat" value="Jadwal" hint="Lihat jadwal praktik dokter" tone="green" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="card">
          <div className="card-body">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">Antrean Aktif</h2>
                <p className="text-sm text-ink-muted">Status antrean terbaru Anda.</p>
              </div>
              <Link to="/pasien/status-antrean" className="text-sm font-medium text-brand-700 hover:underline">Lihat semua</Link>
            </div>
            {loading ? <LoadingBlock /> : !active ? (
              <EmptyState title="Belum ada antrean aktif" description="Ambil nomor antrean untuk kunjungan Anda berikutnya." action={<Link to="/pasien/daftar-antrean" className="btn btn-primary">Daftar Antrean</Link>} />
            ) : (
              <div className="mt-5 rounded-card border border-brand-200 bg-brand-50 p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-ink-muted">Nomor Antrean</p>
                    <p className="mt-1 text-4xl font-bold tracking-tight text-brand-700">{active.queue_number}</p>
                    <p className="mt-3 text-sm font-medium text-ink">{active.doctor_name}</p>
                    <p className="text-sm text-ink-muted">{active.specialty || "Poli Umum"} ? {formatDate(active.visit_date)}</p>
                    <p className="text-sm text-ink-muted">Jam praktik: {formatTime(active.start_time)} - {formatTime(active.end_time)}</p>
                  </div>
                  <span className={`badge ${statusBadgeClass(active.status)}`}>{statusLabel(active.status)}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <h2 className="text-base font-semibold">Akses Cepat</h2>
            <p className="text-sm text-ink-muted">Menu yang sering digunakan pasien.</p>
            <div className="mt-5 grid gap-3">
              <Link to="/pasien/jadwal" className="flex items-center justify-between rounded-field border border-line px-4 py-4 hover:bg-slate-50">
                <div><p className="text-sm font-medium text-ink">Lihat Jadwal Dokter</p><p className="text-xs text-ink-muted">Cek dokter dan jam praktik tersedia.</p></div>
                <span className="text-brand-700">?</span>
              </Link>
              <Link to="/pasien/daftar-antrean" className="flex items-center justify-between rounded-field border border-line px-4 py-4 hover:bg-slate-50">
                <div><p className="text-sm font-medium text-ink">Daftar Antrean</p><p className="text-xs text-ink-muted">Ambil nomor antrean kunjungan.</p></div>
                <span className="text-brand-700">?</span>
              </Link>
              <Link to="/pasien/status-antrean" className="flex items-center justify-between rounded-field border border-line px-4 py-4 hover:bg-slate-50">
                <div><p className="text-sm font-medium text-ink">Status Antrean</p><p className="text-xs text-ink-muted">Pantau progres pelayanan Anda.</p></div>
                <span className="text-brand-700">?</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
