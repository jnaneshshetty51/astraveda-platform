export default function PricingPage() {
    const plans = [
        {
            name: "Starter",
            price: "₹1,999",
            period: "/month",
            features: ["Up to 50 active clients", "Basic attendance tracking", "Unlimited classes", "Email support"],
            cta: "Start free trial",
            href: "/signup",
            highlight: false,
        },
        {
            name: "Growth",
            price: "₹3,999",
            period: "/month",
            features: [
                "Up to 200 active clients",
                "Advanced reporting",
                "Payment tracking & Dues",
                "WhatsApp notifications",
                "Priority support",
            ],
            cta: "Start free trial",
            href: "/signup",
            highlight: true,
        },
        {
            name: "Enterprise",
            price: "Custom",
            period: "",
            features: [
                "Unlimited clients",
                "Multi-branch management",
                "Custom branding",
                "Dedicated account manager",
                "API access",
            ],
            cta: "Contact Sales",
            href: "/demo",
            highlight: false,
        },
    ];

    return (
        <main>
            <div className="container" style={{ padding: "80px 24px" }}>
                <div style={{ textAlign: "center", marginBottom: 60 }}>
                    <div className="pill">Pricing</div>
                    <h1 style={{ fontSize: 44, marginTop: 18, marginBottom: 16 }}>Simple, transparent pricing.</h1>
                    <p className="muted" style={{ maxWidth: 600, margin: "0 auto", fontSize: 18 }}>
                        No hidden fees. Start for free and scale as your studio grows.
                    </p>
                </div>

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                        gap: 24,
                        alignItems: "start",
                    }}
                >
                    {plans.map((p) => (
                        <div
                            key={p.name}
                            className="card"
                            style={{
                                border: p.highlight ? "1px solid var(--accent)" : undefined,
                                background: p.highlight ? "rgba(125,214,194,0.03)" : undefined,
                                position: "relative",
                            }}
                        >
                            {p.highlight && (
                                <div
                                    style={{
                                        position: "absolute",
                                        top: -12,
                                        left: "50%",
                                        transform: "translateX(-50%)",
                                        background: "var(--accent)",
                                        color: "var(--bg)",
                                        fontSize: 12,
                                        fontWeight: 700,
                                        padding: "4px 12px",
                                        borderRadius: 12,
                                    }}
                                >
                                    MOST POPULAR
                                </div>
                            )}
                            <div style={{ fontSize: 20, fontWeight: 700 }}>{p.name}</div>
                            <div style={{ display: "flex", alignItems: "baseline", gap: 4, margin: "16px 0" }}>
                                <span style={{ fontSize: 40, fontWeight: 800 }}>{p.price}</span>
                                <span className="muted">{p.period}</span>
                            </div>
                            <ul style={{ listStyle: "none", padding: 0, margin: "0 0 32px", display: "grid", gap: 12 }}>
                                {p.features.map((f) => (
                                    <li key={f} style={{ display: "flex", gap: 12, fontSize: 15 }}>
                                        <span style={{ color: "var(--accent)" }}>✓</span> {f}
                                    </li>
                                ))}
                            </ul>
                            <a
                                href={p.href}
                                className={p.highlight ? "cta" : "cta secondary"}
                                style={{ display: "block", textAlign: "center", width: "100%", boxSizing: "border-box" }}
                            >
                                {p.cta}
                            </a>
                        </div>
                    ))}
                </div>
            </div>
        </main>
    );
}
