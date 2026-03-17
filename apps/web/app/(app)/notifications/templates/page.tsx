"use client";

import { useEffect, useState, FormEvent, type CSSProperties } from "react";
import { api } from "@/lib/http";

type Template = { id: string; name: string; type: string; channel: string; subject?: string | null; body: string; createdAt?: string };

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", type: "PAYMENT_DUE", channel: "EMAIL", subject: "", body: "" });
  const [sendForm, setSendForm] = useState({ templateId: "", targetClientId: "", scheduleId: "" });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await api<{ templates: Template[] }>("/api/templates");
      setTemplates(res.templates ?? []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function createTemplate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api("/api/templates", { method: "POST", json: form });
      setForm({ name: "", type: "PAYMENT_DUE", channel: "EMAIL", subject: "", body: "" });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function deleteTemplate(id: string) {
    setError(null);
    try {
      await api(`/api/templates/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function sendTemplate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api("/api/templates/send", {
        method: "POST",
        json: {
          templateId: sendForm.templateId,
          targetClientId: sendForm.targetClientId || undefined,
          scheduleId: sendForm.scheduleId || undefined,
        },
      });
      setSendForm({ templateId: "", targetClientId: "", scheduleId: "" });
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <header>
        <h1 style={{ margin: 0 }}>Notification templates</h1>
        <p className="muted">Create reusable templates and resend.</p>
      </header>

      {error && <div style={{ color: "#f87171" }}>{error}</div>}
      {loading && <div className="muted">Loading...</div>}

      <div className="grid two">
        <div className="card">
          <h3 style={{ margin: 0, marginBottom: 8 }}>Create template</h3>
          <form onSubmit={createTemplate} style={{ display: "grid", gap: 10 }}>
            <input
              style={inputStyle}
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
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
            {form.channel === "EMAIL" && (
              <input
                style={inputStyle}
                placeholder="Subject (email)"
                value={form.subject}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              />
            )}
            <textarea
              style={{ ...inputStyle, minHeight: 120 }}
              placeholder="Body"
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              required
            />
            <button className="cta" type="submit">
              Save template
            </button>
          </form>
        </div>

        <div className="card">
          <h3 style={{ margin: 0, marginBottom: 8 }}>Send template</h3>
          <form onSubmit={sendTemplate} style={{ display: "grid", gap: 10 }}>
            <select
              style={inputStyle}
              value={sendForm.templateId}
              onChange={(e) => setSendForm((f) => ({ ...f, templateId: e.target.value }))}
            >
              <option value="">Select template</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} · {t.type}
                </option>
              ))}
            </select>
            <input
              style={inputStyle}
              placeholder="Target client ID (optional)"
              value={sendForm.targetClientId}
              onChange={(e) => setSendForm((f) => ({ ...f, targetClientId: e.target.value }))}
            />
            <input
              style={inputStyle}
              placeholder="Schedule ID (optional)"
              value={sendForm.scheduleId}
              onChange={(e) => setSendForm((f) => ({ ...f, scheduleId: e.target.value }))}
            />
            <button className="cta" type="submit" disabled={!sendForm.templateId}>
              Send
            </button>
          </form>
        </div>
      </div>

      <div className="card">
        <h3 style={{ margin: 0, marginBottom: 8 }}>Templates ({templates.length})</h3>
        <div className="grid two">
          {templates.map((t) => (
            <div key={t.id} className="card" style={{ background: "#0c0f14" }}>
              <div style={{ fontWeight: 700 }}>{t.name}</div>
              <div className="muted" style={{ fontSize: 12 }}>
                {t.type} · {t.channel}
              </div>
              {t.subject && <div className="muted" style={{ fontSize: 12 }}>{t.subject}</div>}
              <div className="muted" style={{ fontSize: 12, whiteSpace: "pre-wrap" }}>{t.body}</div>
              <button className="cta secondary" style={{ marginTop: 8 }} onClick={() => deleteTemplate(t.id)}>
                Delete
              </button>
            </div>
          ))}
          {!templates.length && <div className="muted">No templates yet.</div>}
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

