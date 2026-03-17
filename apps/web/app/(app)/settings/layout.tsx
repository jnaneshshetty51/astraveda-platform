"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

const tabs = [
    { name: "My Profile", href: "/settings/profile" },
    { name: "Tenant", href: "/settings/tenant" },
    { name: "Billing", href: "/settings/billing" },
];

export default function SettingsLayout({ children }: { children: ReactNode }) {
    const pathname = usePathname();

    return (
        <div style={{ maxWidth: 800 }}>
            <h1 style={{ marginBottom: 24 }}>Settings</h1>

            <div style={{ display: "flex", gap: 24, borderBottom: "1px solid var(--border)", marginBottom: 24 }}>
                {tabs.map((tab) => {
                    const isActive = pathname.startsWith(tab.href);
                    return (
                        <Link
                            key={tab.href}
                            href={tab.href as any}
                            style={{
                                padding: "8px 0",
                                color: isActive ? "var(--text)" : "var(--muted)",
                                fontWeight: isActive ? 500 : 400,
                                borderBottom: isActive ? "2px solid var(--accent)" : "2px solid transparent",
                                marginBottom: -1,
                                textDecoration: "none",
                                fontSize: 14,
                            }}
                        >
                            {tab.name}
                        </Link>
                    );
                })}
            </div>

            <div>{children}</div>
        </div>
    );
}
