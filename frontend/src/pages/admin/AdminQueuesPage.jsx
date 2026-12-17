import { useEffect, useMemo, useState } from "react";
import { api, formatDate, statusBadgeClass, statusLabel } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { PageHeader, LoadingBlock, EmptyState, ConfirmDialog, Modal, Spinner } from "../../components/ui.jsx";

export default function AdminQueuesPage() {
  const toast = useToast();
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [queues, setQueues] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [confirm, setConfirm] = useState(null); // {type, queue}
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [patients, setPatients] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [walkIn, setWalkIn] = useState({ patientId: "", scheduleId: "", visitDate: today });
  const [walkInErrors, setWalkInErrors] = useState({});
  const [savingWalkIn, setSavingWalkIn] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/queues/today?date=${encodeURIComponent(date)}`);
      setQueues(res.data.queues || []);
      setSummary(res.data.summary || {});
    } catch (e) {
      toast.error(e.message || "Gagal memuat antrean.");
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [date]); // eslint-disable-line

  const loadWalkInOptions = async () => {
    try {
      const [pRes, sRes] = await Promise.all([api.get("/patients"), api.get("/schedules")]);
      setPatients(pRes.data.patients || []);
      setSchedules((sRes.data.schedules || []).filter((s) => s.is_available));
    } catch (e) { toast.error("Gagal memuat data pasien/jadwal."); }
  };

  const openWalkIn = () => { setWalkIn({ patientId: "", scheduleId: "", visitDate: date }); setWalkInErrors({}); setWalkInOpen(true); loadWalkInOptions(); };

  const filteredSchedules = useMemo(() => {
    if (!walkIn.visitDate) return schedules;
    const d = new Date(`${walkIn.visitDate}T00:00:00`);
    const dow = d.getDay() === 0 ? 7 : d.getDay();
    return schedules.filter((s) => Number(s.day_of_week) === dow);
  }, [schedules, walkIn.visitDate]);

  const doAction = async (queue, type) => {
    setActionLoading(queue.id + type);
    try {
      if (type === "call") await api.patch(`/queues/${queue.id}/call`);
      else await api.patch(`/queues/${queue.id}/status`, { status: type });
      toast.success(type === "call" ? `Antrean ${queue.queue_number} dipanggil.` : `Status antrean ${queue.queue_number} diperbarui.`);
      await load();
    } catch (e) { toast.error(e.message); }
    finally { setActionLoading(""); setConfirm(null); }
  };

  const submitWalkIn = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!walkIn.patientId) errs.patientId = "Pasien wajib dipilih.";
    if (!walkIn.scheduleId) errs.scheduleId = "Jadwal wajib dipilih.";
    if (!walkIn.visitDate) errs.visitDate = "Tanggal wajib diisi.";
    setWalkInErrors(errs);
    if (Object.keys(errs).length) return;
    setSavingWalkIn(true);
    try {
      const res = await api.post("/queues", { ...walkIn, queueType: "walk_in" });
      toast.success(res.message || "Antrean walk-in berhasil dibuat.");
      setWalkInOpen(false);
      await load();
    } catch (e) { toast.error(e.message); }
    finally { setSavingWalkIn(false); }
  };

  return (
    <div>
      <PageHeader title="Kelola Antrean" description="Pantau, panggil, dan perbarui status antrean pasien." action={<button className="btn btn-primary" onClick={openWalkIn}>+ Daftar Walk-in</button>} />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <label className="form-label" htmlFor="date">Tanggal</label>
          <input id="date" type="date" className="input-field sm:w-56" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          {[ ["Total", summary.total], ["Menunggu", summary.menunggu], ["Dipanggil", summary.dipanggil], ["Diperiksa", summary.diperiksa], ["Selesai", summary.selesai] ].map(([l,v]) => (
            <span key={l} className="rounded-field border border-line bg-white px-3 py-2"><span className="text-ink-muted">{l}: </span><span className="font-semibold text-ink">{v ?? 0}</span></span>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          {loading ? <LoadingBlock /> : queues.length === 0 ? <EmptyState title="Belum ada antrean" description="Tidak ada antrean pada tanggal ini." /> : (
            <div className="overflow-x-auto">
              <table className="table-base min-w-[980px]">
                <thead><tr><th>No. Antrean</th><th>Pasien</th><th>Dokter</th><th>Jadwal</th><th>Tipe</th><th>Status</th><th>Aksi</th></tr></thead>
                <tbody>
                  {queues.map((q) => (
                    <tr key={q.id}>
                      <td className="font-semibold text-brand-700">{q.queue_number}</td>
                      <td><div className="font-medium text-ink">{q.patient_name}</div><div className="text-xs text-ink-muted">{q.patient_phone || "-"}</div></td>
                      <td>{q.doctor_name}</td>
                      <td className="text-xs text-ink-muted">{formatDate(q.visit_date)}</td>
                      <td>{q.queue_type === "walk_in" ? "Walk-in" : "Online"}</td>
                      <td><span className={`badge ${statusBadgeClass(q.status)}`}>{statusLabel(q.status)}</span></td>
                      <td>
                        <div className="flex flex-wrap gap-2">
                          {(q.status === "menunggu" || q.status === "dilewati") && (
                            <button className="btn btn-primary px-3 py-1.5 text-xs" disabled={!!actionLoading} onClick={() => doAction(q, "call")}>{actionLoading===q.id+"call"?<Spinner className="size-3"/>:null} Panggil</button>
                          )}
                          {q.status === "dipanggil" && (
                            <>
                              <button className="btn btn-primary px-3 py-1.5 text-xs" disabled={!!actionLoading} onClick={() => doAction(q, "call")}>Panggil Ulang</button>
                              <button className="btn btn-secondary px-3 py-1.5 text-xs" disabled={!!actionLoading} onClick={() => doAction(q, "diperiksa")}>Masuk Ruang</button>
                              <button className="btn px-3 py-1.5 text-xs bg-amber-50 text-amber-700 hover:bg-amber-100" disabled={!!actionLoading} onClick={() => setConfirm({ type: "dilewati", queue: q })}>Lewati</button>
                            </>
                          )}
                          {q.status === "diperiksa" && <span className="text-xs text-ink-muted">Sedang diperiksa dokter</span>}
                          {q.status === "selesai" && <span className="text-xs text-emerald-700">Selesai</span>}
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

      <ConfirmDialog
        open={!!confirm}
        title="Lewati Antrean"
        message={confirm ? `Anda yakin ingin melewati antrean ${confirm.queue.queue_number} (${confirm.queue.patient_name})? Pasien dapat dipanggil kembali nanti.` : ""}
        confirmLabel="Ya, Lewati"
        tone="danger"
        loading={!!actionLoading}
        onClose={() => setConfirm(null)}
        onConfirm={() => doAction(confirm.queue, confirm.type)}
      />

      <Modal open={walkInOpen} title="Pendaftaran Antrean Walk-in" onClose={() => setWalkInOpen(false)}
        footer={<><button className="btn btn-secondary" onClick={() => setWalkInOpen(false)} disabled={savingWalkIn}>Batal</button><button className="btn btn-primary" onClick={submitWalkIn} disabled={savingWalkIn}>{savingWalkIn && <Spinner className="size-4"/>} Simpan Antrean</button></>}>
        <form className="space-y-4" onSubmit={submitWalkIn}>
          <div>
            <label className="form-label">Tanggal Kunjungan *</label>
            <input type="date" className="input-field" value={walkIn.visitDate} onChange={(e) => setWalkIn((p) => ({...p, visitDate: e.target.value, scheduleId: ""}))} />
            {walkInErrors.visitDate && <p className="form-error">{walkInErrors.visitDate}</p>}
          </div>
          <div>
            <label className="form-label">Pasien *</label>
            <select className="input-field" value={walkIn.patientId} onChange={(e) => setWalkIn((p) => ({...p, patientId: e.target.value}))}>
              <option value="">Pilih pasien</option>
              {patients.map((p) => <option key={p.id} value={p.id}>{p.name} - {p.nik || p.email}</option>)}
            </select>
            {walkInErrors.patientId && <p className="form-error">{walkInErrors.patientId}</p>}
          </div>
          <div>
            <label className="form-label">Jadwal Dokter *</label>
            <select className="input-field" value={walkIn.scheduleId} onChange={(e) => setWalkIn((p) => ({...p, scheduleId: e.target.value}))}>
              <option value="">Pilih jadwal</option>
              {filteredSchedules.map((s) => <option key={s.id} value={s.id}>{s.doctor_name} ({s.specialty || "Umum"}) {String(s.start_time).slice(0,5)}-{String(s.end_time).slice(0,5)}</option>)}
            </select>
            {walkInErrors.scheduleId && <p className="form-error">{walkInErrors.scheduleId}</p>}
          </div>
        </form>
      </Modal>
    </div>
  );
}
