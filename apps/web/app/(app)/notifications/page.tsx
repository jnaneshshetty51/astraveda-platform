"use client";

import { useEffect, useState, FormEvent, type CSSProperties } from "react";
import { api } from "@/lib/http";

type Notification = {
  id: string;
  type: string;
  channel: string;
  status: string;
  createdAt: string;
};

type Client = { id: string; name: string };
type Schedule = { id: string; startTime: string; classType: { name: string } };
type Template = { id: string; name: string; type: string };

export default function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    type: "PAYMENT_DUE",
    channel: "EMAIL",
    targetClientId: "",
    scheduleId: "",
    payload: '{"message":"Your payment is due"}',
  });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [notifRes, clientsRes, schedulesRes, tmplRes] = await Promise.all([
        api<{ notifications: Notification[] }>("/api/notifications"),
        api<{ clients: Client[] }>("/api/clients"),
        api<{ schedules: Schedule[] }>("/api/schedules"),
        api<{ templates: Template[] }>("/api/templates"),
      ]);
      setItems(notifRes.notifications);
      setClients(clientsRes.clients);
      setSchedules(schedulesRes.schedules);
      setTemplates(tmplRes.templates ?? []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function create(e: FormEvent) {
    e.preventDefault();
    try {
      const payload = JSON.parse(form.payload || "{}");
      await api("/api/notifications", {
        method: "POST",
        json: {
          type: form.type,
          channel: form.channel,
          targetClientId: form.targetClientId || undefined,
          scheduleId: form.scheduleId || undefined,
          payload,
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
        <h1 style={{ margin: 0 }}>Notifications</h1>
        <p className="muted">Queue reminders and broadcasts.</p>
      </header>

      {error && <div style={{ color: "#f87171" }}>{error}</div>}
      {loading && <div className="muted">Loading...</div>}

      <div className="card">
        <h3 style={{ margin: 0, marginBottom: 8 }}>Send notification</h3>
        <form onSubmit={create} style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <select
              style={inputStyle}
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            >
              <option value="PAYMENT_DUE">Payment due</option>
              <option value="CLASS_REMINDER">Class reminder</option>
              <option value="ABSENCE_FOLLOWUP">Absence follow-up</option>
              <option value="BROADCAST">Broadcast</option>
            </select>
            <select
              style={inputStyle}
              value={form.channel}
              onChange={(e) => setForm((f) => ({ ...f, channel: e.target.value }))}
            >
              <option value="EMAIL">Email</option>
              <option value="INAPP">In-app</option>
              <option value="PUSH">Push</option>
              <option value="WEBHOOK">Webhook</option>
              <option value="WHATSAPP_HOOK">WhatsApp hook</option>
            </select>
          </div>
          <select
            style={inputStyle}
            value={form.targetClientId}
            onChange={(e) => setForm((f) => ({ ...f, targetClientId: e.target.value }))}
          >
            <option value="">Target client (optional)</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            style={inputStyle}
            value={form.scheduleId}
            onChange={(e) => setForm((f) => ({ ...f, scheduleId: e.target.value }))}
          >
            <option value="">Schedule (optional)</option>
            {schedules.map((s) => (
              <option key={s.id} value={s.id}>
                {new Date(s.startTime).toLocaleString()} · {s.classType.name}
              </option>
            ))}
          </select>
          <select
            style={inputStyle}
            value={(form as any).templateId ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, templateId: e.target.value }))}
          >
            <option value="">Use template (optional)</option>
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} · {t.type}
              </option>
            ))}
          </select>
          <textarea
            style={{ ...inputStyle, minHeight: 120 }}
            placeholder='Payload JSON e.g. {"message":"Hi"}'
            value={form.payload}
            onChange={(e) => setForm((f) => ({ ...f, payload: e.target.value }))}
          />
          <button className="cta" type="submit">
            Queue notification
          </button>
        </form>
      </div>

      <div className="card">
        <h3 style={{ margin: 0, marginBottom: 8 }}>Recent notifications ({items.length})</h3>
        <div className="grid two">
          {items.map((n) => {
            const client = clients.find((c) => c.id === (n as any).targetClientId);
            const schedule = schedules.find((s) => s.id === (n as any).scheduleId);
            return (
              <div key={n.id} className="card" style={{ background: "#0c0f14" }}>
                <div style={{ fontWeight: 700 }}>
                  {n.type} · {n.channel}
                </div>
                {client && (
                  <div className="muted" style={{ fontSize: 12 }}>
                    Client: {client.name}
                  </div>
                )}
                {schedule && (
                  <div className="muted" style={{ fontSize: 12 }}>
                    {schedule.classType.name} · {new Date(schedule.startTime).toLocaleString()}
                  </div>
                )}
                <div className="muted" style={{ fontSize: 12 }}>
                  Status: {n.status}
                </div>
                <div className="muted" style={{ fontSize: 12 }}>
                  {new Date(n.createdAt).toLocaleString()}
                </div>
              </div>
            );
          })}
          {!items.length && <div className="muted">No notifications yet.</div>}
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

