import Link from "next/link";
import { ReactNode } from "react";

export default function MarketingLayout({ children }: { children: ReactNode }) {
    return (
        <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg)" }}>
            <header
                style={{
                    position: "sticky",
                    top: 0,
                    zIndex: 100,
                    borderBottom: "1px solid var(--glass-border)",
                    background: "rgba(5, 6, 10, 0.6)",
                    backdropFilter: "blur(12px)",
                    WebkitBackdropFilter: "blur(12px)",
                }}
            >
                <div style={{ maxWidth: 1080, margin: "0 auto", padding: "0 24px", height: 72, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <Link href="/" style={{ textDecoration: "none", color: "var(--text)" }}>
                        <div style={{ fontWeight: 800, letterSpacing: -0.4, fontSize: 18, display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{ width: 20, height: 20, background: "var(--accent)", borderRadius: 6 }}></div>
                            Astraveda
                        </div>
                    </Link>
                    <nav style={{ display: "flex", gap: 32, fontSize: 14, fontWeight: 500, alignItems: "center" }}>
                        <Link href={"/pricing" as any} style={{ color: "var(--muted)", textDecoration: "none" }}>Pricing</Link>
                        <Link href={"/login" as any} style={{ color: "var(--text)", textDecoration: "none" }}>Log in</Link>
                        <Link href={"/signup" as any} className="cta" style={{ padding: "8px 20px", height: 36, fontSize: 13, borderRadius: 99 }}>
                            Start for free
                        </Link>
                    </nav>
                </div>
            </header>

            <main style={{ flex: 1 }}>{children}</main>

            <footer style={{ borderTop: "1px solid var(--border)", paddingTop: 80, paddingBottom: 40, marginTop: 0, background: "#080a0e" }}>
                <div className="container" style={{ padding: "0 24px", display: "grid", gridTemplateColumns: "1fr auto", gap: 64 }}>
                    <div>
                        <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{ width: 20, height: 20, background: "var(--accent)", borderRadius: 6 }}></div>
                            Astraveda
                        </div>
                        <p className="muted" style={{ maxWidth: 320, fontSize: 14, lineHeight: 1.6 }}>
                            The operating system for modern yoga studios. Calm, powerful, and built for growth.
                        </p>
                    </div>
                    <div style={{ display: "flex", gap: 64 }}>
                        <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
                            <div style={{ fontWeight: 700, color: "var(--text)", fontSize: 14 }}>Product</div>
                            <div style={{ display: "grid", gap: 12, fontSize: 14 }}>
                                <Link href={"/pricing" as any} className="muted" style={{ textDecoration: "none" }}>Pricing</Link>
                                <Link href={"/demo" as any} className="muted" style={{ textDecoration: "none" }}>Book a Demo</Link>
                                <Link href={"/login" as any} className="muted" style={{ textDecoration: "none" }}>Sign In</Link>
                            </div>
                        </div>
                        <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
                            <div style={{ fontWeight: 700, color: "var(--text)", fontSize: 14 }}>Legal</div>
                            <div style={{ display: "grid", gap: 12, fontSize: 14 }}>
                                <Link href={"/legal/terms" as any} className="muted" style={{ textDecoration: "none" }}>Terms</Link>
                                <Link href={"/legal/privacy" as any} className="muted" style={{ textDecoration: "none" }}>Privacy</Link>
                            </div>
                        </div>
                    </div>
                </div>
                <div style={{ maxWidth: 1080, margin: "64px auto 0", padding: "0 24px", paddingTop: 32, borderTop: "1px solid var(--border)", fontSize: 13, color: "var(--muted)", display: "flex", justifyContent: "space-between" }}>
                    <div>© 2026 Astraveda Inc. All rights reserved.</div>
                    <div style={{ display: "flex", gap: 16 }}>
                        <span>Twitter</span>
                        <span>LinkedIn</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
