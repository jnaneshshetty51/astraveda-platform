"use client";

import { useEffect, useState, ReactNode } from "react";
import { api } from "@/lib/http";
import Link from "next/link";
import { usePathname } from "next/navigation";

type SessionInfo = {
  session: { tenantSlug: string; role: string };
  user?: { name?: string | null; email?: string | null };
};

export default function AppShell({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    let mounted = true;
    api<SessionInfo>("/api/auth/me")
      .then((res) => {
        if (mounted) setSession(res);
      })
      .catch(() => {
        /* ignore */
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  async function logout() {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } catch {
      /* ignore */
    } finally {
      window.location.href = "/login";
    }
  }

  const links = [
    { name: "Dashboard", href: "/dashboard" },
    { name: "Classes", href: "/classes" },
    { name: "Clients", href: "/clients" },
    { name: "Attendance", href: "/attendance" },
    { name: "Payments", href: "/payments" },
    { name: "Notifications", href: "/notifications" },
    { name: "Settings", href: "/settings" },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", minHeight: "100vh" }}>
      <aside style={{ borderRight: "1px solid var(--border)", background: "rgba(12, 15, 20, 0.5)", backdropFilter: "blur(20px)", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: 24, paddingBottom: 12 }}>
          <div style={{ fontWeight: 800, fontSize: 18, display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 24, height: 24, background: "var(--accent)", borderRadius: 6 }}></div>
            Astraveda
          </div>
        </div>

        <div style={{ padding: "0 12px", borderBottom: "1px solid rgba(255,255,255,0.05)", marginBottom: 12, paddingBottom: 12 }}>
          {loading ? <div className="muted" style={{ padding: 12, fontSize: 13 }}>Loading...</div> : session ? (
            <div className="card" style={{ border: "none", background: "rgba(255,255,255,0.03)", padding: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{session.session.tenantSlug}</div>
              <div className="muted" style={{ fontSize: 12 }}>{session.user?.name ?? "User"}</div>
            </div>
          ) : (
            <div style={{ padding: 12, fontSize: 13 }}>Not signed in</div>
          )}
        </div>

        <nav style={{ padding: "0 12px", display: "grid", gap: 4 }}>
          {links.map(link => {
            const isActive = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href as any}
                style={{
                  display: "block",
                  padding: "8px 12px",
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? "#fff" : "var(--muted)",
                  background: isActive ? "rgba(125, 214, 194, 0.1)" : "transparent",
                  textDecoration: "none",
                  transition: "all 0.1s ease"
                }}
              >
                {link.name}
              </Link>
            )
          })}
        </nav>

        <div style={{ marginTop: "auto", padding: 12 }}>
          <button
            onClick={logout}
            style={{
              width: "100%",
              textAlign: "left",
              padding: "8px 12px",
              background: "transparent",
              border: "none",
              color: "var(--muted)",
              fontSize: 14,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 8,
              opacity: 0.7
            }}
          >
            Log out
          </button>
        </div>
      </aside>
      <main style={{ padding: 40, overflowY: "auto" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          {children}
        </div>
      </main>
    </div>
  );
}
