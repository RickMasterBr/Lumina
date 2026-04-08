"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const LINKS = [
  { href: "/app/admin", label: "Dashboard", exact: true },
  { href: "/app/admin/cursos", label: "Cursos" },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href, exact) => exact ? pathname === href : pathname.startsWith(href) && !(pathname === "/app/admin");

  return (
    <aside style={{
      width: "220px", minHeight: "100%",
      backgroundColor: "var(--color-background-secondary)",
      borderRight: "1px solid var(--color-border-default)",
      padding: "28px 0",
      flexShrink: 0,
    }}>
      <div style={{ padding: "0 20px", marginBottom: "28px" }}>
        <h2 style={{ color: "var(--color-interactive-accent)", fontWeight: 700, fontSize: "16px" }}>
          LÚMINA ADMIN
        </h2>
      </div>

      <nav style={{ display: "flex", flexDirection: "column" }}>
        <button
          onClick={() => router.push("/app/dashboard")}
          style={{
            display: "block", margin: "0 12px 24px",
            padding: "8px 12px",
            backgroundColor: "transparent",
            color: "var(--color-text-subtle)",
            fontSize: "13px", fontWeight: 500, cursor: "pointer", textAlign: "left",
            border: "none"
          }}
        >
          ← Voltar para o site
        </button>

        {LINKS.map(({ href, label, exact }) => {
          const active = isActive(href, exact);
          return (
            <Link
              key={href}
              href={href}
              style={{
                display: "block",
                padding: "12px 20px",
                textDecoration: "none",
                fontSize: "14px",
                fontWeight: active ? 600 : 500,
                color: active ? "var(--color-interactive-accent)" : "var(--color-text-subtle)",
                backgroundColor: active ? "var(--color-interactive-accent-subtle)" : "transparent",
                borderLeft: active ? "3px solid var(--color-interactive-accent)" : "3px solid transparent",
                transition: "all 0.2s",
              }}
            >
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
