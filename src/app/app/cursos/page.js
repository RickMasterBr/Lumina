"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import useMobile from "@/hooks/useMobile";

// ─── Sidebar link data ──────────────────────────────────────────────
const NAV_LINKS = [
  { href: "/app/dashboard", label: "Dashboard",  icon: "dashboard" },
  { href: "/app/cursos",    label: "Biblioteca",  icon: "auto_stories" },
  { href: "/app/perfil",    label: "Meus Cursos", icon: "school" },
  { href: "/app/mentoria",  label: "Suporte",     icon: "help" },
];

// ─── Sidebar ─────────────────────────────────────────────────────────
function Sidebar({ user, onClose, mobile }) {
  const pathname = usePathname();
  const router = useRouter();
  const initial = user?.displayName?.[0] || user?.email?.[0]?.toUpperCase() || "U";

  const navigate = (href) => { if (onClose) onClose(); router.push(href); };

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
      <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "8px 12px", marginBottom: "40px" }}>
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
          onClick={() => navigate("/app/perfil")}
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

// ─── Course Card (standard) ───────────────────────────────────────────
function CourseCardStandard({ curso, onClick }) {
  const [hovered, setHovered] = useState(false);
  const nivel = curso.nivel || "Iniciante";
  return (
    <article
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        backgroundColor: "var(--color-background-secondary)",
        border: `1px solid ${hovered ? "var(--color-border-subtle)" : "var(--color-border-default)"}`,
        borderRadius: "12px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        cursor: "pointer",
        transition: "border-color 0.25s, box-shadow 0.25s",
        boxShadow: hovered ? "0 0 0 1px rgba(124,58,237,0.2), 0 8px 24px rgba(0,0,0,0.25)" : "none",
      }}
    >
      {/* Thumbnail */}
      <div style={{ aspectRatio: "16/9", position: "relative", overflow: "hidden", backgroundColor: "var(--color-background-tertiary)", borderBottom: "1px solid var(--color-border-default)" }}>
        {curso.thumbnail
          ? <img src={curso.thumbnail} alt={curso.titulo} style={{ width: "100%", height: "100%", objectFit: "cover", transform: hovered ? "scale(1.05)" : "scale(1)", transition: "transform 0.6s" }} />
          : <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg, rgba(124,58,237,0.2), rgba(124,58,237,0.05))", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span className="material-symbols-outlined" style={{ fontSize: "40px", color: "rgba(124,58,237,0.4)", fontVariationSettings: "'FILL' 1" }}>auto_stories</span>
            </div>
        }
        <div style={{ position: "absolute", top: "10px", left: "10px", backgroundColor: "var(--color-background-primary)", border: "1px solid var(--color-border-default)", borderRadius: "4px", padding: "2px 8px" }}>
          <span style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--color-text-default)" }}>{curso.categoria || "Curso"}</span>
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: "18px", display: "flex", flexDirection: "column", flex: 1 }}>
        <h3 style={{ margin: "0 0 8px", fontSize: "16px", fontWeight: 600, lineHeight: 1.35, color: "var(--color-text-default)", fontFamily: "var(--font-family-heading)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {curso.titulo}
        </h3>
        <p style={{ margin: "0 0 16px", fontSize: "14px", lineHeight: 1.55, color: "var(--color-text-subtle)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", flex: 1 }}>
          {curso.descricao || "Explore este curso e expanda seus conhecimentos."}
        </p>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "1px solid var(--color-border-subtle)", paddingTop: "14px" }}>
          <span style={{ fontSize: "13px", fontWeight: 500, color: "var(--color-text-default)" }}>{curso.instrutor || "Instrutor"}</span>
          <div style={{ display: "flex", gap: "12px", fontSize: "12px", color: "var(--color-text-subtle)" }}>
            {curso.aulas?.length > 0 && (
              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>play_circle</span>
                {curso.aulas.length} aulas
              </span>
            )}
            <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>signal_cellular_alt</span>
              {nivel}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

