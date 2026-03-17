"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { api } from "@/lib/http";

type Tenant = {
    id: string;
    name: string;
    slug: string;
    plan: string;
};

export default function BillingSettings() {
    const [tenant, setTenant] = useState<Tenant | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Reusing the tenant API we just made
        api<{ tenant: Tenant }>("/api/tenant")
            .then((res) => setTenant(res.tenant))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="muted">Loading...</div>;
    if (!tenant) return <div className="muted">Unable to load billing info.</div>;

    return (
        <div className="card" style={{ maxWidth: 500 }}>
            <h3 style={{ margin: "0 0 16px" }}>Billing & Subscription</h3>

            <div style={{ padding: 16, border: "1px solid var(--border)", borderRadius: 12, background: "#0c0f14", marginBottom: 16 }}>
                <div style={{ fontSize: 13, color: "var(--muted)", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 600 }}>
                    Current Plan
                </div>
                <div style={{ fontSize: 24, fontWeight: 800, margin: "8px 0" }}>
                    {tenant.plan}
                </div>
                <div className="muted" style={{ fontSize: 13 }}>
                    Billed monthly. Next invoice on Feb 1, 2026.
                </div>
            </div>

            <div style={{ display: "grid", gap: 12 }}>
                <button className="cta secondary" disabled style={{ opacity: 0.6, cursor: "not-allowed" }}>
                    Manage Subscription
                </button>
                <div className="muted" style={{ fontSize: 12, textAlign: "center" }}>
                    Billing portal integration coming soon.
                </div>
            </div>
        </div>
    );
}
