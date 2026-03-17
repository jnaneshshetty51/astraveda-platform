"use client";

import { useEffect, useMemo, useState, type CSSProperties, FormEvent } from "react";
import { api } from "@/lib/http";

type Client = { id: string; name: string; email?: string; phone?: string; status: string };
type Plan = { id: string; clientId: string; amountDue: number; amountPaid: number };

export default function DuesPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [payForm, setPayForm] = useState({ clientId: "", amount: "", method: "CASH", notes: "" });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [clientRes, planRes] = await Promise.all([
        api<{ clients: Client[] }>("/api/clients"),
        api<{ plans: Plan[] }>("/api/plans"),
      ]);
      setClients(clientRes.clients ?? []);
      setPlans(planRes.plans ?? []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const dues = useMemo(() => {
    const byClient: Record<string, number> = {};
    for (const p of plans) {
      const due = (p.amountDue ?? 0) - (p.amountPaid ?? 0);
      byClient[p.clientId] = (byClient[p.clientId] ?? 0) + due;
    }
    return Object.entries(byClient)
      .map(([clientId, amount]) => ({
        clientId,
        amount,
        client: clients.find((c) => c.id === clientId),
      }))
      .filter((d) => d.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [plans, clients]);

  const filtered = dues.filter((d) => (d.client?.name ?? "").toLowerCase().includes(search.toLowerCase()));

  async function recordPayment(e: FormEvent) {
    e.preventDefault();
    try {
      await api("/api/payments", {
        method: "POST",
        json: {
          clientId: payForm.clientId,
          amount: Number(payForm.amount),
          currency: "INR",
          method: payForm.method,
          notes: payForm.notes || undefined,
        },
      });
      setModalOpen(false);
      setPayForm({ clientId: "", amount: "", method: "CASH", notes: "" });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function openModal(clientId: string, amount: number) {
    setPayForm({ clientId, amount: String(amount), method: "CASH", notes: "" });
    setModalOpen(true);
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <header>
        <h1 style={{ margin: 0 }}>Dues</h1>
        <p className="muted">Outstanding balances per client.</p>
      </header>

      {error && <div style={{ color: "#f87171" }}>{error}</div>}
      {loading && <div className="muted">Loading...</div>}

      <input
        style={inputStyle}
        placeholder="Search client"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="card">
        <h3 style={{ margin: 0, marginBottom: 8 }}>Outstanding ({filtered.length})</h3>
        <div className="grid two">
          {filtered.map((d) => (
            <div key={d.clientId} className="card" style={{ background: "#0c0f14" }}>
              <div style={{ fontWeight: 700 }}>{d.client?.name ?? d.clientId}</div>
              <div className="muted" style={{ fontSize: 12 }}>
                {d.client?.email} · {d.client?.phone}
              </div>
              <div style={{ color: "#7dd6c2", fontWeight: 700, marginTop: 6 }}>₹{d.amount.toLocaleString()}</div>
              <button className="cta" style={{ marginTop: 10 }} onClick={() => openModal(d.clientId, d.amount)}>
                Record payment
              </button>
            </div>
          ))}
          {!filtered.length && <div className="muted">No dues.</div>}
        </div>
      </div>

      {modalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "grid",
            placeItems: "center",
            padding: 16,
          }}
        >
          <div className="card" style={{ width: "100%", maxWidth: 420, background: "#0c0f14" }}>
            <h3 style={{ marginTop: 0 }}>Record payment</h3>
            <form onSubmit={recordPayment} style={{ display: "grid", gap: 10 }}>
              <select
                style={inputStyle}
                value={payForm.clientId}
                onChange={(e) => setPayForm((f) => ({ ...f, clientId: e.target.value }))}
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
                type="number"
                placeholder="Amount"
                value={payForm.amount}
                onChange={(e) => setPayForm((f) => ({ ...f, amount: e.target.value }))}
              />
              <select
                style={inputStyle}
                value={payForm.method}
                onChange={(e) => setPayForm((f) => ({ ...f, method: e.target.value }))}
              >
                <option value="CASH">Cash</option>
                <option value="CARD">Card</option>
                <option value="UPI">UPI</option>
                <option value="BANK">Bank</option>
                <option value="OTHER">Other</option>
              </select>
              <textarea
                style={{ ...inputStyle, minHeight: 80 }}
                placeholder="Notes (optional)"
                value={payForm.notes}
                onChange={(e) => setPayForm((f) => ({ ...f, notes: e.target.value }))}
              />
              <div style={{ display: "flex", gap: 8 }}>
                <button className="cta" type="submit" disabled={!payForm.clientId || !payForm.amount}>
                  Save
                </button>
                <button className="cta secondary" type="button" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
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

