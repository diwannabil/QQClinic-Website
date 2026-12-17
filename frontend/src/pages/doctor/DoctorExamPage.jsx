import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, formatDate, statusBadgeClass, statusLabel } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { PageHeader, LoadingBlock, Spinner, EmptyState } from "../../components/ui.jsx";

export default function DoctorExamPage() {
  const { queueId } = useParams();
  const toast = useToast();
  const navigate = useNavigate();
  const [queue, setQueue] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    bloodPressure: "", heartRate: "", temperature: "", respiratoryRate: "", weightKg: "", heightCm: "",
    complaints: "", physicalExam: "", diagnosis: "", prescription: "", notes: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const qRes = await api.get(`/queues/${queueId}`);
        const q = qRes.data.queue;
        setQueue(q);
        const hRes = await api.get(`/medical-records/patient/${q.patient_id}`);
        setHistory((hRes.data.records || []).filter((r) => r.queue_id !== queueId));
      } catch (e) {
        toast.error(e.message || "Gagal memuat data pemeriksaan.");
      } finally { setLoading(false); }
    })();
  }, [queueId]); // eslint-disable-line

  const onChange = (e) => { setForm((p) => ({ ...p, [e.target.name]: e.target.value })); setErrors((p) => ({ ...p, [e.target.name]: "" })); };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.complaints.trim()) errs.complaints = "Keluhan utama wajib diisi.";
    if (!form.diagnosis.trim()) errs.diagnosis = "Diagnosis wajib diisi.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      await api.post("/medical-records", {
        queueId,
        vitalSigns: {
          blood_pressure: form.bloodPressure || null,
          heart_rate: form.heartRate ? Number(form.heartRate) : null,
          temperature: form.temperature ? Number(form.temperature) : null,
          respiratory_rate: form.respiratoryRate ? Number(form.respiratoryRate) : null,
          weight_kg: form.weightKg ? Number(form.weightKg) : null,
          height_cm: form.heightCm ? Number(form.heightCm) : null,
        },
        complaints: form.complaints,
        physicalExam: form.physicalExam,
        diagnosis: form.diagnosis,
        prescription: form.prescription,
        notes: form.notes,
      });
      toast.success("Hasil pemeriksaan disimpan. Antrean selesai.");
      navigate("/dokter");
    } catch (e) { toast.error(e.message); }
    finally { setSaving(false); }
  };

  if (loading) return <LoadingBlock label="Memuat data pemeriksaan..." />;
  if (!queue) return <EmptyState title="Data antrean tidak ditemukan" />;

  return (
    <div>
      <PageHeader title="Pemeriksaan Pasien" description="Catat hasil pemeriksaan dan selesaikan antrean pasien." action={<button className="btn btn-secondary" onClick={() => navigate("/dokter")}>Kembali</button>} />
      <div className="grid gap-6 xl:grid-cols-[.9fr_1.1fr]">
        <div className="space-y-6">
          <div className="card">
            <div className="card-body">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-ink-muted">Nomor Antrean</p>
                  <p className="text-3xl font-bold text-brand-700">{queue.queue_number}</p>
                </div>
                <span className={`badge ${statusBadgeClass(queue.status)}`}>{statusLabel(queue.status)}</span>
              </div>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between gap-3"><span className="text-ink-muted">Nama Pasien</span><span className="font-medium text-ink">{queue.patient_name}</span></div>
                <div className="flex justify-between gap-3"><span className="text-ink-muted">NIK</span><span className="font-medium text-ink">{queue.nik || "-"}</span></div>
                <div className="flex justify-between gap-3"><span className="text-ink-muted">Telepon</span><span className="font-medium text-ink">{queue.patient_phone || "-"}</span></div>
                <div className="flex justify-between gap-3"><span className="text-ink-muted">Tanggal</span><span className="font-medium text-ink">{formatDate(queue.visit_date)}</span></div>
                <div className="flex justify-between gap-3"><span className="text-ink-muted">Dokter</span><span className="font-medium text-ink">{queue.doctor_name}</span></div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <h2 className="text-base font-semibold">Riwayat Pemeriksaan</h2>
              <p className="text-sm text-ink-muted">Catatan pemeriksaan pasien sebelumnya.</p>
              <div className="mt-4 space-y-3">
                {history.length === 0 ? <p className="text-sm text-ink-muted">Belum ada riwayat pemeriksaan.</p> : history.slice(0,5).map((r) => (
                  <div key={r.id} className="rounded-field border border-line p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-ink">{formatDate(r.created_at)}</p>
                      <span className="text-xs text-ink-muted">{r.diagnosis || "-"}</span>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">Keluhan: {r.complaints || "-"}</p>
                    <p className="mt-1 text-xs text-ink-muted">Resep: {r.prescription || "-"}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <h2 className="text-base font-semibold">Form Pemeriksaan</h2>
            <p className="text-sm text-ink-muted">Isi hasil pemeriksaan pasien. Setelah disimpan, status antrean otomatis menjadi Selesai.</p>
            <form className="mt-5 space-y-4" onSubmit={submit}>
              <div>
                <p className="form-label">Tanda Vital</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input name="bloodPressure" className="input-field" placeholder="Tekanan darah (mis. 120/80)" value={form.bloodPressure} onChange={onChange} />
                  <input name="heartRate" className="input-field" placeholder="Nadi (x/menit)" value={form.heartRate} onChange={onChange} />
                  <input name="temperature" className="input-field" placeholder="Suhu (?C)" value={form.temperature} onChange={onChange} />
                  <input name="respiratoryRate" className="input-field" placeholder="Pernapasan (x/menit)" value={form.respiratoryRate} onChange={onChange} />
                  <input name="weightKg" className="input-field" placeholder="Berat badan (kg)" value={form.weightKg} onChange={onChange} />
                  <input name="heightCm" className="input-field" placeholder="Tinggi badan (cm)" value={form.heightCm} onChange={onChange} />
                </div>
              </div>
              <div>
                <label className="form-label" htmlFor="complaints">Keluhan Utama *</label>
                <textarea id="complaints" name="complaints" className="input-field min-h-24" value={form.complaints} onChange={onChange} placeholder="Keluhan yang disampaikan pasien" />
                {errors.complaints && <p className="form-error">{errors.complaints}</p>}
              </div>
              <div>
                <label className="form-label" htmlFor="physicalExam">Pemeriksaan Fisik</label>
                <textarea id="physicalExam" name="physicalExam" className="input-field min-h-20" value={form.physicalExam} onChange={onChange} placeholder="Hasil pemeriksaan fisik" />
              </div>
              <div>
                <label className="form-label" htmlFor="diagnosis">Diagnosis (ICD-10) *</label>
                <input id="diagnosis" name="diagnosis" className="input-field" value={form.diagnosis} onChange={onChange} placeholder="Contoh: J06.9 - ISPA" />
                {errors.diagnosis && <p className="form-error">{errors.diagnosis}</p>}
              </div>
              <div>
                <label className="form-label" htmlFor="prescription">Resep / Tindakan</label>
                <textarea id="prescription" name="prescription" className="input-field min-h-24" value={form.prescription} onChange={onChange} placeholder="Resep obat atau tindakan" />
              </div>
              <div>
                <label className="form-label" htmlFor="notes">Catatan Tambahan</label>
                <textarea id="notes" name="notes" className="input-field min-h-20" value={form.notes} onChange={onChange} placeholder="Catatan tambahan (opsional)" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" className="btn btn-secondary" onClick={() => navigate("/dokter")}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving || queue.status === "selesai"}>
                  {saving && <Spinner className="size-4" />} {saving ? "Menyimpan..." : "Simpan & Selesaikan Pemeriksaan"}
                </button>
              </div>
              {queue.status === "selesai" && <p className="text-sm text-emerald-700">Pemeriksaan untuk antrean ini sudah selesai.</p>}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
