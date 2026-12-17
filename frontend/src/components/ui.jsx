export function Spinner({ className = "size-5" }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4A4 4 0 008 12H4z" />
    </svg>
  );
}

export function LoadingBlock({ label = "Memuat data..." }) {
  return (
    <div className="flex items-center justify-center gap-3 py-12 text-sm text-ink-muted">
      <Spinner />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({ title = "Belum ada data", description, action }) {
  return (
    <div className="py-10 text-center">
      <div className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-brand-50 text-brand-600">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M8 7V3m8 4V3M4 11h16M5 5h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z" strokeLinecap="round"/></svg>
      </div>
      <p className="text-sm font-semibold text-ink">{title}</p>
      {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function PageHeader({ title, description, action }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-xl sm:text-2xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function StatCard({ label, value, hint, tone = "brand" }) {
  const tones = {
    brand: "bg-brand-50 text-brand-700",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    slate: "bg-slate-100 text-slate-700",
    red: "bg-red-50 text-red-700",
  };
  return (
    <div className="card">
      <div className="card-body">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-ink-muted">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-ink">{value ?? "-"}</p>
            {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
          </div>
          <span className={`inline-flex rounded-field px-2.5 py-1 text-xs font-semibold ${tones[tone] || tones.brand}`}>?</span>
        </div>
      </div>
    </div>
  );
}

export function Modal({ open, title, children, onClose, footer, wide = false }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} aria-hidden="true" />
      <div className={`relative w-full ${wide ? "max-w-3xl" : "max-w-lg"} rounded-card border border-line bg-white shadow-card`}>
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <h2 className="text-base font-semibold text-ink">{title}</h2>
          <button onClick={onClose} className="rounded-field px-2 py-1 text-sm text-ink-muted hover:bg-slate-100" aria-label="Tutup">?</button>
        </div>
        <div className="max-h-[calc(100vh-12rem)] overflow-auto px-5 py-4">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-5 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title = "Konfirmasi", message, confirmLabel = "Ya, lanjutkan", cancelLabel = "Batal", tone = "danger", loading = false, onConfirm, onClose }) {
  return (
    <Modal open={open} title={title} onClose={loading ? undefined : onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>{cancelLabel}</button>
          <button type="button" className={`btn ${tone === "danger" ? "bg-red-600 text-white hover:bg-red-700" : "btn-primary"}`} onClick={onConfirm} disabled={loading}>
            {loading && <Spinner className="size-4" />} {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-sm text-ink-muted">{message}</p>
    </Modal>
  );
}

export function Field({ label, error, hint, children, required }) {
  return (
    <label className="block">
      {label && <span className="form-label">{label}{required && <span className="text-red-500"> *</span>}</span>}
      {children}
      {hint && !error && <p className="form-hint">{hint}</p>}
      {error && <p className="form-error">{error}</p>}
    </label>
  );
}

export function formatRupiah(n) { return n; } // not used, placeholder
