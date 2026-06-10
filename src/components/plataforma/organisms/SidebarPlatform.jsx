"use client";

import { usePathname, useRouter } from "next/navigation";
import GlobalSearch from "@/components/plataforma/molecules/GlobalSearch";

const NAV_LINKS = [
  { href: "/app/dashboard",     label: "Dashboard",    icon: "dashboard" },
  { href: "/app/comunidade",    label: "Comunidade",   icon: "forum" },
  { href: "/app/cursos",        label: "Biblioteca",   icon: "auto_stories" },
  { href: "/app/projetos",      label: "Projetos",     icon: "work" },
  { href: "/app/mentoria",      label: "Mentoria",     icon: "psychology" },
  { href: "/app/podcast",       label: "Podcasts",     icon: "podcasts" },
  { href: "/app/eventos",       label: "Eventos",      icon: "event" },
  { href: "/app/certificados",  label: "Certificados", icon: "workspace_premium" },
  { href: "/app/progresso",     label: "Meu Progresso",icon: "trending_up" },
  { href: "/app/perfil",        label: "Meu Perfil",   icon: "person" },
];

export default function SidebarPlatform({ user, onClose, mobile }) {
  const pathname = usePathname();
  const router = useRouter();
  const initial = user?.displayName?.[0] || user?.email?.[0]?.toUpperCase() || "U";

  const navigate = (href) => { 
    if (onClose) onClose(); 
    router.push(href); 
  };

  return (
    <aside style={{
      width: "260px",
      height: "100vh",
      backgroundColor: "var(--color-background-secondary)",
      borderRight: "1px solid var(--color-border-default)",
      display: "flex",
      flexDirection: "column",
      padding: "24px 12px",
      flexShrink: 0,
      position: mobile ? "fixed" : "sticky",
      top: 0,
      left: 0,
      zIndex: mobile ? 200 : "auto",
      overflowY: "auto",
    }}>
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "8px 12px", marginBottom: "24px" }}>
        <div style={{
          width: "38px", height: "38px", borderRadius: "8px",
          backgroundColor: "rgba(124,58,237,0.15)",
          border: "1px solid rgba(124,58,237,0.3)",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
        }}>
          <span className="material-symbols-outlined" style={{ color: "var(--color-interactive-accent)", fontSize: "20px", fontVariationSettings: "'FILL' 1" }}>bubble_chart</span>
        </div>
        <div>
          <p style={{ fontFamily: "var(--font-family-heading)", fontWeight: 900, fontSize: "15px", letterSpacing: "0.12em", color: "var(--color-text-default)", margin: 0, lineHeight: 1 }}>LÚMINA</p>
          <p style={{ fontSize: "11px", color: "var(--color-interactive-accent)", margin: 0, marginTop: "3px", fontWeight: 500 }}>Premium Learning</p>
        </div>
      </div>

      <div style={{ padding: "0 12px" }}>
        <GlobalSearch onClose={onClose} />
      </div>

      {/* Nav */}
      <nav style={{ display: "flex", flexDirection: "column", gap: "4px", flex: 1 }}>
        {NAV_LINKS.map(({ href, label, icon }) => {
          const active = pathname === href || (href === "/app/cursos" && pathname.startsWith("/app/curso"));
          return (
            <button
              key={href}
              onClick={() => navigate(href)}
              style={{
                display: "flex", alignItems: "center", gap: "14px",
                padding: "11px 14px",
                borderRadius: "8px",
                border: "none",
                cursor: "pointer",
                textAlign: "left",
                fontSize: "14px",
                fontWeight: active ? 600 : 500,
                fontFamily: "var(--font-family-base)",
                color: active ? "var(--color-text-default)" : "var(--color-text-subtle)",
                backgroundColor: active ? "var(--color-background-tertiary)" : "transparent",
                transition: "all 0.15s",
                position: "relative",
                borderLeft: active ? "3px solid var(--color-interactive-accent)" : "3px solid transparent",
              }}
              onMouseEnter={(e) => { if (!active) { e.currentTarget.style.backgroundColor = "var(--color-background-tertiary)"; e.currentTarget.style.color = "var(--color-text-default)"; }}}
              onMouseLeave={(e) => { if (!active) { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = "var(--color-text-subtle)"; }}}
            >
              <span className="material-symbols-outlined" style={{ fontSize: "20px", fontVariationSettings: active ? "'FILL' 1" : "'FILL' 0", flexShrink: 0 }}>{icon}</span>
              {label}
            </button>
          );
        })}
      </nav>

      {/* Bottom */}
      <div style={{ borderTop: "1px solid var(--color-border-default)", paddingTop: "20px", display: "flex", flexDirection: "column", gap: "4px" }}>
        <button
          onClick={() => navigate("/app/configuracoes")}
          style={{
            display: "flex", alignItems: "center", gap: "14px",
            padding: "11px 14px", borderRadius: "8px",
            border: "none", cursor: "pointer", textAlign: "left",
            fontSize: "14px", fontWeight: 500,
            fontFamily: "var(--font-family-base)",
            color: "var(--color-text-subtle)",
            backgroundColor: "transparent",
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--color-background-tertiary)"; e.currentTarget.style.color = "var(--color-text-default)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = "var(--color-text-subtle)"; }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: "20px" }}>settings</span>
          Configurações
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 14px", marginTop: "4px" }}>
          <div style={{
            width: "36px", height: "36px", borderRadius: "50%",
            backgroundColor: "var(--color-interactive-accent)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontWeight: 700, fontSize: "14px",
            flexShrink: 0,
          }}>{initial}</div>
          <div style={{ minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: "13px", fontWeight: 600, color: "var(--color-text-default)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {user?.displayName || user?.email?.split("@")[0] || "Estudante"}
            </p>
            <p style={{ margin: 0, fontSize: "11px", color: "var(--color-text-subtle)" }}>Membro</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
