import { useEffect, useState } from "react";
import { api, dayName, formatTime } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { PageHeader, LoadingBlock, EmptyState, Modal, ConfirmDialog, Spinner } from "../../components/ui.jsx";

const empty = { doctorId: "", dayOfWeek: "1", startTime: "08:00", endTime: "12:00", quota: 20, isAvailable: true };

export default function AdminSchedulesPage() {
  const toast = useToast();
  const [schedules, setSchedules] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [sRes, dRes] = await Promise.all([api.get("/schedules"), api.get("/doctors")]);
      setSchedules(sRes.data.schedules || []);
      setDoctors(dRes.data.doctors || []);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []); // eslint-disable-line

  const openCreate = () => { setEditing(null); setForm(empty); setErrors({}); setOpen(true); };
  const openEdit = (s) => { setEditing(s); setForm({ doctorId: s.doctor_id, dayOfWeek: String(s.day_of_week), startTime: String(s.start_time).slice(0,5), endTime: String(s.end_time).slice(0,5), quota: s.quota, isAvailable: s.is_available }); setErrors({}); setOpen(true); };
  const onChange = (e) => { const { name, value, type, checked } = e.target; setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value })); setErrors((p) => ({...p, [name]:""})); };

  const validate = () => {
    const e = {};
    if (!form.doctorId) e.doctorId = "Dokter wajib dipilih.";
    if (!form.dayOfWeek) e.dayOfWeek = "Hari wajib dipilih.";
    if (!form.startTime) e.startTime = "Jam mulai wajib diisi.";
    if (!form.endTime) e.endTime = "Jam selesai wajib diisi.";
    if (form.startTime && form.endTime && form.startTime >= form.endTime) e.endTime = "Jam selesai harus setelah jam mulai.";
    if (!form.quota || Number(form.quota) <= 0) e.quota = "Kuota harus lebih dari 0.";
    return e;
  };

  const save = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) return setErrors(errs);
    setSaving(true);
    try {
      const payload = { ...form, dayOfWeek: Number(form.dayOfWeek), quota: Number(form.quota) };
      if (editing) await api.put(`/schedules/${editing.id}`, payload);
      else await api.post("/schedules", payload);
      toast.success(editing ? "Jadwal berhasil diperbarui." : "Jadwal berhasil ditambahkan.");
      setOpen(false); load();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const doDelete = async () => {
    if (!confirmDelete) return;
    setSaving(true);
    try { await api.del(`/schedules/${confirmDelete.id}`); toast.success("Jadwal berhasil dihapus."); setConfirmDelete(null); load(); }
    catch (e) { toast.error(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader title="Kelola Jadwal Praktik" description="Atur jadwal praktik dokter, kuota, dan ketersediaan." action={<button className="btn btn-primary" onClick={openCreate}>+ Tambah Jadwal</button>} />
      <div className="card"><div className="card-body">
        {loading ? <LoadingBlock /> : schedules.length === 0 ? <EmptyState title="Belum ada jadwal" description="Tambahkan jadwal praktik dokter." action={<button className="btn btn-primary" onClick={openCreate}>Tambah Jadwal</button>} /> : (
          <div className="overflow-x-auto">
            <table className="table-base min-w-[900px]">
              <thead><tr><th>Dokter</th><th>Spesialisasi</th><th>Hari</th><th>Jam</th><th>Kuota</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                {schedules.map((s) => (
                  <tr key={s.id}>
                    <td className="font-medium text-ink">{s.doctor_name}</td>
                    <td>{s.specialty || "-"}</td>
                    <td>{dayName(s.day_of_week)}</td>
                    <td>{formatTime(s.start_time)} - {formatTime(s.end_time)}</td>
                    <td>{s.quota}</td>
                    <td><span className={`badge ${s.is_available ? "badge-done" : "badge-skipped"}`}>{s.is_available ? "Tersedia" : "Tutup"}</span></td>
                    <td><div className="flex gap-2"><button className="btn btn-secondary px-3 py-1.5 text-xs" onClick={() => openEdit(s)}>Edit</button><button className="btn px-3 py-1.5 text-xs bg-red-50 text-red-700 hover:bg-red-100" onClick={() => setConfirmDelete(s)}>Hapus</button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div></div>

      <Modal open={open} title={editing ? "Edit Jadwal Praktik" : "Tambah Jadwal Praktik"} onClose={() => setOpen(false)}
        footer={<><button className="btn btn-secondary" onClick={() => setOpen(false)} disabled={saving}>Batal</button><button className="btn btn-primary" onClick={save} disabled={saving}>{saving && <Spinner className="size-4"/>} Simpan</button></>}>
        <form className="space-y-4" onSubmit={save}>
          <div>
            <label className="form-label">Dokter *</label>
            <select name="doctorId" className="input-field" value={form.doctorId} onChange={onChange}>
              <option value="">Pilih dokter</option>
              {doctors.map((d) => <option key={d.id} value={d.id}>{d.name} - {d.specialty || "Umum"}</option>)}
            </select>
            {errors.doctorId && <p className="form-error">{errors.doctorId}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="form-label">Hari *</label>
              <select name="dayOfWeek" className="input-field" value={form.dayOfWeek} onChange={onChange}>
                {[1,2,3,4,5,6,7].map((d) => <option key={d} value={d}>{dayName(d)}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Kuota Pasien *</label>
              <input name="quota" type="number" min="1" className="input-field" value={form.quota} onChange={onChange} />
              {errors.quota && <p className="form-error">{errors.quota}</p>}
            </div>
            <div>
              <label className="form-label">Jam Mulai *</label>
              <input name="startTime" type="time" className="input-field" value={form.startTime} onChange={onChange} />
              {errors.startTime && <p className="form-error">{errors.startTime}</p>}
            </div>
            <div>
              <label className="form-label">Jam Selesai *</label>
              <input name="endTime" type="time" className="input-field" value={form.endTime} onChange={onChange} />
              {errors.endTime && <p className="form-error">{errors.endTime}</p>}
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-ink"><input type="checkbox" name="isAvailable" checked={form.isAvailable} onChange={onChange} className="size-4 rounded border-line text-brand-600" /> Jadwal tersedia untuk pendaftaran</label>
        </form>
      </Modal>

      <ConfirmDialog open={!!confirmDelete} title="Hapus Jadwal" message={confirmDelete ? `Hapus jadwal ${confirmDelete.doctor_name} (${dayName(confirmDelete.day_of_week)})?` : ""} confirmLabel="Hapus" loading={saving} onClose={() => setConfirmDelete(null)} onConfirm={doDelete} />
    </div>
  );
}
