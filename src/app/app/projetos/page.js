"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

const STATUS_CONFIG = {
  aberto: { label: "Aberto", bg: "rgba(0,191,165,0.15)", color: "var(--color-feedback-success)" },
  em_andamento: { label: "Em andamento", bg: "rgba(255,193,7,0.15)", color: "var(--color-feedback-warning)" },
  concluido: { label: "Concluído", bg: "rgba(255,255,255,0.08)", color: "var(--color-text-subtle)" },
};

const STATUS_FILTROS = ["Todos", "aberto", "em_andamento", "concluido"];

export default function ProjetosPage() {
  const router = useRouter();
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
    <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: "20px" }}>
      {/* Sidebar filtros */}
      <aside>
        <h2 className="heading-3" style={{ color: "var(--color-text-default)", marginBottom: "20px" }}>Filtros</h2>

        <div style={{ marginBottom: "20px" }}>
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar projetos..."
            style={{
              width: "100%", padding: "10px 12px",
              backgroundColor: "var(--color-background-secondary)",
              border: "1px solid var(--color-border-default)",
              borderRadius: "var(--border-radius-medium)",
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

      {/* Resultados */}
      <main>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <h1 className="heading-2" style={{ color: "var(--color-text-default)" }}>Projetos</h1>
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
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
            {projetosFiltrados.map((projeto) => {
              const st = STATUS_CONFIG[projeto.status] || STATUS_CONFIG.concluido;
              return (
                <article
                  key={projeto.id}
                  onClick={() => router.push(`/app/projetos/detalhes?id=${projeto.id}`)}
                  style={{
                    backgroundColor: "var(--color-background-secondary)",
                    border: "1px solid var(--color-border-default)",
                    borderRadius: "8px",
                    overflow: "hidden", cursor: "pointer",
                    display: "flex", flexDirection: "column",
                    transition: "border-color 0.2s ease-in-out",
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = "var(--color-interactive-accent)"}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--color-border-default)"}
                >
                  {projeto.thumbnail && (
                    <div style={{ height: "160px", overflow: "hidden" }}>
                      <img src={projeto.thumbnail} alt={projeto.titulo} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </div>
                  )}
                  <div style={{ padding: "16px", display: "flex", flexDirection: "column", flexGrow: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
                      <span style={{
                        fontSize: "11px", fontWeight: 600, padding: "3px 8px",
                        borderRadius: "var(--border-radius-pill)",
                        backgroundColor: st.bg, color: st.color,
                      }}>
                        {st.label}
                      </span>
                      {projeto.categoria && (
                        <span style={{ color: "var(--color-text-subtle)", fontSize: "12px" }}>{projeto.categoria}</span>
                      )}
                    </div>

                    <h3 style={{
                      color: "var(--color-text-default)", fontWeight: 600, fontSize: "15px",
                      marginBottom: "4px", lineHeight: "1.4",
                      display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
                    }}>
                      {projeto.titulo}
                    </h3>

                    <p style={{ color: "var(--color-text-subtle)", fontSize: "13px", marginBottom: "12px" }}>
                      {projeto.cliente}
                    </p>

                    {projeto.tags?.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginBottom: "12px" }}>
                        {projeto.tags.slice(0, 3).map((tag) => (
                          <span key={tag} style={{
                            fontSize: "11px", padding: "2px 7px",
                            backgroundColor: "var(--color-interactive-accent-subtle)",
                            color: "var(--color-interactive-accent)",
                            borderRadius: "var(--border-radius-pill)",
                          }}>
                            {tag}
                          </span>
                        ))}
                        {projeto.tags.length > 3 && (
                          <span style={{ fontSize: "11px", color: "var(--color-text-subtle)" }}>+{projeto.tags.length - 3}</span>
                        )}
                      </div>
                    )}

                    <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ color: "var(--color-text-subtle)", fontSize: "12px" }}>
                        {projeto.vagas ?? 1} vaga{(projeto.vagas ?? 1) !== 1 ? "s" : ""}
                      </span>
                      <span style={{ color: "var(--color-interactive-accent)", fontSize: "13px", fontWeight: 600 }}>
                        Ver detalhes →
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
