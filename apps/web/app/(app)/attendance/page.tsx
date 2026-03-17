"use client";

import { useEffect, useState, FormEvent, type CSSProperties } from "react";
import { api } from "@/lib/http";

type Attendance = {
  id: string;
  scheduleId: string;
  clientId: string;
  date: string;
  status: string;
  overrideReason?: string | null;
};

type Client = { id: string; name: string };
type Schedule = { id: string; startTime: string; classType: { name: string } };

export default function AttendancePage() {
  const [items, setItems] = useState<Attendance[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ scheduleId: "", clientId: "", date: "", status: "PRESENT", overrideReason: "" });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [attRes, clientRes, schedRes] = await Promise.all([
        api<{ attendance: Attendance[] }>("/api/attendance"),
        api<{ clients: Client[] }>("/api/clients"),
        api<{ schedules: Schedule[] }>("/api/schedules"),
      ]);
      setItems(attRes.attendance);
      setClients(clientRes.clients);
      setSchedules(schedRes.schedules);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function mark(e: FormEvent) {
    e.preventDefault();
    try {
      await api("/api/attendance", { method: "POST", json: form });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <header>
        <h1 style={{ margin: 0 }}>Attendance</h1>
        <p className="muted">Mark attendance and view recent records.</p>
      </header>

      {error && <div style={{ color: "#f87171" }}>{error}</div>}
      {loading && <div className="muted">Loading...</div>}

      <div className="card">
        <h3 style={{ margin: 0, marginBottom: 8 }}>Mark attendance</h3>
        <form onSubmit={mark} style={{ display: "grid", gap: 10 }}>
          <select
            style={inputStyle}
            value={form.scheduleId}
            onChange={(e) => setForm((f) => ({ ...f, scheduleId: e.target.value }))}
            required
          >
            <option value="">Select schedule</option>
            {schedules.map((s) => (
              <option key={s.id} value={s.id}>
                {new Date(s.startTime).toLocaleString()} · {s.classType.name}
              </option>
            ))}
          </select>
          <select
            style={inputStyle}
            value={form.clientId}
            onChange={(e) => setForm((f) => ({ ...f, clientId: e.target.value }))}
            required
          >
            <option value="">Select client</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            style={inputStyle}
            type="date"
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            required
          />
          <select
            style={inputStyle}
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
          >
            <option value="PRESENT">Present</option>
            <option value="ABSENT">Absent</option>
            <option value="LATE">Late</option>
            <option value="OVERRIDE">Override</option>
          </select>
          <input
            style={inputStyle}
            placeholder="Override reason (optional)"
            value={form.overrideReason}
            onChange={(e) => setForm((f) => ({ ...f, overrideReason: e.target.value }))}
          />
          <button className="cta" type="submit">
            Save
          </button>
        </form>
      </div>

      <div className="card">
        <h3 style={{ margin: 0, marginBottom: 8 }}>Recent records ({items.length})</h3>
        <div className="grid two">
          {items.map((a) => {
            const client = clients.find((c) => c.id === a.clientId);
            const schedule = schedules.find((s) => s.id === a.scheduleId);
            return (
              <div key={a.id} className="card" style={{ background: "#0c0f14" }}>
                <div style={{ fontWeight: 700 }}>{a.status}</div>
                <div className="muted" style={{ fontSize: 13 }}>
                  {client?.name ?? "Client"} · {schedule?.classType.name ?? "Class"} ·{" "}
                  {schedule ? new Date(schedule.startTime).toLocaleString() : ""}
                </div>
                <div className="muted" style={{ fontSize: 12 }}>
                  Date: {new Date(a.date).toLocaleDateString()}
                </div>
                {a.overrideReason && (
                  <div style={{ color: "#fbbf24", fontSize: 12 }}>Override: {a.overrideReason}</div>
                )}
              </div>
            );
          })}
          {!items.length && <div className="muted">No records yet.</div>}
        </div>
      </div>
    </div>
  );
}

const inputStyle: CSSProperties = {
  padding: "12px 14px",
  borderRadius: 10,
  border: "1px solid var(--border)",
  background: "#0c0f14",
  color: "var(--text)",
};

