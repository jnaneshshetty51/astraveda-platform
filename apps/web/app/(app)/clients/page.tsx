"use client";

import { useEffect, useState, FormEvent, type CSSProperties } from "react";
import { api } from "@/lib/http";
import Link from "next/link";

type Client = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  status: string;
};

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await api<{ clients: Client[] }>("/api/clients");
      setClients(res.clients);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    try {
      await api("/api/clients", { method: "POST", json: form });
      setForm({ name: "", email: "", phone: "" });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <header>
        <h1 style={{ margin: 0 }}>Clients</h1>
        <p className="muted">Create and manage your yoga clients.</p>
      </header>

      <div className="card">
        <h3 style={{ margin: 0, marginBottom: 8 }}>Add client</h3>
        <form onSubmit={onCreate} style={{ display: "grid", gap: 10 }}>
          <input
            style={inputStyle}
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
          <input
            style={inputStyle}
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          />
          <input
            style={inputStyle}
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          />
          <button className="cta" type="submit">
            Create client
          </button>
        </form>
      </div>

      <div className="card">
        <h3 style={{ margin: 0, marginBottom: 8 }}>Clients ({clients.length})</h3>
        {loading && <div className="muted">Loading...</div>}
        {error && <div style={{ color: "#f87171" }}>{error}</div>}
        <div className="grid two">
          {clients.map((c) => (
            <div key={c.id} className="card" style={{ background: "#0c0f14" }}>
              <div style={{ fontWeight: 700 }}>
                <Link href={`/clients/${c.id}`}>{c.name}</Link>
              </div>
              <div className="muted" style={{ fontSize: 13 }}>
                {c.email ?? "—"} · {c.phone ?? "—"}
              </div>
              <div style={{ marginTop: 6, fontSize: 12, color: "#7dd6c2" }}>{c.status}</div>
            </div>
          ))}
          {!clients.length && !loading && <div className="muted">No clients yet.</div>}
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

