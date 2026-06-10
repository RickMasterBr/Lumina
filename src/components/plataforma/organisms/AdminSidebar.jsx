"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const LINKS = [
  { href: "/app/admin", label: "Dashboard", exact: true },
  { href: "/app/admin/cursos", label: "Cursos" },
  { href: "/app/admin/trilhas", label: "Trilhas" },
  { href: "/app/admin/podcast", label: "Podcast" },
  { href: "/app/admin/mentoria", label: "Mentoria", exact: true },
  { href: "/app/admin/mentoria/solicitacoes", label: "Solicitações", sub: true },
  { href: "/app/admin/projetos", label: "Projetos", exact: true },
  { href: "/app/admin/projetos/candidaturas", label: "Candidaturas", sub: true },
  { href: "/app/admin/validacao", label: "Validação", sub: true },
  { href: "/app/admin/usuarios", label: "Usuários" },
  { href: "/app/admin/moderacao", label: "Moderação" },
  { href: "/app/admin/relatorios", label: "Relatórios" },
];

export default function AdminSidebar({ onLinkClick }) {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href, exact) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href) && !(pathname === "/app/admin");
  };

  const handleClick = (href) => {
    if (onLinkClick) onLinkClick();
    router.push(href);
  };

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
          onClick={() => handleClick("/app/dashboard")}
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

        {LINKS.map(({ href, label, exact, sub }) => {
          const active = isActive(href, exact);
          return (
            <Link
              key={href}
              href={href}
              onClick={onLinkClick}
              style={{
                display: "block",
                padding: sub ? "9px 20px 9px 36px" : "12px 20px",
                textDecoration: "none",
                fontSize: sub ? "13px" : "14px",
                fontWeight: active ? 600 : 500,
                color: active ? "var(--color-interactive-accent)" : "var(--color-text-subtle)",
                backgroundColor: active ? "var(--color-interactive-accent-subtle)" : "transparent",
                borderLeft: active ? "3px solid var(--color-interactive-accent)" : "3px solid transparent",
                transition: "all 0.2s",
              }}
            >
              {sub ? `↳ ${label}` : label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
