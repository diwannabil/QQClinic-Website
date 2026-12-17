import { useEffect, useState } from "react";
import { api, formatDate } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { PageHeader, LoadingBlock, EmptyState, Modal, ConfirmDialog, Spinner } from "../../components/ui.jsx";

const empty = { name: "", email: "", password: "", nik: "", phone: "", birthDate: "", gender: "", bloodType: "", address: "" };

export default function AdminPatientsPage() {
  const toast = useToast();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = async () => {
    setLoading(true);
    try { const res = await api.get("/patients"); setPatients(res.data.patients || []); }
    catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []); // eslint-disable-line

  const filtered = patients.filter((p) => `${p.name} ${p.email} ${p.nik || ""} ${p.phone || ""}`.toLowerCase().includes(q.toLowerCase()));
  const openCreate = () => { setEditing(null); setForm(empty); setErrors({}); setOpen(true); };
  const openEdit = (p) => { setEditing(p); setForm({ name: p.name||"", email: p.email||"", password: "", nik: p.nik||"", phone: p.phone||"", birthDate: p.birth_date ? String(p.birth_date).slice(0,10) : "", gender: p.gender||"", bloodType: p.blood_type||"", address: p.address||"" }); setErrors({}); setOpen(true); };
  const onChange = (e) => { setForm((prev) => ({ ...prev, [e.target.name]: e.target.value })); setErrors((prev) => ({...prev, [e.target.name]: ""})); };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Nama wajib diisi.";
    if (!form.email.trim()) e.email = "Email wajib diisi.";
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) e.email = "Format email tidak valid.";
    if (!editing && !form.password) e.password = "Kata sandi wajib diisi untuk pasien baru.";
    if (form.password && form.password.length < 8) e.password = "Kata sandi minimal 8 karakter.";
    if (form.nik && !/^\d{16}$/.test(form.nik)) e.nik = "NIK harus 16 digit angka.";
    return e;
  };

  const save = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) return setErrors(errs);
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      if (editing) await api.put(`/patients/${editing.id}`, payload);
      else await api.post("/patients", payload);
      toast.success(editing ? "Data pasien diperbarui." : "Pasien berhasil ditambahkan.");
      setOpen(false); load();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const doDelete = async () => {
    if (!confirmDelete) return;
    setSaving(true);
    try { await api.del(`/patients/${confirmDelete.id}`); toast.success("Data pasien dihapus."); setConfirmDelete(null); load(); }
    catch (e) { toast.error(e.message); } finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader title="Data Pasien" description="Kelola data pasien klinik." action={<button className="btn btn-primary" onClick={openCreate}>+ Tambah Pasien</button>} />
      <div className="card"><div className="card-body">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input className="input-field sm:max-w-xs" placeholder="Cari nama / email / NIK..." value={q} onChange={(e) => setQ(e.target.value)} />
          <p className="text-sm text-ink-muted">{filtered.length} pasien</p>
        </div>
        {loading ? <LoadingBlock /> : filtered.length === 0 ? <EmptyState title="Data pasien tidak ditemukan" description="Tambah pasien baru atau ubah kata kunci pencarian." /> : (
          <div className="overflow-x-auto">
            <table className="table-base min-w-[980px]">
              <thead><tr><th>Nama</th><th>NIK</th><th>Email</th><th>Telepon</th><th>Tgl Lahir</th><th>JK</th><th>Aksi</th></tr></thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td className="font-medium text-ink">{p.name}</td>
                    <td>{p.nik || "-"}</td>
                    <td>{p.email}</td>
                    <td>{p.phone || "-"}</td>
                    <td>{p.birth_date ? formatDate(p.birth_date) : "-"}</td>
                    <td>{p.gender === "L" ? "Laki-laki" : p.gender === "P" ? "Perempuan" : "-"}</td>
                    <td><div className="flex gap-2"><button className="btn btn-secondary px-3 py-1.5 text-xs" onClick={() => openEdit(p)}>Edit</button><button className="btn px-3 py-1.5 text-xs bg-red-50 text-red-700 hover:bg-red-100" onClick={() => setConfirmDelete(p)}>Hapus</button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div></div>

      <Modal open={open} title={editing ? "Edit Data Pasien" : "Tambah Pasien"} onClose={() => setOpen(false)} wide
        footer={<><button className="btn btn-secondary" onClick={() => setOpen(false)} disabled={saving}>Batal</button><button className="btn btn-primary" onClick={save} disabled={saving}>{saving && <Spinner className="size-4"/>} Simpan</button></>}>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={save}>
          <div className="sm:col-span-2"><label className="form-label">Nama Lengkap *</label><input name="name" className="input-field" value={form.name} onChange={onChange} />{errors.name && <p className="form-error">{errors.name}</p>}</div>
          <div><label className="form-label">Email *</label><input name="email" type="email" className="input-field" value={form.email} onChange={onChange} />{errors.email && <p className="form-error">{errors.email}</p>}</div>
          <div><label className="form-label">{editing ? "Kata Sandi Baru (opsional)" : "Kata Sandi *"}</label><input name="password" type="password" className="input-field" value={form.password} onChange={onChange} placeholder={editing ? "Kosongkan jika tidak diubah" : "Minimal 8 karakter"} />{errors.password && <p className="form-error">{errors.password}</p>}</div>
          <div><label className="form-label">NIK</label><input name="nik" className="input-field" value={form.nik} onChange={onChange} maxLength={16} />{errors.nik && <p className="form-error">{errors.nik}</p>}</div>
          <div><label className="form-label">No. Telepon</label><input name="phone" className="input-field" value={form.phone} onChange={onChange} /></div>
          <div><label className="form-label">Tanggal Lahir</label><input name="birthDate" type="date" className="input-field" value={form.birthDate} onChange={onChange} /></div>
          <div><label className="form-label">Jenis Kelamin</label><select name="gender" className="input-field" value={form.gender} onChange={onChange}><option value="">Pilih</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></div>
          <div><label className="form-label">Golongan Darah</label><select name="bloodType" className="input-field" value={form.bloodType} onChange={onChange}><option value="">Pilih</option><option value="A">A</option><option value="B">B</option><option value="AB">AB</option><option value="O">O</option></select></div>
          <div className="sm:col-span-2"><label className="form-label">Alamat</label><textarea name="address" className="input-field min-h-20" value={form.address} onChange={onChange} /></div>
        </form>
      </Modal>

      <ConfirmDialog open={!!confirmDelete} title="Hapus Pasien" message={confirmDelete ? `Hapus data pasien ${confirmDelete.name}? Tindakan ini akan menghapus akun pasien terkait.` : ""} confirmLabel="Hapus" loading={saving} onClose={() => setConfirmDelete(null)} onConfirm={doDelete} />
    </div>
  );
}