// ─── Course Card (featured — wide) ────────────────────────────────────
function CourseCardFeatured({ curso, onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <article
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        backgroundColor: "var(--color-background-secondary)",
        border: `1px solid ${hovered ? "rgba(124,58,237,0.4)" : "var(--color-border-default)"}`,
        borderRadius: "12px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "row",
        cursor: "pointer",
        transition: "border-color 0.25s, box-shadow 0.25s",
        boxShadow: hovered ? "0 0 0 1px rgba(124,58,237,0.2), 0 12px 32px rgba(0,0,0,0.3)" : "none",
        gridColumn: "span 2",
      }}
    >
      {/* Thumbnail */}
      <div style={{ width: "45%", minHeight: "260px", position: "relative", overflow: "hidden", backgroundColor: "var(--color-background-tertiary)", flexShrink: 0 }}>
        {curso.thumbnail
          ? <img src={curso.thumbnail} alt={curso.titulo} style={{ width: "100%", height: "100%", objectFit: "cover", transform: hovered ? "scale(1.05)" : "scale(1)", transition: "transform 0.7s" }} />
          : <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg, rgba(124,58,237,0.35), rgba(124,58,237,0.08))", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span className="material-symbols-outlined" style={{ fontSize: "64px", color: "rgba(124,58,237,0.5)", fontVariationSettings: "'FILL' 1" }}>auto_stories</span>
            </div>
        }
        <div style={{ position: "absolute", top: "14px", left: "14px", backgroundColor: "var(--color-background-primary)", border: "1px solid var(--color-border-default)", borderRadius: "4px", padding: "3px 10px" }}>
          <span style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--color-text-default)" }}>Destaque</span>
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, padding: "32px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <span className="material-symbols-outlined" style={{ fontSize: "14px", color: "var(--color-interactive-accent)" }}>terminal</span>
            <span style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--color-interactive-accent)" }}>{curso.categoria || "Desenvolvimento"}</span>
          </div>
          <h3 style={{ margin: "0 0 12px", fontSize: "26px", fontWeight: 700, lineHeight: 1.2, color: "var(--color-text-default)", fontFamily: "var(--font-family-heading)" }}>
            {curso.titulo}
          </h3>
          <p style={{ margin: 0, fontSize: "15px", lineHeight: 1.65, color: "var(--color-text-subtle)", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {curso.descricao || "Aprofunde seus conhecimentos e domine os conceitos essenciais deste campo."}
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "1px solid var(--color-border-subtle)", paddingTop: "20px", marginTop: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "50%", backgroundColor: "var(--color-interactive-accent)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: 700, color: "#fff", flexShrink: 0 }}>
              {curso.instrutor?.[0] || "?"}
            </div>
            <span style={{ fontSize: "14px", fontWeight: 500, color: "var(--color-text-default)" }}>{curso.instrutor || "Instrutor"}</span>
          </div>
          <div style={{ display: "flex", gap: "16px", fontSize: "12px", color: "var(--color-text-subtle)" }}>
            {curso.aulas?.length > 0 && (
              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <span className="material-symbols-outlined" style={{ fontSize: "15px" }}>schedule</span>
                {curso.aulas.length} aulas
              </span>
            )}
            <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <span className="material-symbols-outlined" style={{ fontSize: "15px" }}>signal_cellular_alt</span>
              {curso.nivel || "Iniciante"}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────
const CATEGORIAS_DEFAULT = ["Todos", "Desenvolvimento", "Design", "Negócios", "Dados"];

export default function CursosPage() {
  const router = useRouter();
  const { user } = useAuth();
  const isMobile = useMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [cursos, setCursos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState("");
  const [categoriaAtiva, setCategoriaAtiva] = useState("Todos");

  useEffect(() => {
    async function carregar() {
      try {
        const q = query(collection(db, "cursos"), where("publicado", "==", true));
        const snap = await getDocs(q);
        setCursos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch { setCursos([]); } finally { setCarregando(false); }
    }
    carregar();
  }, []);

  const categorias = ["Todos", ...Array.from(new Set(cursos.map((c) => c.categoria).filter(Boolean)))];
  const allCats = categorias.length > 1 ? categorias : CATEGORIAS_DEFAULT;

  const cursosFiltrados = cursos.filter((c) => {
    const matchBusca = !busca || c.titulo?.toLowerCase().includes(busca.toLowerCase()) || c.instrutor?.toLowerCase().includes(busca.toLowerCase());
    const matchCat = categoriaAtiva === "Todos" || c.categoria === categoriaAtiva;
    return matchBusca && matchCat;
  });

  const [featured, ...resto] = cursosFiltrados;

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "var(--color-background-primary)", color: "var(--color-text-default)", fontFamily: "var(--font-family-base)", position: "relative" }}>
      {/* Overlay mobile */}
      {isMobile && sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.6)", zIndex: 199 }} />
      )}

      {/* Sidebar */}
      {(!isMobile || sidebarOpen) && (
        <Sidebar user={user} mobile={isMobile} onClose={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <main style={{ flex: 1, minHeight: "100vh", overflowY: "auto", overflowX: "hidden" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: isMobile ? "24px 16px 40px" : "48px 40px 60px" }}>

          {/* Mobile header bar */}
          {isMobile && (
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "28px" }}>
              <button onClick={() => setSidebarOpen(true)} style={{ background: "none", border: "1px solid var(--color-border-default)", borderRadius: "8px", color: "var(--color-text-default)", cursor: "pointer", padding: "8px 10px", display: "flex", alignItems: "center" }}>
                <span className="material-symbols-outlined" style={{ fontSize: "20px" }}>menu</span>
              </button>
              <span style={{ fontFamily: "var(--font-family-heading)", fontWeight: 800, fontSize: "16px", color: "var(--color-interactive-accent)", letterSpacing: "0.1em" }}>LÚMINA</span>
            </div>
          )}

          {/* Page header */}
          <header style={{ marginBottom: "40px" }}>
            <h1 style={{ margin: "0 0 10px", fontSize: isMobile ? "36px" : "52px", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em", fontFamily: "var(--font-family-heading)", color: "var(--color-text-default)" }}>
              Biblioteca
            </h1>
            <p style={{ margin: 0, fontSize: "17px", lineHeight: 1.6, color: "var(--color-text-subtle)", maxWidth: "600px" }}>
              Descubra inteligência estruturada. Navegue pelo nosso catálogo de cursos desenhados para crescimento real.
            </p>
          </header>

          {/* Search + filters */}
          <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: "14px", marginBottom: "40px", alignItems: isMobile ? "stretch" : "center", justifyContent: "space-between" }}>
            {/* Search */}
            <div style={{ position: "relative", width: isMobile ? "100%" : "420px", flexShrink: 0 }}>
              <span className="material-symbols-outlined" style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", fontSize: "20px", color: "var(--color-text-muted)", pointerEvents: "none" }}>search</span>
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar cursos, instrutores..."
                style={{
                  width: "100%", boxSizing: "border-box",
                  padding: "13px 16px 13px 44px",
                  backgroundColor: "var(--color-background-secondary)",
                  border: "1px solid var(--color-border-default)",
                  borderRadius: "10px",
                  color: "var(--color-text-default)",
                  fontSize: "15px",
                  outline: "none",
                  transition: "border-color 0.2s",
                }}
                onFocus={(e) => { e.target.style.borderColor = "var(--color-interactive-accent)"; e.target.style.boxShadow = "0 0 0 1px var(--color-interactive-accent)"; }}
                onBlur={(e) => { e.target.style.borderColor = "var(--color-border-default)"; e.target.style.boxShadow = "none"; }}
              />
            </div>

            {/* Category pills */}
            <div style={{ display: "flex", gap: "8px", overflowX: "auto", paddingBottom: "4px", flexShrink: 1 }}>
              {allCats.map((cat) => {
                const active = categoriaAtiva === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setCategoriaAtiva(cat)}
                    style={{
                      flexShrink: 0,
                      padding: "8px 18px",
                      borderRadius: "10px",
                      border: active ? "1px solid var(--color-interactive-accent)" : "1px solid var(--color-border-default)",
                      backgroundColor: active ? "var(--color-interactive-accent)" : "var(--color-background-secondary)",
                      color: active ? "#fff" : "var(--color-text-subtle)",
                      fontSize: "13px",
                      fontWeight: 500,
                      cursor: "pointer",
                      transition: "all 0.15s",
                      fontFamily: "var(--font-family-base)",
                    }}
                    onMouseEnter={(e) => { if (!active) { e.currentTarget.style.color = "var(--color-text-default)"; e.currentTarget.style.borderColor = "var(--color-text-subtle)"; }}}
                    onMouseLeave={(e) => { if (!active) { e.currentTarget.style.color = "var(--color-text-subtle)"; e.currentTarget.style.borderColor = "var(--color-border-default)"; }}}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grid */}
          {carregando ? (
            <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}><div className="spinner" /></div>
          ) : cursosFiltrados.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px", color: "var(--color-text-subtle)" }}>
              <span className="material-symbols-outlined" style={{ fontSize: "48px", display: "block", marginBottom: "12px" }}>search_off</span>
              <p style={{ fontSize: "16px" }}>Nenhum curso encontrado.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: "20px" }}>
              {/* Featured (first) */}
              {featured && !isMobile ? (
                <CourseCardFeatured
                  curso={featured}
                  onClick={() => router.push(`/app/curso/detalhes?id=${featured.id}`)}
                />
              ) : featured ? (
                <CourseCardStandard
                  curso={featured}
                  onClick={() => router.push(`/app/curso/detalhes?id=${featured.id}`)}
                />
              ) : null}

              {/* Rest */}
              {resto.map((curso) => (
                <CourseCardStandard
                  key={curso.id}
                  curso={curso}
                  onClick={() => router.push(`/app/curso/detalhes?id=${curso.id}`)}
                />
              ))}
            </div>
          )}

          {/* Load more */}
          {cursosFiltrados.length > 0 && (
            <div style={{ display: "flex", justifyContent: "center", marginTop: "48px" }}>
              <button style={{
                padding: "12px 28px", borderRadius: "10px",
                backgroundColor: "var(--color-background-secondary)",
                border: "1px solid var(--color-border-default)",
                color: "var(--color-text-default)",
                fontSize: "14px", fontWeight: 500,
                cursor: "pointer", fontFamily: "var(--font-family-base)",
                display: "flex", alignItems: "center", gap: "8px",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--color-background-tertiary)"; e.currentTarget.style.borderColor = "var(--color-text-subtle)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "var(--color-background-secondary)"; e.currentTarget.style.borderColor = "var(--color-border-default)"; }}
              >
                Carregar mais cursos
                <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>expand_more</span>
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
