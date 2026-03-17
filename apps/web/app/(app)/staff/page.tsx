"use client";

import { FormEvent, useEffect, useState, type CSSProperties } from "react";
import { api } from "@/lib/http";

type User = { id: string; name: string; email?: string | null };
type Membership = { id: string; role: string; user: User; staffProfile?: { salaryType: string; salaryAmount?: string | null } | null; instructorProfile?: { id: string } | null };

export default function StaffPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [staff, setStaff] = useState<Membership[]>([]);
  const [instructors, setInstructors] = useState<Membership[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({ userId: "", role: "STAFF", salaryType: "NONE", salaryAmount: "" });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const userRes = await api<{ clients: any[]; users?: User[] }>("/api/clients"); // placeholder users source
      const staffRes = await api<{ staff: Membership[]; instructors: Membership[] }>("/api/staff");
      setUsers(userRes.users ?? []);
      setStaff(staffRes.staff ?? []);
      setInstructors(staffRes.instructors ?? []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api("/api/staff", {
        method: "POST",
        json: {
          userId: form.userId,
          role: form.role,
          salaryType: form.salaryType,
          salaryAmount: form.salaryAmount ? Number(form.salaryAmount) : undefined,
        },
      });
      setForm({ userId: "", role: "STAFF", salaryType: "NONE", salaryAmount: "" });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function remove(id: string) {
    setError(null);
    try {
      await api(`/api/staff/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <header>
        <h1 style={{ margin: 0 }}>Staff & Instructors</h1>
        <p className="muted">Manage roles for your center.</p>
      </header>

      {error && <div style={{ color: "#f87171" }}>{error}</div>}
      {loading && <div className="muted">Loading...</div>}

      <div className="card">
        <h3 style={{ margin: 0, marginBottom: 8 }}>Assign role</h3>
        <form onSubmit={submit} style={{ display: "grid", gap: 10 }}>
          <input
            style={inputStyle}
            placeholder="User ID"
            value={form.userId}
            onChange={(e) => setForm((f) => ({ ...f, userId: e.target.value }))}
            required
          />
          <select
            style={inputStyle}
            value={form.role}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
          >
            <option value="STAFF">Staff</option>
            <option value="MANAGER">Manager</option>
            <option value="INSTRUCTOR">Instructor</option>
          </select>
          {form.role !== "INSTRUCTOR" && (
            <>
              <select
                style={inputStyle}
                value={form.salaryType}
                onChange={(e) => setForm((f) => ({ ...f, salaryType: e.target.value }))}
              >
                <option value="NONE">No salary</option>
                <option value="FIXED">Fixed</option>
                <option value="VARIABLE">Variable</option>
              </select>
              <input
                style={inputStyle}
                placeholder="Salary amount (optional)"
                value={form.salaryAmount}
                onChange={(e) => setForm((f) => ({ ...f, salaryAmount: e.target.value }))}
              />
            </>
          )}
          <button className="cta" type="submit">
            Save
          </button>
        </form>
      </div>

      <div className="grid two">
        <div className="card">
          <h3 style={{ margin: 0, marginBottom: 8 }}>Staff & managers</h3>
          <div className="grid two">
            {staff.map((m) => (
              <div key={m.id} className="card" style={{ background: "#0c0f14" }}>
                <div style={{ fontWeight: 700 }}>{m.user.name}</div>
                <div className="muted" style={{ fontSize: 12 }}>{m.user.email}</div>
                <div className="muted" style={{ fontSize: 12 }}>{m.role}</div>
                {m.staffProfile?.salaryAmount && (
                  <div className="muted" style={{ fontSize: 12 }}>
                    Salary: {m.staffProfile.salaryType} {m.staffProfile.salaryAmount}
                  </div>
                )}
                <button className="cta secondary" style={{ marginTop: 8 }} onClick={() => remove(m.id)}>
                  Remove
                </button>
              </div>
            ))}
            {!staff.length && <div className="muted">No staff.</div>}
          </div>
        </div>

        <div className="card">
          <h3 style={{ margin: 0, marginBottom: 8 }}>Instructors</h3>
          <div className="grid two">
            {instructors.map((m) => (
              <div key={m.id} className="card" style={{ background: "#0c0f14" }}>
                <div style={{ fontWeight: 700 }}>{m.user.name}</div>
                <div className="muted" style={{ fontSize: 12 }}>{m.user.email}</div>
                <div className="muted" style={{ fontSize: 12 }}>{m.role}</div>
                <button className="cta secondary" style={{ marginTop: 8 }} onClick={() => remove(m.id)}>
                  Remove
                </button>
              </div>
            ))}
            {!instructors.length && <div className="muted">No instructors.</div>}
          </div>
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

