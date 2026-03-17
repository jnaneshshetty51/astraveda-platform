"use client";

import { FormEvent, useEffect, useState, type CSSProperties } from "react";
import { api } from "@/lib/http";

type User = {
    id: string;
    name: string;
    email: string;
    phone: string | null;
};

export default function ProfileSettings() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");

    useEffect(() => {
        api<{ user: User }>("/api/auth/me")
            .then((res) => {
                if (res.user) {
                    setUser(res.user);
                    setName(res.user.name);
                    setPhone(res.user.phone ?? "");
                }
            })
            .finally(() => setLoading(false));
    }, []);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setSaving(true);
        setMessage(null);
        try {
            // We need to implement an endpoint for updating user profile
            // Reusing /api/auth/me or creating /api/users/me ?
            // Let's assume /api/users/me for now, or check existing routes.
            // Checking existing routes... there is only auth/me (GET) and verify-otp (creates/updates).
            // I should probably create a new endpoint /api/users/me for updates.
            // For now, I will use a placeholder fetch that fails or mocks success if I haven't made the API yet.
            // Wait, I am in EXECUTION. I should create the API too.
            // I will write this page to POST to /api/auth/me if I update it, or better /api/users/profile.
            // Let's use /api/auth/me with PUT method implementation.

            await api("/api/auth/me", {
                method: "PUT",
                json: { name, phone },
            });
            setMessage("Profile updated successfully.");
        } catch (err) {
            setMessage((err as Error).message);
        } finally {
            setSaving(false);
        }
    }

    if (loading) return <div className="muted">Loading...</div>;
    if (!user) return <div className="muted">Not signed in.</div>;

    return (
        <div className="card" style={{ maxWidth: 500 }}>
            <h3 style={{ margin: "0 0 16px" }}>Your Profile</h3>

            {message && (
                <div style={{ marginBottom: 16, color: message.includes("success") ? "#7dd6c2" : "#f87171" }}>
                    {message}
                </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16 }}>
                <div>
                    <label style={labelStyle}>Email</label>
                    <input style={inputStyle} value={user.email} disabled />
                    <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                        Email cannot be changed directly.
                    </div>
                </div>

                <div>
                    <label style={labelStyle}>Full Name</label>
                    <input
                        style={inputStyle}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>

                <div>
                    <label style={labelStyle}>Phone</label>
                    <input
                        style={inputStyle}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91..."
                    />
                </div>

                <button className="cta" type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save Changes"}
                </button>
            </form>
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
    boxSizing: "border-box",
};

const labelStyle: CSSProperties = {
    display: "block",
    fontSize: 13,
    fontWeight: 500,
    marginBottom: 6,
    color: "var(--muted)",
};
