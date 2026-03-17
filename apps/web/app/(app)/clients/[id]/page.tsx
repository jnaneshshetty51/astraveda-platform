"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type CSSProperties, FormEvent } from "react";
import { api } from "@/lib/http";

type Client = { id: string; name: string; email?: string; phone?: string; status: string };
type Plan = {
  id: string;
  planType: string;
  startDate: string;
  endDate?: string | null;
  status: string;
  amountDue: number;
  amountPaid: number;
  sessionsTotal?: number | null;
  sessionsUsed: number;
  notes?: string | null;
};
type Enrollment = {
  id: string;
  status: string;
  autoPresent: boolean;
  schedule: { id: string; startTime: string; classType: { name: string; defaultCapacity: number } };
};
type Schedule = { id: string; startTime: string; classType: { name: string } };
type Payment = { id: string; amount: number; currency: string; method: string; collectedAt: string; clientId: string };
type Attendance = { id: string; status: string; date: string; scheduleId: string; clientId: string };

export default function ClientDetail({ params }: { params: { id: string } }) {
  const clientId = params.id;
  const [client, setClient] = useState<Client | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [planForm, setPlanForm] = useState({
    planType: "MONTHLY",
    startDate: "",
    endDate: "",
    amountDue: "",
    sessionsTotal: "",
    notes: "",
  });
  const [planUpdate, setPlanUpdate] = useState<{ planId: string; status: string; endDate: string }>({
    planId: "",
    status: "ACTIVE",
    endDate: "",
  });

  const [enrollForm, setEnrollForm] = useState({ scheduleId: "", status: "ACTIVE", autoPresent: false });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [clientRes, planRes, enrollRes, schedRes, payRes, attRes] = await Promise.all([
        api<{ client: Client }>("/api/clients/" + clientId),
        api<{ plans: Plan[] }>("/api/plans?clientId=" + clientId),
        api<{ enrollments: Enrollment[] }>("/api/enrollments?clientId=" + clientId),
        api<{ schedules: Schedule[] }>("/api/schedules"),
        api<{ payments: Payment[] }>("/api/payments"),
        api<{ attendance: Attendance[] }>("/api/attendance"),
      ]);
      setClient(clientRes.client);
      setPlans(planRes.plans ?? []);
      setEnrollments(enrollRes.enrollments ?? []);
      setSchedules(schedRes.schedules ?? []);
      setPayments(payRes.payments?.filter((p) => p.clientId === clientId) ?? []);
      setAttendance(attRes.attendance?.filter((a) => a.clientId === clientId) ?? []);
      if (!enrollForm.scheduleId && schedRes.schedules?.length) {
        setEnrollForm((f) => ({ ...f, scheduleId: schedRes.schedules[0].id }));
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, [clientId]);

  const outstanding = useMemo(
    () => plans.reduce((sum, p) => sum + (p.amountDue - (p.amountPaid ?? 0)), 0),
    [plans]
  );

  async function addPlan(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api("/api/plans", {
        method: "POST",
        json: {
          clientId,
          planType: planForm.planType,
          startDate: planForm.startDate,
          endDate: planForm.endDate || undefined,
          sessionsTotal: planForm.sessionsTotal ? Number(planForm.sessionsTotal) : undefined,
          amountDue: Number(planForm.amountDue),
          notes: planForm.notes || undefined,
        },
      });
      setPlanForm({ planType: "MONTHLY", startDate: "", endDate: "", amountDue: "", sessionsTotal: "", notes: "" });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function addEnrollment(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api("/api/enrollments", {
        method: "POST",
        json: {
          scheduleId: enrollForm.scheduleId,
          clientId,
          status: enrollForm.status,
          autoPresent: enrollForm.autoPresent,
        },
      });
      setEnrollForm((f) => ({ ...f, autoPresent: false }));
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function updatePlan(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api("/api/plans", {
        method: "PUT",
        json: {
          planId: planUpdate.planId,
          status: planUpdate.status,
          endDate: planUpdate.endDate || undefined,
        },
      });
      setPlanUpdate({ planId: "", status: "ACTIVE", endDate: "" });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function removeEnrollment(id: string) {
    setError(null);
    try {
      await api("/api/enrollments/" + id, { method: "DELETE" });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <Link href="/clients" className="muted">
            ← Back
          </Link>
          <h1 style={{ margin: "6px 0 0" }}>{client?.name ?? "Client"}</h1>
          <div className="muted">{client?.email} · {client?.phone}</div>
        </div>
        <div className="pill">{client?.status}</div>
      </div>

      {error && <div style={{ color: "#f87171" }}>{error}</div>}
      {loading && <div className="muted">Loading...</div>}

      <div className="grid two">
        <div className="card">
          <h3 style={{ margin: 0, marginBottom: 8 }}>Add plan</h3>
          <form onSubmit={addPlan} style={{ display: "grid", gap: 8 }}>
            <select
              style={inputStyle}
              value={planForm.planType}
              onChange={(e) => setPlanForm((f) => ({ ...f, planType: e.target.value }))}
            >
              <option value="MONTHLY">Monthly</option>
              <option value="WEEKLY">Weekly</option>
              <option value="SESSION">Per session</option>
              <option value="CUSTOM">Custom</option>
            </select>
            <input
              style={inputStyle}
              type="date"
              value={planForm.startDate}
              onChange={(e) => setPlanForm((f) => ({ ...f, startDate: e.target.value }))}
              required
            />
            <input
              style={inputStyle}
              type="date"
              value={planForm.endDate}
              onChange={(e) => setPlanForm((f) => ({ ...f, endDate: e.target.value }))}
            />
            <input
              style={inputStyle}
              type="number"
              placeholder="Sessions (optional)"
              value={planForm.sessionsTotal}
              onChange={(e) => setPlanForm((f) => ({ ...f, sessionsTotal: e.target.value }))}
            />
            <input
              style={inputStyle}
              type="number"
              placeholder="Amount due"
              value={planForm.amountDue}
              onChange={(e) => setPlanForm((f) => ({ ...f, amountDue: e.target.value }))}
              required
            />
            <textarea
              style={{ ...inputStyle, minHeight: 70 }}
              placeholder="Notes"
              value={planForm.notes}
              onChange={(e) => setPlanForm((f) => ({ ...f, notes: e.target.value }))}
            />
            <button className="cta" type="submit">
              Save plan
            </button>
          </form>
        </div>

        <div className="card">
          <h3 style={{ margin: 0, marginBottom: 8 }}>Enroll in class</h3>
          <form onSubmit={addEnrollment} style={{ display: "grid", gap: 8 }}>
            <select
              style={inputStyle}
              value={enrollForm.scheduleId}
              onChange={(e) => setEnrollForm((f) => ({ ...f, scheduleId: e.target.value }))}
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
              value={enrollForm.status}
              onChange={(e) => setEnrollForm((f) => ({ ...f, status: e.target.value }))}
            >
              <option value="ACTIVE">Active</option>
              <option value="WAITLISTED">Waitlisted</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
            <label style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--muted)", fontSize: 14 }}>
              <input
                type="checkbox"
                checked={enrollForm.autoPresent}
                onChange={(e) => setEnrollForm((f) => ({ ...f, autoPresent: e.target.checked }))}
              />
              Auto-mark present
            </label>
            <button className="cta" type="submit" disabled={!enrollForm.scheduleId}>
              Enroll
            </button>
          </form>
        </div>
      </div>

      <div className="grid two">
        <div className="card">
          <h3 style={{ margin: 0, marginBottom: 8 }}>Plans ({plans.length})</h3>
          <div className="muted" style={{ marginBottom: 6 }}>
            Outstanding: ₹{outstanding.toLocaleString()}
          </div>
          <div className="grid two">
            {plans.map((p) => (
              <div key={p.id} className="card" style={{ background: "#0c0f14" }}>
                <div style={{ fontWeight: 700 }}>{p.planType}</div>
                <div className="muted" style={{ fontSize: 12 }}>
                  {new Date(p.startDate).toLocaleDateString()} –{" "}
                  {p.endDate ? new Date(p.endDate).toLocaleDateString() : "Open"}
                </div>
                <div className="muted" style={{ fontSize: 12 }}>
                  Status: {p.status}
                </div>
                <div className="muted" style={{ fontSize: 12 }}>
                  Amount: ₹{p.amountDue.toLocaleString()}
                </div>
                {p.sessionsTotal ? (
                  <div className="muted" style={{ fontSize: 12 }}>
                    Sessions: {p.sessionsUsed}/{p.sessionsTotal}
                  </div>
                ) : null}
                {p.notes && (
                  <div className="muted" style={{ fontSize: 12 }}>
                    {p.notes}
                  </div>
                )}
                <button
                  className="cta secondary"
                  style={{ marginTop: 8 }}
                  onClick={() => setPlanUpdate({ planId: p.id, status: p.status, endDate: p.endDate ?? "" })}
                >
                  Update
                </button>
              </div>
            ))}
            {!plans.length && <div className="muted">No plans yet.</div>}
          </div>
          {planUpdate.planId && (
            <div className="card" style={{ marginTop: 10, background: "#0c0f14" }}>
              <h4 style={{ margin: 0, marginBottom: 8 }}>Update plan</h4>
              <form onSubmit={updatePlan} style={{ display: "grid", gap: 8 }}>
                <select
                  style={inputStyle}
                  value={planUpdate.status}
                  onChange={(e) => setPlanUpdate((f) => ({ ...f, status: e.target.value }))}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="PAUSED">Paused</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                  <option value="OVERDUE">Overdue</option>
                </select>
                <input
                  style={inputStyle}
                  type="date"
                  value={planUpdate.endDate}
                  onChange={(e) => setPlanUpdate((f) => ({ ...f, endDate: e.target.value }))}
                />
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="cta" type="submit">
                    Save
                  </button>
                  <button className="cta secondary" type="button" onClick={() => setPlanUpdate({ planId: "", status: "ACTIVE", endDate: "" })}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ margin: 0, marginBottom: 8 }}>Enrollments ({enrollments.length})</h3>
          <div className="grid two">
            {enrollments.map((en) => (
              <div key={en.id} className="card" style={{ background: "#0c0f14" }}>
                <div style={{ fontWeight: 700 }}>{en.schedule.classType.name}</div>
                <div className="muted" style={{ fontSize: 12 }}>
                  {new Date(en.schedule.startTime).toLocaleString()}
                </div>
                <div className="muted" style={{ fontSize: 12 }}>
                  Status: {en.status} {en.autoPresent ? "· Auto-present" : ""}
                </div>
                <button
                  className="cta secondary"
                  style={{ marginTop: 8 }}
                  onClick={() => removeEnrollment(en.id)}
                >
                  Remove
                </button>
              </div>
            ))}
            {!enrollments.length && <div className="muted">No enrollments.</div>}
          </div>
        </div>
      </div>

      <div className="grid two">
        <div className="card">
          <h3 style={{ margin: 0, marginBottom: 8 }}>Payments</h3>
          <div className="grid two">
            {payments.map((p) => (
              <div key={p.id} className="card" style={{ background: "#0c0f14" }}>
                <div style={{ fontWeight: 700 }}>
                  {p.currency} {p.amount}
                </div>
                <div className="muted" style={{ fontSize: 12 }}>
                  {p.method}
                </div>
                <div className="muted" style={{ fontSize: 12 }}>
                  {new Date(p.collectedAt).toLocaleString()}
                </div>
              </div>
            ))}
            {!payments.length && <div className="muted">No payments yet.</div>}
          </div>
        </div>

        <div className="card">
          <h3 style={{ margin: 0, marginBottom: 8 }}>Attendance</h3>
          <div className="grid two">
            {attendance.map((a) => {
              const schedule = schedules.find((s) => s.id === a.scheduleId);
              return (
                <div key={a.id} className="card" style={{ background: "#0c0f14" }}>
                  <div style={{ fontWeight: 700 }}>{a.status}</div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    {schedule?.classType.name ?? "Class"} · {schedule ? new Date(schedule.startTime).toLocaleString() : ""}
                  </div>
                  <div className="muted" style={{ fontSize: 12 }}>{new Date(a.date).toLocaleDateString()}</div>
                </div>
              );
            })}
            {!attendance.length && <div className="muted">No attendance yet.</div>}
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

