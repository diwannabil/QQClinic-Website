import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatDate, statusBadgeClass, statusLabel } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { PageHeader, StatCard, LoadingBlock, EmptyState, Spinner } from "../../components/ui.jsx";

export default function DoctorDashboard() {
  const toast = useToast();
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [queues, setQueues] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/queues/today?date=${encodeURIComponent(date)}`);
      setQueues(res.data.queues || []);
      setSummary(res.data.summary || {});
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [date]); // eslint-disable-line

  const setStatus = async (q, status) => {
    setActionLoading(q.id + status);
    try {
      await api.patch(`/queues/${q.id}/status`, { status });
      toast.success(`Status ${q.queue_number} diperbarui.`);
      load();
    } catch (e) { toast.error(e.message); }
    finally { setActionLoading(""); }
  };

  return (
    <div>
      <PageHeader title="Antrean Pasien" description="Lihat antrean hari ini dan mulai pemeriksaan pasien." action={<button className="btn btn-secondary" onClick={load}>Refresh</button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Antrean" value={summary.total ?? 0} hint={formatDate(date)} />
        <StatCard label="Menunggu" value={summary.menunggu ?? 0} hint="Belum dipanggil" tone="amber" />
        <StatCard label="Dipanggil/Diperiksa" value={(summary.dipanggil ?? 0) + (summary.diperiksa ?? 0)} hint="Perlu perhatian" tone="brand" />
        <StatCard label="Selesai" value={summary.selesai ?? 0} hint="Pemeriksaan selesai" tone="green" />
      </div>

      <div className="mt-6 card">
        <div className="card-body">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <label className="form-label" htmlFor="date">Tanggal</label>
              <input id="date" type="date" className="input-field sm:w-56" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <p className="text-sm text-ink-muted">{queues.length} antrean</p>
          </div>
          {loading ? <LoadingBlock /> : queues.length === 0 ? <EmptyState title="Tidak ada antrean" description="Belum ada pasien pada tanggal ini." /> : (
            <div className="overflow-x-auto">
              <table className="table-base min-w-[900px]">
                <thead><tr><th>No</th><th>Pasien</th><th>Keluhan/Info</th><th>Tipe</th><th>Status</th><th>Aksi</th></tr></thead>
                <tbody>
                  {queues.map((q) => (
                    <tr key={q.id}>
                      <td className="font-semibold text-brand-700">{q.queue_number}</td>
                      <td><div className="font-medium text-ink">{q.patient_name}</div><div className="text-xs text-ink-muted">{q.patient_phone || "-"}</div></td>
                      <td className="text-sm text-ink-muted">{q.specialty || "Umum"} ? {q.room_name || "-"}</td>
                      <td>{q.queue_type === "walk_in" ? "Walk-in" : "Online"}</td>
                      <td><span className={`badge ${statusBadgeClass(q.status)}`}>{statusLabel(q.status)}</span></td>
                      <td>
                        <div className="flex flex-wrap gap-2">
                          {q.status === "dipanggil" && (
                            <button className="btn btn-primary px-3 py-1.5 text-xs" disabled={!!actionLoading} onClick={() => setStatus(q, "diperiksa")}>
                              {actionLoading === q.id+"diperiksa" && <Spinner className="size-3" />} Mulai Periksa
                            </button>
                          )}
                          {q.status === "diperiksa" && (
                            <Link to={`/dokter/pemeriksaan/${q.id}`} className="btn btn-primary px-3 py-1.5 text-xs">Isi Pemeriksaan</Link>
                          )}
                          {q.status === "menunggu" && <span className="text-xs text-ink-muted">Menunggu dipanggil admin</span>}
                          {q.status === "selesai" && <span className="text-xs text-emerald-700">Selesai</span>}
                          {q.status === "dilewati" && <span className="text-xs text-amber-700">Dilewati</span>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
