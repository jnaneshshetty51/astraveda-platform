"use client";

import { useEffect, useState, FormEvent, type CSSProperties } from "react";
import { api } from "@/lib/http";

type ClassType = { id: string; name: string; description?: string; defaultCapacity: number };
type Schedule = {
  id: string;
  startTime: string;
  endTime: string;
  capacity?: number | null;
  location?: string | null;
  classType: ClassType;
};
type Enrollment = { id: string; status: string; autoPresent: boolean; client: { id: string; name: string } };
type RosterEntry = Enrollment;

export default function ClassesPage() {
  const [types, setTypes] = useState<ClassType[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [rosters, setRosters] = useState<Record<string, RosterEntry[]>>({});
  const [bulkStatus, setBulkStatus] = useState<Record<string, string>>({});
  const [perStatus, setPerStatus] = useState<Record<string, Record<string, string>>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [typeForm, setTypeForm] = useState({ name: "", description: "", defaultCapacity: 20 });
  const [scheduleForm, setScheduleForm] = useState({
    classTypeId: "",
    startTime: "",
    endTime: "",
    capacity: "",
    location: "",
  });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [typesRes, schedRes] = await Promise.all([
        api<{ types: ClassType[] }>("/api/classes"),
        api<{ schedules: Schedule[] }>("/api/schedules"),
      ]);
      setTypes(typesRes.types);
      setSchedules(schedRes.schedules);
      if (!scheduleForm.classTypeId && typesRes.types.length) {
        setScheduleForm((f) => ({ ...f, classTypeId: typesRes.types[0].id }));
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function createType(e: FormEvent) {
    e.preventDefault();
    try {
      await api("/api/classes", { method: "POST", json: typeForm });
      setTypeForm({ name: "", description: "", defaultCapacity: 20 });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function createSchedule(e: FormEvent) {
    e.preventDefault();
    try {
      await api("/api/schedules", {
        method: "POST",
        json: {
          classTypeId: scheduleForm.classTypeId,
          startTime: scheduleForm.startTime,
          endTime: scheduleForm.endTime,
          capacity: scheduleForm.capacity ? Number(scheduleForm.capacity) : undefined,
          location: scheduleForm.location || undefined,
        },
      });
      setScheduleForm((f) => ({ ...f, startTime: "", endTime: "", capacity: "", location: "" }));
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function loadRoster(scheduleId: string) {
    try {
      const res = await api<{ enrollments: Enrollment[] }>(`/api/enrollments/roster?scheduleId=${scheduleId}`);
      setRosters((r) => ({ ...r, [scheduleId]: res.enrollments }));
      setBulkStatus((b) => ({ ...b, [scheduleId]: "PRESENT" }));
      setPerStatus((p) => ({
        ...p,
        [scheduleId]: Object.fromEntries(res.enrollments.map((en) => [en.client.id, "PRESENT"])),
      }));
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function markRoster(scheduleId: string) {
    const roster = rosters[scheduleId] ?? [];
    if (!roster.length) return;
    const date = new Date().toISOString().slice(0, 10);
    try {
      const per = perStatus[scheduleId] ?? {};
      await api("/api/attendance", {
        method: "POST",
        json: {
          scheduleId,
          date,
          entries: roster.map((r) => ({
            clientId: r.client.id,
            status: (per[r.client.id] as any) ?? (bulkStatus[scheduleId] as any) ?? "PRESENT",
          })),
        },
      });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <header>
        <h1 style={{ margin: 0 }}>Classes & schedules</h1>
        <p className="muted">Manage class types and upcoming schedules.</p>
      </header>

      {error && <div style={{ color: "#f87171" }}>{error}</div>}
      {loading && <div className="muted">Loading...</div>}

      <div className="grid two">
        <div className="card">
          <h3 style={{ margin: 0, marginBottom: 8 }}>Add class type</h3>
          <form onSubmit={createType} style={{ display: "grid", gap: 10 }}>
            <input
              style={inputStyle}
              placeholder="Name"
              value={typeForm.name}
              onChange={(e) => setTypeForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
            <textarea
              style={{ ...inputStyle, minHeight: 80 }}
              placeholder="Description"
              value={typeForm.description}
              onChange={(e) => setTypeForm((f) => ({ ...f, description: e.target.value }))}
            />
            <input
              style={inputStyle}
              placeholder="Default capacity"
              type="number"
              value={typeForm.defaultCapacity}
              onChange={(e) => setTypeForm((f) => ({ ...f, defaultCapacity: Number(e.target.value) }))}
            />
            <button className="cta" type="submit">
              Create class type
            </button>
          </form>
        </div>

        <div className="card">
          <h3 style={{ margin: 0, marginBottom: 8 }}>Add schedule</h3>
          <form onSubmit={createSchedule} style={{ display: "grid", gap: 10 }}>
            <select
              style={inputStyle}
              value={scheduleForm.classTypeId}
              onChange={(e) => setScheduleForm((f) => ({ ...f, classTypeId: e.target.value }))}
              required
            >
              <option value="">Select class type</option>
              {types.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <input
              style={inputStyle}
              type="datetime-local"
              value={scheduleForm.startTime}
              onChange={(e) => setScheduleForm((f) => ({ ...f, startTime: e.target.value }))}
              required
            />
            <input
              style={inputStyle}
              type="datetime-local"
              value={scheduleForm.endTime}
              onChange={(e) => setScheduleForm((f) => ({ ...f, endTime: e.target.value }))}
              required
            />
            <input
              style={inputStyle}
              placeholder="Capacity (optional)"
              value={scheduleForm.capacity}
              onChange={(e) => setScheduleForm((f) => ({ ...f, capacity: e.target.value }))}
            />
            <input
              style={inputStyle}
              placeholder="Location (optional)"
              value={scheduleForm.location}
              onChange={(e) => setScheduleForm((f) => ({ ...f, location: e.target.value }))}
            />
            <button className="cta" type="submit" disabled={!scheduleForm.classTypeId}>
              Create schedule
            </button>
          </form>
        </div>
      </div>

      <div className="card">
        <h3 style={{ margin: 0, marginBottom: 8 }}>Schedules ({schedules.length})</h3>
        <div className="grid two">
          {schedules.map((s) => (
            <div key={s.id} className="card" style={{ background: "#0c0f14" }}>
              <div style={{ fontWeight: 700 }}>{s.classType.name}</div>
              <div className="muted" style={{ fontSize: 13 }}>
                {new Date(s.startTime).toLocaleString()} – {new Date(s.endTime).toLocaleString()}
              </div>
              <div style={{ color: "#7dd6c2", fontSize: 12, marginTop: 4 }}>Cap: {s.capacity ?? s.classType.defaultCapacity}</div>
              {s.location && (
                <div className="muted" style={{ fontSize: 12 }}>
                  {s.location}
                </div>
              )}
              <button className="cta secondary" style={{ marginTop: 8 }} onClick={() => loadRoster(s.id)}>
                View roster
              </button>
              {rosters[s.id] && (
                <div className="card" style={{ marginTop: 8, background: "#0f131a" }}>
                  <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
                    Enrollments ({rosters[s.id].length})
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                    <select
                      style={inputStyle}
                      value={bulkStatus[s.id]}
                      onChange={(e) => setBulkStatus((b) => ({ ...b, [s.id]: e.target.value }))}
                    >
                      <option value="PRESENT">Present</option>
                      <option value="ABSENT">Absent</option>
                      <option value="LATE">Late</option>
                      <option value="OVERRIDE">Override</option>
                    </select>
                    <button className="cta" onClick={() => markRoster(s.id)}>
                      Mark all
                    </button>
                  </div>
                  <div style={{ display: "grid", gap: 6 }}>
                    {rosters[s.id].map((en) => (
                      <div key={en.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, alignItems: "center", gap: 8 }}>
                        <span>{en.client.name}</span>
                        <span className="muted" style={{ fontSize: 12 }}>
                          {en.status} {en.autoPresent ? "· Auto" : ""}
                        </span>
                        <select
                          style={{ ...inputStyle, maxWidth: 140 }}
                          value={perStatus[s.id]?.[en.client.id] ?? bulkStatus[s.id] ?? "PRESENT"}
                          onChange={(e) =>
                            setPerStatus((p) => ({
                              ...p,
                              [s.id]: { ...(p[s.id] ?? {}), [en.client.id]: e.target.value },
                            }))
                          }
                        >
                          <option value="PRESENT">Present</option>
                          <option value="ABSENT">Absent</option>
                          <option value="LATE">Late</option>
                          <option value="OVERRIDE">Override</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
          {!schedules.length && <div className="muted">No schedules yet.</div>}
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

