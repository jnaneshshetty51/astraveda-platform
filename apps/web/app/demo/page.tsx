"use client";

import { FormEvent, useState, type CSSProperties } from "react";
import { api } from "@/lib/http";

export default function DemoPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [company, setCompany] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            await api("/api/demo", {
                method: "POST",
                json: { name, email, phone, company },
            });
            setSuccess(true);
        } catch (err) {
            setMessage((err as Error).message);
        } finally {
            setLoading(false);
        }
    }

    if (success) {
        return (
            <div className="container" style={{ maxWidth: 480 }}>
                <div className="card" style={{ marginTop: 80, textAlign: "center", padding: "40px 24px" }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>🎉</div>
                    <h1 style={{ fontSize: 24, marginBottom: 12 }}>Request Received</h1>
                    <p className="muted">
                        Thanks for your interest in Astraveda! Our team will reach out to <strong>{email}</strong> shortly to schedule your demo.
                    </p>
                    <a href="/" className="cta" style={{ marginTop: 24, display: "inline-block" }}>
                        Back to Home
                    </a>
                </div>
            </div>
        );
    }

    return (
        <div className="container" style={{ maxWidth: 480 }}>
            <div className="card" style={{ marginTop: 80 }}>
                <div className="pill">Astraveda Yoga OS</div>
                <h1 style={{ marginTop: 16, marginBottom: 8 }}>Book a Demo</h1>
                <p className="muted">See how Astraveda can streamline your yoga studio operations.</p>

                {message && (
                    <div
                        style={{
                            marginTop: 12,
                            padding: 10,
                            borderRadius: 8,
                            background: "rgba(255,100,100,0.1)",
                            border: "1px solid rgba(255,100,100,0.2)",
                            color: "#ff8888",
                        }}
                    >
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12, marginTop: 18 }}>
                    <div>
                        <label style={labelStyle}>Name</label>
                        <input
                            style={inputStyle}
                            placeholder="Your name"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>

                    <div>
                        <label style={labelStyle}>Work Email</label>
                        <input
                            style={inputStyle}
                            type="email"
                            placeholder="name@studio.com"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div>
                        <label style={labelStyle}>Phone (Optional)</label>
                        <input
                            style={inputStyle}
                            type="tel"
                            placeholder="+91 98765 43210"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                        />
                    </div>

                    <div>
                        <label style={labelStyle}>Studio Name</label>
                        <input
                            style={inputStyle}
                            placeholder="e.g. Zen Yoga"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                        />
                    </div>

                    <button className="cta" type="submit" disabled={loading} style={{ marginTop: 8 }}>
                        {loading ? "Submitting..." : "Request Demo"}
                    </button>
                </form>

                <div style={{ marginTop: 16, textAlign: "center", fontSize: 13 }} className="muted">
                    Looking for the free trial? <a href="/signup" style={{ color: "var(--accent)" }}>Start here</a>
                </div>
            </div>
        </div>
    );
}

const inputStyle: CSSProperties = {
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid var(--border)",
    background: "#0c0f14",
    color: "var(--text)",
    width: "100%",
    boxSizing: "border-box", // Ensure padding doesn't affect width
};

const labelStyle: CSSProperties = {
    display: "block",
    fontSize: 13,
    fontWeight: 500,
    marginBottom: 6,
    color: "var(--muted)",
};
