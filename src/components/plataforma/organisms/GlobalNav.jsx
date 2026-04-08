"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";

export default function GlobalNav({ simplificado = false }) {
  const pathname = usePathname();
  const { user, role } = useAuth();

  const isActive = (path) => pathname.includes(path);
  const initial = user?.displayName?.[0] || user?.email?.[0]?.toUpperCase() || "U";

  return (
    <header style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 24px", height: "60px",
      backgroundColor: "var(--color-background-secondary)",
      borderBottom: "1px solid var(--color-border-default)",
      position: "sticky", top: 0, zIndex: 100,
    }}>
      {/* Esquerda: Logo */}
      <div style={{ flex: 1 }}>
        <Link href="/app/dashboard" style={{ textDecoration: "none" }}>
          <h2 style={{ fontFamily: "var(--font-family-heading)", color: "var(--color-interactive-accent)", fontWeight: 800, fontSize: "18px", margin: 0, letterSpacing: "-0.03em" }}>
            LÚMINA
          </h2>
        </Link>
      </div>

      {/* Centro: Navegação */}
      {!simplificado && (
        <nav style={{ display: "flex", gap: "32px", height: "100%", alignItems: "center", justifyContent: "center", flex: 1 }}>
          {[
            { href: "/app/dashboard", label: "Dashboard" },
            { href: "/app/cursos", label: "Cursos" },
            ...(role === "admin" ? [{ href: "/app/admin", label: "Administração" }] : []),
          ].map(({ href, label }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  height: "100%",
                  textDecoration: "none",
                  color: active ? "var(--color-interactive-accent)" : "var(--color-text-subtle)",
                  fontWeight: 500,
                  fontSize: "14px",
                  transition: "color 0.2s",
                }}
              >
                {label}
                {active && (
                  <span style={{
                    position: "absolute",
                    bottom: 0, left: 0, right: 0,
                    height: "2px",
                    backgroundColor: "var(--color-interactive-accent)",
                    borderRadius: "2px 2px 0 0"
                  }} />
                )}
              </Link>
            );
          })}
        </nav>
      )}

      {/* Direita: Avatar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", flex: 1 }}>
        <Link href="/app/perfil" style={{ textDecoration: "none" }}>
          <div style={{
            width: "34px", height: "34px",
            borderRadius: "50%",
            backgroundColor: "var(--color-interactive-accent)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontWeight: 600, fontSize: "14px",
            cursor: "pointer",
            transition: "transform 0.2s",
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.05)"}
          onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
          >
            {initial}
          </div>
        </Link>
      </div>
    </header>
  );
}
