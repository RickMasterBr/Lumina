"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import useMobile from "@/hooks/useMobile";

export default function GlobalNav({ simplificado = false }) {
  const pathname = usePathname();
  const { user, role } = useAuth();
  const isMobile = useMobile();
  const [drawerAberto, setDrawerAberto] = useState(false);

  const navLinks = [
    { href: "/app/dashboard", label: "Dashboard" },
    { href: "/app/cursos", label: "Cursos" },
    { href: "/app/podcast", label: "Podcast" },
    { href: "/app/mentoria", label: "Mentoria" },
    { href: "/app/projetos", label: "Projetos" },
    ...(role === "admin" ? [{ href: "/app/admin", label: "Administração" }] : []),
  ];

  const isActive = (href) => {
    if (href === "/app/dashboard") return pathname === "/app/dashboard";
    if (href === "/app/cursos") return pathname.startsWith("/app/cursos") || pathname.startsWith("/app/curso");
    return pathname.startsWith(href);
  };

  const initial = user?.displayName?.[0] || user?.email?.[0]?.toUpperCase() || "U";

  const fecharDrawer = () => setDrawerAberto(false);

  return (
    <>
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

        {/* Centro: Navegação (apenas desktop) */}
        {!simplificado && !isMobile && (
          <nav style={{ display: "flex", gap: "32px", height: "100%", alignItems: "center", justifyContent: "center", flex: 1 }}>
            {navLinks.map(({ href, label }) => {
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

        {/* Direita: Hambúrguer (mobile) + Avatar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", flex: 1, gap: "16px" }}>
          {/* Botão hambúrguer — apenas mobile */}
          {!simplificado && isMobile && (
            <button
              onClick={() => setDrawerAberto((v) => !v)}
              aria-label="Abrir menu"
              style={{
                background: "none", border: "none", cursor: "pointer",
                color: "var(--color-text-default)",
                display: "flex", alignItems: "center", padding: "4px",
              }}
            >
              {drawerAberto ? (
                /* Ícone X */
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                /* Ícone hambúrguer */
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              )}
            </button>
          )}

          {/* Avatar — sempre visível */}
          <Link href="/app/perfil" style={{ textDecoration: "none" }}>
            <div
              style={{
                width: "34px", height: "34px",
                borderRadius: "50%",
                backgroundColor: "var(--color-interactive-accent)",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff", fontWeight: 600, fontSize: "14px",
                cursor: "pointer",
                transition: "transform 0.2s",
                flexShrink: 0,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
              onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
            >
              {initial}
            </div>
          </Link>
        </div>
      </header>

      {/* Drawer mobile */}
      {!simplificado && isMobile && drawerAberto && (
        <nav
          style={{
            position: "fixed",
            top: "60px", left: 0,
            width: "100%",
            backgroundColor: "var(--color-background-secondary)",
            borderBottom: "1px solid var(--color-border-default)",
            zIndex: 99,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {navLinks.map(({ href, label }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={fecharDrawer}
                style={{
                  padding: "16px 24px",
                  textDecoration: "none",
                  fontSize: "15px",
                  fontWeight: active ? 600 : 500,
                  color: active ? "var(--color-interactive-accent)" : "var(--color-text-default)",
                  borderLeft: active ? "3px solid var(--color-interactive-accent)" : "3px solid transparent",
                  borderBottom: "1px solid var(--color-border-default)",
                  backgroundColor: active ? "var(--color-interactive-accent-subtle)" : "transparent",
                  transition: "background-color 0.15s",
                }}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      )}
    </>
  );
}
