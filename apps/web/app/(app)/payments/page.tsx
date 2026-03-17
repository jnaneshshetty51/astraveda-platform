"use client";

import { useEffect, useState, FormEvent, type CSSProperties } from "react";
import { api } from "@/lib/http";

type Payment = {
  id: string;
  clientId: string;
  amount: number;
  currency: string;
  method: string;
  collectedAt: string;
};

type Client = { id: string; name: string };

export default function PaymentsPage() {
  const [items, setItems] = useState<Payment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ clientId: "", planId: "", amount: "", currency: "INR", method: "CASH", notes: "" });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [paymentsRes, clientsRes] = await Promise.all([
        api<{ payments: Payment[] }>("/api/payments"),
        api<{ clients: Client[] }>("/api/clients"),
      ]);
      setItems(paymentsRes.payments);
      setClients(clientsRes.clients);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function record(e: FormEvent) {
    e.preventDefault();
    try {
      await api("/api/payments", {
        method: "POST",
        json: {
          clientId: form.clientId,
          planId: form.planId || undefined,
          amount: Number(form.amount),
          currency: form.currency,
          method: form.method,
          notes: form.notes || undefined,
        },
      });
      setForm({ clientId: "", planId: "", amount: "", currency: "INR", method: "CASH", notes: "" });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <header>
        <h1 style={{ margin: 0 }}>Payments</h1>
        <p className="muted">Record and review payments.</p>
      </header>

      {error && <div style={{ color: "#f87171" }}>{error}</div>}
      {loading && <div className="muted">Loading...</div>}

      <div className="card">
        <h3 style={{ margin: 0, marginBottom: 8 }}>Record payment</h3>
        <form onSubmit={record} style={{ display: "grid", gap: 10 }}>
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
            placeholder="Plan ID (optional)"
            value={form.planId}
            onChange={(e) => setForm((f) => ({ ...f, planId: e.target.value }))}
          />
          <input
            style={inputStyle}
            type="number"
            placeholder="Amount"
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            required
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <input
              style={inputStyle}
              placeholder="Currency"
              value={form.currency}
              onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
            />
            <select
              style={inputStyle}
              value={form.method}
              onChange={(e) => setForm((f) => ({ ...f, method: e.target.value }))}
            >
              <option value="CASH">Cash</option>
              <option value="CARD">Card</option>
              <option value="UPI">UPI</option>
              <option value="BANK">Bank</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <textarea
            style={{ ...inputStyle, minHeight: 80 }}
            placeholder="Notes (optional)"
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          />
          <button className="cta" type="submit">
            Save payment
          </button>
        </form>
      </div>

      <div className="card">
        <h3 style={{ margin: 0, marginBottom: 8 }}>Recent payments ({items.length})</h3>
        <div className="grid two">
          {items.map((p) => {
            const client = clients.find((c) => c.id === p.clientId);
            return (
              <div key={p.id} className="card" style={{ background: "#0c0f14" }}>
                <div style={{ fontWeight: 700 }}>
                  {p.currency} {p.amount}
                </div>
                <div className="muted" style={{ fontSize: 13 }}>
                  Client: {client?.name ?? p.clientId}
                </div>
                <div className="muted" style={{ fontSize: 12 }}>
                  Method: {p.method}
                </div>
                <div className="muted" style={{ fontSize: 12 }}>
                  {new Date(p.collectedAt).toLocaleString()}
                </div>
              </div>
            );
          })}
          {!items.length && <div className="muted">No payments yet.</div>}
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

