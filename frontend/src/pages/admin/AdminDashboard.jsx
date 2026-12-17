import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatTime, statusBadgeClass, statusLabel } from "../../api/client.js";
import { PageHeader, StatCard, LoadingBlock } from "../../components/ui.jsx";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { const res = await api.get("/dashboard"); setData(res.data); }
      catch { setData(null); }
      finally { setLoading(false); }
    })();
  }, []);

  const q = data?.todayQueues || {};
  return (
    <div>
      <PageHeader title="Dashboard Admin" description="Ringkasan operasional klinik hari ini." action={<Link to="/admin/antrean" className="btn btn-primary">Kelola Antrean</Link>} />
      {loading ? <LoadingBlock /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Antrean Hari Ini" value={q.total ?? 0} hint="Total pendaftaran hari ini" tone="brand" />
            <StatCard label="Menunggu" value={q.menunggu ?? 0} hint="Belum dipanggil" tone="amber" />
            <StatCard label="Selesai" value={q.selesai ?? 0} hint="Pelayanan selesai" tone="green" />
            <StatCard label="Pasien Terdaftar" value={data?.totalPatients ?? 0} hint={`Dokter aktif: ${data?.totalDoctors ?? 0}`} tone="slate" />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <div className="card">
              <div className="card-body">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-base font-semibold">Antrean Hari Ini</h2>
                  <Link to="/admin/antrean" className="text-sm font-medium text-brand-700 hover:underline">Lihat semua</Link>
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="table-base min-w-[560px]">
                    <thead><tr><th>No</th><th>Pasien</th><th>Dokter</th><th>Status</th></tr></thead>
                    <tbody>
                      {(data?.recentQueues || []).length === 0 ? (
                        <tr><td colSpan={4} className="py-8 text-center text-sm text-ink-muted">Belum ada antrean hari ini.</td></tr>
                      ) : (data?.recentQueues || []).map((r) => (
                        <tr key={r.id}>
                          <td className="font-semibold text-brand-700">{r.queue_number}</td>
                          <td>{r.patient_name}</td>
                          <td>{r.doctor_name}</td>
                          <td><span className={`badge ${statusBadgeClass(r.status)}`}>{statusLabel(r.status)}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-body">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-base font-semibold">Jadwal Praktik Hari Ini</h2>
                  <Link to="/admin/jadwal" className="text-sm font-medium text-brand-700 hover:underline">Kelola jadwal</Link>
                </div>
                <div className="mt-4 space-y-3">
                  {(data?.todaySchedules || []).length === 0 ? (
                    <p className="py-6 text-center text-sm text-ink-muted">Tidak ada jadwal praktik hari ini.</p>
                  ) : (data.todaySchedules || []).map((s) => (
                    <div key={s.id} className="flex items-center justify-between gap-3 rounded-field border border-line px-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-ink">{s.doctor_name}</p>
                        <p className="text-xs text-ink-muted">{s.specialty || "Umum"} ? {s.room_name || "-"} ? {formatTime(s.start_time)}-{formatTime(s.end_time)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-ink-muted">Kuota</p>
                        <p className="text-sm font-semibold text-ink">{s.registered}/{s.quota}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
