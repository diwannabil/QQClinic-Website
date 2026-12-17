import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { roleHome } from "../../api/client.js";
import { Spinner } from "../../components/ui.jsx";

export default function LoginPage() {
  const { login, authError, clearAuthError } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setErrors((p) => ({ ...p, [e.target.name]: "" }));
    if (authError) clearAuthError();
  };

  const validate = () => {
    const next = {};
    if (!form.email.trim()) next.email = "Email wajib diisi.";
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) next.email = "Format email tidak valid.";
    if (!form.password) next.password = "Kata sandi wajib diisi.";
    return next;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const next = validate();
    if (Object.keys(next).length) return setErrors(next);
    setLoading(true);
    try {
      const user = await login(form.email.trim(), form.password);
      toast.success(`Selamat datang, ${user.name.split(" ")[0]}!`);
      navigate(roleHome(user.role), { replace: true });
    } catch (err) {
      toast.error(err.message || "Login gagal.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid min-h-[calc(100dvh-73px)] max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2">
      <div className="hidden lg:block">
        <p className="text-sm font-semibold text-brand-700">QQ Clinic</p>
        <h1 className="mt-3 text-3xl font-semibold text-ink">Masuk ke akun Anda</h1>
        <p className="mt-3 max-w-md text-sm text-ink-muted">Kelola antrean, jadwal, dan pelayanan klinik dalam satu sistem terintegrasi.</p>
        <div className="mt-8 space-y-4">
          {["Pendaftaran antrean online", "Pemantauan status real-time", "Rekam medis digital yang aman"].map((t) => (
            <div key={t} className="flex items-center gap-3 text-sm text-ink-muted">
              <span className="grid size-6 place-items-center rounded-full bg-brand-100 text-brand-700">?</span>{t}
            </div>
          ))}
        </div>
      </div>
      <div className="mx-auto w-full max-w-md">
        <div className="card">
          <div className="card-body sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-ink">Masuk</h2>
              <p className="mt-1 text-sm text-ink-muted">Gunakan email dan kata sandi Anda.</p>
            </div>
            {authError && (
              <div className="mb-4 rounded-field border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{authError}</div>
            )}
            <form onSubmit={onSubmit} className="space-y-4" noValidate>
              <div>
                <label className="form-label" htmlFor="email">Email</label>
                <input id="email" name="email" type="email" className="input-field" placeholder="nama@email.com" value={form.email} onChange={onChange} autoComplete="email" />
                {errors.email && <p className="form-error">{errors.email}</p>}
              </div>
              <div>
                <label className="form-label" htmlFor="password">Kata Sandi</label>
                <input id="password" name="password" type="password" className="input-field" placeholder="Masukkan kata sandi" value={form.password} onChange={onChange} autoComplete="current-password" />
                {errors.password && <p className="form-error">{errors.password}</p>}
              </div>
              <button type="submit" className="btn btn-primary w-full justify-center" disabled={loading}>
                {loading && <Spinner className="size-4" />} {loading ? "Memproses..." : "Masuk"}
              </button>
            </form>
            <p className="mt-6 text-center text-sm text-ink-muted">
              Belum punya akun? <Link to="/register" className="font-medium text-brand-700 hover:underline">Daftar sebagai pasien</Link>
            </p>
            <div className="mt-6 rounded-field bg-surface p-4 text-xs text-ink-muted">
              <p className="font-medium text-ink">Akun demo:</p>
              <p className="mt-1">Super Admin: superadmin@qqclinic.test / Admin123!</p>
              <p>Admin: admin@qqclinic.test / Admin123!</p>
              <p>Dokter: doctor.andi@qqclinic.test / Dokter123!</p>
              <p>Pasien: pasien.dewi@qqclinic.test / Pasien123!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
