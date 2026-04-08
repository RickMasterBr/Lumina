"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";

export default function GlobalNav({ simplificado = false }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();

  const isActive = (path) => pathname.includes(path);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const initial = user?.displayName?.[0] || user?.email?.[0]?.toUpperCase() || "U";

  return (
    <header style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 24px", height: "60px",
      backgroundColor: "var(--color-background-secondary)",
      borderBottom: "1px solid var(--color-border-default)",
      position: "sticky", top: 0, zIndex: 100,
    }}>
      <div>
        <Link href="/app/dashboard" style={{ textDecoration: "none" }}>
          <h2 style={{ color: "var(--color-interactive-accent)", fontWeight: 700, fontSize: "20px", margin: 0 }}>
            LÚMINA
          </h2>
        </Link>
      </div>

      {!simplificado && (
        <nav style={{ display: "flex", gap: "24px" }}>
          {[
            { href: "/app/dashboard", label: "Dashboard" },
            { href: "/app/cursos", label: "Cursos" },
          ].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              style={{
                textDecoration: "none",
                color: isActive(href) ? "var(--color-interactive-accent)" : "var(--color-text-subtle)",
                fontWeight: isActive(href) ? 600 : 400,
                fontSize: "15px",
                transition: "color 0.2s",
              }}
            >
              {label}
            </Link>
          ))}
        </nav>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <button
          onClick={handleLogout}
          style={{
            background: "none", border: "1px solid var(--color-border-default)",
            borderRadius: "var(--border-radius-medium)",
            color: "var(--color-text-subtle)", padding: "6px 12px",
            fontSize: "13px", cursor: "pointer",
          }}
        >
          Sair
        </button>
        <Link href="/app/perfil" style={{ textDecoration: "none" }}>
          <div style={{
            width: "36px", height: "36px",
            borderRadius: "50%",
            backgroundColor: "var(--color-interactive-accent)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontWeight: 700, fontSize: "15px",
            cursor: "pointer",
          }}>
            {initial}
          </div>
        </Link>
      </div>
    </header>
  );
}
