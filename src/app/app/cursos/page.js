"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import useMobile from "@/hooks/useMobile";



function CourseCardStandard({ curso, onClick }) {
  const [hovered, setHovered] = useState(false);
  const nivel = curso.nivel || "Iniciante";
  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        zIndex: hovered ? 10 : 1,
        borderRadius: "6px",
        cursor: "pointer",
      }}
    >
      <div style={{
        backgroundColor: "var(--color-background-secondary)",
        border: `1px solid ${hovered ? "var(--color-interactive-accent)" : "var(--color-border-default)"}`,
        borderRadius: "6px",
        display: "flex",
        flexDirection: "column",
        overflow: "visible",
        transform: hovered ? "scale(1.08)" : "scale(1)",
        transition: "all 0.3s cubic-bezier(0.25, 1, 0.5, 1)",
        transitionDelay: hovered ? "0.4s" : "0s",
        boxShadow: hovered ? "0 20px 40px rgba(0,0,0,0.6)" : "none",
        position: "relative",
      }}>
        {/* Parte Visível (Base) */}
        <div style={{ overflow: "hidden", borderRadius: "6px 6px 0 0" }} onClick={onClick}>
          {/* Thumbnail */}
          <div style={{ aspectRatio: "16/9", position: "relative", backgroundColor: "var(--color-background-tertiary)", borderBottom: "1px solid var(--color-border-default)" }}>
            {curso.thumbnail ? (
              <img src={curso.thumbnail} alt={curso.titulo} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg, rgba(124,58,237,0.2), rgba(124,58,237,0.05))", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span className="material-symbols-outlined" style={{ fontSize: "40px", color: "rgba(124,58,237,0.4)", fontVariationSettings: "'FILL' 1" }}>auto_stories</span>
              </div>
            )}
            <div style={{ position: "absolute", top: "10px", left: "10px", backgroundColor: "var(--color-background-primary)", border: "1px solid var(--color-border-default)", borderRadius: "4px", padding: "2px 8px" }}>
              <span style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--color-text-default)" }}>{curso.categoria || "Curso"}</span>
            </div>
          </div>

          {/* Info Base */}
          <div style={{ padding: "16px 18px", backgroundColor: "var(--color-background-secondary)", position: "relative", zIndex: 2 }}>
            <h3 style={{ margin: "0 0 8px", fontSize: "16px", fontWeight: 600, lineHeight: 1.35, color: "var(--color-text-default)", fontFamily: "var(--font-family-heading)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
              {curso.titulo}
            </h3>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: "13px", fontWeight: 500, color: "var(--color-text-default)" }}>{curso.instrutor || "Instrutor"}</span>
              <div style={{ display: "flex", gap: "12px", fontSize: "12px", color: "var(--color-text-subtle)" }}>
                {curso.aulas?.length > 0 && (
                  <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>play_circle</span>
                    {curso.aulas.length}
                  </span>
                )}
                <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>signal_cellular_alt</span>
                  {nivel}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Gaveta Suspensa (Pop-up Hover) */}
        <div style={{
          position: "absolute",
          top: "100%",
          left: "-1px", right: "-1px",
          backgroundColor: "var(--color-background-secondary)",
          borderLeft: `1px solid ${hovered ? "var(--color-interactive-accent)" : "transparent"}`,
          borderRight: `1px solid ${hovered ? "var(--color-interactive-accent)" : "transparent"}`,
          borderBottom: `1px solid ${hovered ? "var(--color-interactive-accent)" : "transparent"}`,
          borderTop: "none",
          borderRadius: "0 0 6px 6px",
          padding: hovered ? "16px 18px" : "0 18px",
          maxHeight: hovered ? "200px" : "0",
          opacity: hovered ? 1 : 0,
          visibility: hovered ? "visible" : "hidden",
          transition: "all 0.3s cubic-bezier(0.25, 1, 0.5, 1)",
          transitionDelay: hovered ? "0.4s" : "0s",
          boxShadow: hovered ? "0 20px 40px rgba(0,0,0,0.6)" : "none",
          overflow: "hidden",
          zIndex: 1,
        }}>
          <p style={{ margin: "0 0 16px", fontSize: "13px", lineHeight: 1.5, color: "var(--color-text-subtle)", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {curso.descricao || "Explore este curso e expanda seus conhecimentos."}
          </p>
          <button onClick={onClick} style={{
            width: "100%", padding: "10px",
            backgroundColor: "var(--color-interactive-accent)",
            color: "#fff", border: "none", borderRadius: "6px",
            fontSize: "14px", fontWeight: 600, cursor: "pointer",
            transition: "opacity 0.2s"
          }}
          onMouseEnter={(e) => e.currentTarget.style.opacity = "0.8"}
          onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
          >
            Acessar Curso
          </button>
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
        border: `1px solid ${hovered ? "var(--color-interactive-accent)" : "var(--color-border-default)"}`,
        borderRadius: "6px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "row",
        cursor: "pointer",
        position: "relative",
        zIndex: hovered ? 10 : 1,
        transform: hovered ? "scale(1.02)" : "scale(1)",
        transition: "all 0.3s cubic-bezier(0.25, 1, 0.5, 1)",
        transitionDelay: hovered ? "0.4s" : "0s",
        boxShadow: hovered ? "0 20px 40px rgba(0,0,0,0.5)" : "none",
        gridColumn: "span 2",
      }}
    >
      {/* Thumbnail */}
      <div style={{ width: "45%", minHeight: "260px", position: "relative", overflow: "hidden", backgroundColor: "var(--color-background-tertiary)", flexShrink: 0 }}>
        {curso.thumbnail
          ? <img src={curso.thumbnail} alt={curso.titulo} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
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
    <div>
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
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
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
  );
}
