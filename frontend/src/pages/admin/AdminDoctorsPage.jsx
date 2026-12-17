import { useEffect, useState } from "react";
import { api } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { PageHeader, LoadingBlock, EmptyState, Modal, ConfirmDialog, Spinner } from "../../components/ui.jsx";

const empty = { name: "", email: "", password: "", sipNumber: "", specialty: "", roomName: "", phone: "" };

export default function AdminDoctorsPage() {
  const toast = useToast();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = async () => { setLoading(true); try { const res = await api.get("/doctors"); setDoctors(res.data.doctors || []); } catch(e){ toast.error(e.message);} finally { setLoading(false);} };
  useEffect(() => { load(); }, []); // eslint-disable-line
  const filtered = doctors.filter((d) => `${d.name} ${d.email} ${d.sip_number||""} ${d.specialty||""}`.toLowerCase().includes(q.toLowerCase()));

  const openCreate = () => { setEditing(null); setForm(empty); setErrors({}); setOpen(true); };
  const openEdit = (d) => { setEditing(d); setForm({ name:d.name||"", email:d.email||"", password:"", sipNumber:d.sip_number||"", specialty:d.specialty||"", roomName:d.room_name||"", phone:d.phone||"" }); setErrors({}); setOpen(true); };
  const onChange = (e) => { setForm((p) => ({...p, [e.target.name]: e.target.value})); setErrors((p)=>({...p,[e.target.name]:""})); };
  const validate = () => { const e={}; if(!form.name.trim()) e.name="Nama wajib diisi."; if(!form.email.trim()) e.email="Email wajib diisi."; else if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) e.email="Format email tidak valid."; if(!editing && !form.password) e.password="Kata sandi wajib diisi."; if(form.password && form.password.length<8) e.password="Kata sandi minimal 8 karakter."; if(!form.sipNumber.trim()) e.sipNumber="Nomor SIP wajib diisi."; return e; };

  const save = async (e) => { e.preventDefault(); const errs=validate(); if(Object.keys(errs).length) return setErrors(errs); setSaving(true); try { const payload={...form}; if(!payload.password) delete payload.password; if(editing) await api.put(`/doctors/${editing.id}`, payload); else await api.post('/doctors', payload); toast.success(editing?"Data dokter diperbarui.":"Dokter berhasil ditambahkan."); setOpen(false); load(); } catch(err){ toast.error(err.message);} finally{ setSaving(false);} };
  const doDelete = async () => { if(!confirmDelete) return; setSaving(true); try{ await api.del(`/doctors/${confirmDelete.id}`); toast.success('Data dokter dihapus.'); setConfirmDelete(null); load(); } catch(e){ toast.error(e.message);} finally{ setSaving(false);} };

  return (
    <div>
      <PageHeader title="Data Dokter" description="Kelola data dokter dan informasi praktik." action={<button className="btn btn-primary" onClick={openCreate}>+ Tambah Dokter</button>} />
      <div className="card"><div className="card-body">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input className="input-field sm:max-w-xs" placeholder="Cari dokter / SIP / spesialisasi..." value={q} onChange={(e) => setQ(e.target.value)} />
          <p className="text-sm text-ink-muted">{filtered.length} dokter</p>
        </div>
        {loading ? <LoadingBlock /> : filtered.length === 0 ? <EmptyState title="Data dokter tidak ditemukan" /> : (
          <div className="overflow-x-auto">
            <table className="table-base min-w-[900px]">
              <thead><tr><th>Nama</th><th>SIP</th><th>Spesialisasi</th><th>Ruang</th><th>Email</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>{filtered.map((d) => (
                <tr key={d.id}>
                  <td className="font-medium text-ink">{d.name}</td>
                  <td>{d.sip_number}</td>
                  <td>{d.specialty || '-'}</td>
                  <td>{d.room_name || '-'}</td>
                  <td>{d.email}</td>
                  <td><span className={`badge ${d.is_active ? 'badge-done' : 'badge-skipped'}`}>{d.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
                  <td><div className="flex gap-2"><button className="btn btn-secondary px-3 py-1.5 text-xs" onClick={() => openEdit(d)}>Edit</button><button className="btn px-3 py-1.5 text-xs bg-red-50 text-red-700 hover:bg-red-100" onClick={() => setConfirmDelete(d)}>Hapus</button></div></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div></div>

      <Modal open={open} title={editing ? "Edit Data Dokter" : "Tambah Dokter"} onClose={() => setOpen(false)} wide footer={<><button className="btn btn-secondary" onClick={() => setOpen(false)} disabled={saving}>Batal</button><button className="btn btn-primary" onClick={save} disabled={saving}>{saving && <Spinner className="size-4"/>} Simpan</button></>}>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={save}>
          <div className="sm:col-span-2"><label className="form-label">Nama Dokter *</label><input name="name" className="input-field" value={form.name} onChange={onChange}/>{errors.name && <p className="form-error">{errors.name}</p>}</div>
          <div><label className="form-label">Email *</label><input name="email" type="email" className="input-field" value={form.email} onChange={onChange}/>{errors.email && <p className="form-error">{errors.email}</p>}</div>
          <div><label className="form-label">{editing?"Kata Sandi Baru (opsional)":"Kata Sandi *"}</label><input name="password" type="password" className="input-field" value={form.password} onChange={onChange}/>{errors.password && <p className="form-error">{errors.password}</p>}</div>
          <div><label className="form-label">Nomor SIP *</label><input name="sipNumber" className="input-field" value={form.sipNumber} onChange={onChange}/>{errors.sipNumber && <p className="form-error">{errors.sipNumber}</p>}</div>
          <div><label className="form-label">Spesialisasi</label><input name="specialty" className="input-field" value={form.specialty} onChange={onChange} placeholder="Contoh: Dokter Umum"/></div>
          <div><label className="form-label">Ruang Praktik</label><input name="roomName" className="input-field" value={form.roomName} onChange={onChange} placeholder="Contoh: Poli 1"/></div>
          <div><label className="form-label">No. Telepon</label><input name="phone" className="input-field" value={form.phone} onChange={onChange}/></div>
        </form>
      </Modal>

      <ConfirmDialog open={!!confirmDelete} title="Hapus Dokter" message={confirmDelete ? `Hapus data dokter ${confirmDelete.name}?` : ""} confirmLabel="Hapus" loading={saving} onClose={() => setConfirmDelete(null)} onConfirm={doDelete} />
    </div>
  );
}
