import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, dayName, formatTime } from "../../api/client.js";
import { PageHeader, LoadingBlock, EmptyState } from "../../components/ui.jsx";

export default function PatientSchedulePage() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/schedules");
        setSchedules(res.data.schedules || []);
      } catch {
        setSchedules([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = schedules.filter((s) => {
    const hay = `${s.doctor_name} ${s.specialty || ""} ${dayName(s.day_of_week)}`.toLowerCase();
    return hay.includes(q.toLowerCase());
  });

  return (
    <div>
      <PageHeader
        title="Jadwal Praktik Dokter"
        description="Pilih jadwal yang tersedia, lalu lanjutkan pendaftaran antrean."
        action={<Link to="/pasien/daftar-antrean" className="btn btn-primary">Daftar Antrean</Link>}
      />
      <div className="card">
        <div className="card-body">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input className="input-field sm:max-w-xs" placeholder="Cari dokter / spesialisasi..." value={q} onChange={(e) => setQ(e.target.value)} />
            <p className="text-sm text-ink-muted">{filtered.length} jadwal</p>
          </div>
          {loading ? <LoadingBlock /> : filtered.length === 0 ? <EmptyState title="Jadwal tidak ditemukan" description="Coba kata kunci lain atau hubungi admin klinik." /> : (
            <div className="mt-5 overflow-x-auto">
              <table className="table-base min-w-[760px]">
                <thead><tr><th>Dokter</th><th>Spesialisasi</th><th>Ruang</th><th>Hari</th><th>Jam Praktik</th><th>Kuota</th><th>Status</th></tr></thead>
                <tbody>
                  {filtered.map((s) => (
                    <tr key={s.id}>
                      <td className="font-medium text-ink">{s.doctor_name}</td>
                      <td>{s.specialty || "-"}</td>
                      <td>{s.room_name || "-"}</td>
                      <td>{dayName(s.day_of_week)}</td>
                      <td>{formatTime(s.start_time)} - {formatTime(s.end_time)}</td>
                      <td>{s.quota}</td>
                      <td><span className={`badge ${s.is_available ? "badge-done" : "badge-skipped"}`}>{s.is_available ? "Tersedia" : "Tutup"}</span></td>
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
