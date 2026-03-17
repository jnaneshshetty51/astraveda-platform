"use client";

import { FormEvent, useState, type CSSProperties } from "react";
import { api } from "@/lib/http";

type Stage = "send" | "verify";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [stage, setStage] = useState<Stage>("send");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const identifier = email || phone;

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await api("/api/auth/send-otp", {
        method: "POST",
        json: { email: email || undefined, phone: phone || undefined },
      });
      setStage("verify");
      setMessage("OTP sent. Check your inbox/SMS.");
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await api("/api/auth/verify-otp", {
        method: "POST",
        json: { email: email || undefined, phone: phone || undefined, code },
      });
      setMessage("Signed in. Redirecting...");
      window.location.href = "/dashboard";
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 480 }}>
      <div className="card" style={{ marginTop: 80 }}>
        <div className="pill">Astraveda Yoga OS</div>
        <h1 style={{ marginTop: 16, marginBottom: 8 }}>Sign in</h1>
        <p className="muted">Passwordless login with email or phone OTP.</p>

        {message && (
          <div
            style={{
              marginTop: 12,
              padding: 10,
              borderRadius: 8,
              background: "rgba(125,214,194,0.08)",
              border: "1px solid rgba(125,214,194,0.25)",
              color: "#7dd6c2",
            }}
          >
            {message}
          </div>
        )}

        {stage === "send" ? (
          <form onSubmit={handleSend} style={{ display: "grid", gap: 12, marginTop: 18 }}>
            <input
              style={inputStyle}
              placeholder="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <div style={{ textAlign: "center", color: "var(--muted)", fontSize: 13 }}>or</div>
            <input
              style={inputStyle}
              placeholder="Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <button className="cta" type="submit" disabled={!identifier || loading}>
              {loading ? "Sending..." : "Send OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify} style={{ display: "grid", gap: 12, marginTop: 18 }}>
            <input
              style={inputStyle}
              placeholder="6-digit code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <button className="cta" type="submit" disabled={!code || loading}>
              {loading ? "Verifying..." : "Verify & Continue"}
            </button>
          </form>
        )}
        <button className="cta secondary" style={{ marginTop: 12 }} onClick={() => setStage("send")}>
          Use a different email/phone
        </button>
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

