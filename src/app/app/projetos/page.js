"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import ProjectCard from "@/components/plataforma/organisms/ProjectCard";
import useMobile from "@/hooks/useMobile";

const STATUS_CONFIG = {
  aberto: { label: "Aberto", bg: "rgba(0,191,165,0.15)", color: "var(--color-feedback-success)" },
  em_andamento: { label: "Em andamento", bg: "rgba(255,193,7,0.15)", color: "var(--color-feedback-warning)" },
  concluido: { label: "Concluído", bg: "rgba(255,255,255,0.08)", color: "var(--color-text-subtle)" },
};

const STATUS_FILTROS = ["Todos", "aberto", "em_andamento", "concluido"];

export default function ProjetosPage() {
  const isMobile = useMobile();
  const [showFilters, setShowFilters] = useState(false);
  const [projetos, setProjetos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState("");
  const [statusFiltro, setStatusFiltro] = useState("Todos");
  const [categoriaFiltro, setCategoriaFiltro] = useState("Todas");

  useEffect(() => {
    async function carregar() {
      try {
        const q = query(collection(db, "projetos"), where("publicado", "==", true));
        const snap = await getDocs(q);
        setProjetos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch {
        setProjetos([]);
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, []);

  const categorias = ["Todas", ...Array.from(new Set(projetos.map((p) => p.categoria).filter(Boolean)))];

  const projetosFiltrados = projetos.filter((p) => {
    const matchBusca = p.titulo?.toLowerCase().includes(busca.toLowerCase()) ||
      p.cliente?.toLowerCase().includes(busca.toLowerCase());
    const matchStatus = statusFiltro === "Todos" || p.status === statusFiltro;
    const matchCat = categoriaFiltro === "Todas" || p.categoria === categoriaFiltro;
    return matchBusca && matchStatus && matchCat;
  });

  return (
    <div style={{ 
      display: "flex", 
      flexDirection: isMobile ? "column" : "row", 
      gap: "32px",
      width: "100%"
    }}>
      {/* Botão de Filtros no Mobile */}
      {isMobile && (
        <button 
          onClick={() => setShowFilters(!showFilters)}
          style={{
            width: "100%", padding: "12px", 
            backgroundColor: "var(--color-background-secondary)",
            border: "1px solid var(--color-border-default)", borderRadius: "8px",
            color: "var(--color-text-default)", fontSize: "14px", fontWeight: 600,
            display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
            cursor: "pointer", transition: "all 0.2s"
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: "20px" }}>filter_list</span>
          {showFilters ? "Ocultar Filtros" : "Mostrar Filtros"}
        </button>
      )}

      {/* Sidebar filtros */}
      {(!isMobile || showFilters) && (
        <aside style={{
          width: isMobile ? "100%" : "240px",
          flexShrink: 0,
          boxSizing: "border-box",
          padding: isMobile ? "20px" : "0",
          backgroundColor: isMobile ? "var(--color-background-secondary)" : "transparent",
          border: isMobile ? "1px solid var(--color-border-default)" : "none",
          borderRadius: isMobile ? "8px" : "0",
        }}>
          <h2 style={{ fontFamily: "var(--font-family-heading)", fontSize: "18px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "20px" }}>Filtros</h2>

          <div style={{ marginBottom: "20px" }}>
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar projetos..."
              style={{
                width: "100%", padding: "10px 14px",
                backgroundColor: "var(--color-background-secondary)",
                border: "1px solid var(--color-border-default)",
                borderRadius: "6px",
                color: "var(--color-text-default)",
                fontSize: "14px", outline: "none", boxSizing: "border-box",
              }}
            />
          </div>

          <div style={{ marginBottom: "20px" }}>
            <h4 style={{ color: "var(--color-text-subtle)", fontSize: "13px", fontWeight: 600, marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Status
            </h4>
            {STATUS_FILTROS.map((s) => (
              <label key={s} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", cursor: "pointer" }}>
                <input
                  type="radio"
                  name="status"
                  value={s}
                  checked={statusFiltro === s}
                  onChange={() => setStatusFiltro(s)}
                  style={{ accentColor: "var(--color-interactive-accent)" }}
                />
                <span style={{ color: "var(--color-text-default)", fontSize: "14px" }}>
                  {s === "Todos" ? "Todos" : STATUS_CONFIG[s]?.label || s}
                </span>
              </label>
            ))}
          </div>

          <div>
            <h4 style={{ color: "var(--color-text-subtle)", fontSize: "13px", fontWeight: 600, marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Categoria
            </h4>
            {categorias.map((cat) => (
              <label key={cat} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", cursor: "pointer" }}>
                <input
                  type="radio"
                  name="categoria"
                  value={cat}
                  checked={categoriaFiltro === cat}
                  onChange={() => setCategoriaFiltro(cat)}
                  style={{ accentColor: "var(--color-interactive-accent)" }}
                />
                <span style={{ color: "var(--color-text-default)", fontSize: "14px" }}>{cat}</span>
              </label>
            ))}
          </div>
        </aside>
      )}

      {/* Resultados */}
      <main style={{ flex: 1, minWidth: 0, width: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
          <h1 style={{ fontFamily: "var(--font-family-heading)", fontSize: "32px", fontWeight: 700, color: "var(--color-text-default)", letterSpacing: "-0.02em" }}>Projetos</h1>
          <span className="body-small" style={{ color: "var(--color-text-subtle)" }}>
            {projetosFiltrados.length} projeto{projetosFiltrados.length !== 1 ? "s" : ""}
          </span>
        </div>

        {carregando ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}>
            <div className="spinner" />
          </div>
        ) : projetosFiltrados.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px", color: "var(--color-text-subtle)" }}>
            <p className="body-default">Nenhum projeto encontrado.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${isMobile ? "100%" : "280px"}, 1fr))`, gap: "24px", paddingBottom: "60px" }}>
            {projetosFiltrados.map((projeto) => (
              <ProjectCard key={projeto.id} projeto={projeto} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
