"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import MentorCard from "@/components/plataforma/organisms/MentorCard";
import useMobile from "@/hooks/useMobile";

export default function MentoriaPage() {
  const isMobile = useMobile();
  const [showFilters, setShowFilters] = useState(false);
  const [mentores, setMentores] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState("");
  const [especialidadeFiltro, setEspecialidadeFiltro] = useState("Todas");

  useEffect(() => {
    async function carregar() {
      try {
        const q = query(collection(db, "mentores"), where("disponivel", "==", true));
        const snap = await getDocs(q);
        setMentores(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch {
        setMentores([]);
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, []);

  const especialidades = ["Todas", ...Array.from(new Set(mentores.map((m) => m.especialidade).filter(Boolean)))];

  const mentoresFiltrados = mentores.filter((m) => {
    const matchBusca = m.nome?.toLowerCase().includes(busca.toLowerCase()) ||
      m.especialidade?.toLowerCase().includes(busca.toLowerCase());
    const matchEsp = especialidadeFiltro === "Todas" || m.especialidade === especialidadeFiltro;
    return matchBusca && matchEsp;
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
              placeholder="Buscar mentores..."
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

          <div>
            <h4 style={{ color: "var(--color-text-subtle)", fontSize: "13px", fontWeight: 600, marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Especialidade
            </h4>
            {especialidades.map((esp) => (
              <label key={esp} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", cursor: "pointer" }}>
                <input
                  type="radio"
                  name="especialidade"
                  value={esp}
                  checked={especialidadeFiltro === esp}
                  onChange={() => setEspecialidadeFiltro(esp)}
                  style={{ accentColor: "var(--color-interactive-accent)" }}
                />
                <span style={{ color: "var(--color-text-default)", fontSize: "14px" }}>{esp}</span>
              </label>
            ))}
          </div>
        </aside>
      )}

      {/* Resultados */}
      <main style={{ flex: 1, minWidth: 0, width: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
          <h1 style={{ fontFamily: "var(--font-family-heading)", fontSize: "32px", fontWeight: 700, color: "var(--color-text-default)", letterSpacing: "-0.02em" }}>Mentoria</h1>
          <span className="body-small" style={{ color: "var(--color-text-subtle)" }}>
            {mentoresFiltrados.length} mentor{mentoresFiltrados.length !== 1 ? "es" : ""}
          </span>
        </div>

        {carregando ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}>
            <div className="spinner" />
          </div>
        ) : mentoresFiltrados.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px", color: "var(--color-text-subtle)" }}>
            <p className="body-default">Nenhum mentor encontrado.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${isMobile ? "100%" : "260px"}, 1fr))`, gap: "24px", paddingBottom: "60px" }}>
            {mentoresFiltrados.map((mentor) => (
              <MentorCard key={mentor.id} mentor={mentor} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
