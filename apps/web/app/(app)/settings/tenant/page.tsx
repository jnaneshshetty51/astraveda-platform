"use client";

import { FormEvent, useEffect, useState, type CSSProperties } from "react";
import { api } from "@/lib/http";

type Tenant = {
    id: string;
    name: string;
    slug: string;
    plan: string;
};

export default function TenantSettings() {
    const [tenant, setTenant] = useState<Tenant | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [name, setName] = useState("");

    useEffect(() => {
        // We can get tenant info from /api/auth/me (session.tenantSlug) but maybe not full details.
        // Let's check what auth/me returns. It returns { session: { tenantSlug, role }, user: ... }
        // We probably need a dedicated endpoint to fetch tenant details: GET /api/tenant
        // I will implement GET /api/tenant shortly.
        api<{ tenant: Tenant }>("/api/tenant")
            .then((res) => {
                setTenant(res.tenant);
                setName(res.tenant.name);
            })
            .catch((err) => setMessage("Failed to load tenant details."))
            .finally(() => setLoading(false));
    }, []);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setSaving(true);
        setMessage(null);
        try {
            await api("/api/tenant", {
                method: "PUT",
                json: { name },
            });
            setMessage("Tenant updated successfully.");
        } catch (err) {
            setMessage((err as Error).message);
        } finally {
            setSaving(false);
        }
    }

    if (loading) return <div className="muted">Loading...</div>;
    if (!tenant) return <div className="muted">{message || "Tenant not found."}</div>;

    return (
        <div className="card" style={{ maxWidth: 500 }}>
            <h3 style={{ margin: "0 0 16px" }}>Tenant Settings</h3>

            {message && (
                <div style={{ marginBottom: 16, color: message.includes("success") ? "#7dd6c2" : "#f87171" }}>
                    {message}
                </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16 }}>
                <div>
                    <label style={labelStyle}>Workspace URL</label>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span className="muted" style={{ fontSize: 13 }}>astraveda.com/</span>
                        <input style={{ ...inputStyle, width: "auto", flex: 1 }} value={tenant.slug} disabled />
                    </div>
                    <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                        Contact support to change your URL.
                    </div>
                </div>

                <div>
                    <label style={labelStyle}>Studio Name</label>
                    <input
                        style={inputStyle}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>

                <div>
                    <label style={labelStyle}>Current Plan</label>
                    <div style={{ padding: "10px 12px", border: "1px solid var(--border)", borderRadius: 8, background: "#0c0f14" }}>
                        <span style={{ fontWeight: 600 }}>{tenant.plan}</span>
                    </div>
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
