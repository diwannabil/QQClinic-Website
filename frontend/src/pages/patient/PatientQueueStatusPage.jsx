import { useEffect, useState } from "react";
import { api, formatDate, formatTime, statusBadgeClass, statusLabel } from "../../api/client.js";
import { PageHeader, LoadingBlock, EmptyState } from "../../components/ui.jsx";

export default function PatientQueueStatusPage() {
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/queues/my-status");
      setQueues(res.data.queues || []);
    } catch {
      setQueues([]);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const active = queues.find((q) => ["menunggu", "dipanggil", "diperiksa", "dilewati"].includes(q.status));

  return (
    <div>
      <PageHeader title="Status Antrean" description="Pantau nomor antrean dan status pelayanan Anda." action={<button className="btn btn-secondary" onClick={load}>Refresh</button>} />

      {loading ? <LoadingBlock /> : queues.length === 0 ? (
        <div className="card"><div className="card-body"><EmptyState title="Belum ada antrean" description="Anda belum pernah mendaftar antrean." /></div></div>
      ) : (
        <div className="space-y-6">
          {active && (
            <div className="card border-brand-200">
              <div className="card-body">
                <p className="text-sm font-medium text-brand-700">Antrean Aktif</p>
                <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-5xl font-bold tracking-tight text-brand-700">{active.queue_number}</p>
                    <p className="mt-3 font-medium text-ink">{active.doctor_name} {active.specialty ? `(${active.specialty})` : ""}</p>
                    <p className="text-sm text-ink-muted">{formatDate(active.visit_date)} ? {formatTime(active.start_time)} - {formatTime(active.end_time)} ? {active.room_name || "Ruang praktik"}</p>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className={`badge ${statusBadgeClass(active.status)}`}>{statusLabel(active.status)}</span>
                    <p className="mt-2 text-xs text-ink-muted">Tunjukkan nomor ini saat dipanggil petugas.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-body">
              <h2 className="text-base font-semibold">Riwayat Antrean</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="table-base min-w-[760px]">
                  <thead><tr><th>No. Antrean</th><th>Tanggal</th><th>Dokter</th><th>Jam</th><th>Tipe</th><th>Status</th></tr></thead>
                  <tbody>
                    {queues.map((q) => (
                      <tr key={q.id}>
                        <td className="font-semibold text-brand-700">{q.queue_number}</td>
                        <td>{formatDate(q.visit_date)}</td>
                        <td>{q.doctor_name}</td>
                        <td>{formatTime(q.start_time)} - {formatTime(q.end_time)}</td>
                        <td>{q.queue_type === "walk_in" ? "Walk-in" : "Online"}</td>
                        <td><span className={`badge ${statusBadgeClass(q.status)}`}>{statusLabel(q.status)}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
