"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

const NIVEIS = ["Todos", "Iniciante", "Intermediário", "Avançado"];
const CATEGORIAS = ["Todas"];

export default function CursosPage() {
  const router = useRouter();
  const [cursos, setCursos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState("");
  const [nivelFiltro, setNivelFiltro] = useState("Todos");
  const [categoriaFiltro, setCategoriaFiltro] = useState("Todas");

  useEffect(() => {
    async function carregar() {
      try {
        const q = query(collection(db, "cursos"), where("publicado", "==", true));
        const snap = await getDocs(q);
        setCursos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch {
        setCursos([]);
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, []);

  const categorias = ["Todas", ...Array.from(new Set(cursos.map((c) => c.categoria).filter(Boolean)))];

  const cursosFiltrados = cursos.filter((c) => {
    const matchBusca = c.titulo?.toLowerCase().includes(busca.toLowerCase()) ||
      c.instrutor?.toLowerCase().includes(busca.toLowerCase());
    const matchNivel = nivelFiltro === "Todos" || c.nivel === nivelFiltro;
    const matchCategoria = categoriaFiltro === "Todas" || c.categoria === categoriaFiltro;
    return matchBusca && matchNivel && matchCategoria;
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
            placeholder="Buscar cursos..."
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
            Nível
          </h4>
          {NIVEIS.map((n) => (
            <label key={n} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", cursor: "pointer" }}>
              <input
                type="radio"
                name="nivel"
                value={n}
                checked={nivelFiltro === n}
                onChange={() => setNivelFiltro(n)}
                style={{ accentColor: "var(--color-interactive-accent)" }}
              />
              <span style={{ color: "var(--color-text-default)", fontSize: "14px" }}>{n}</span>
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
          <h1 className="heading-2" style={{ color: "var(--color-text-default)" }}>Cursos Disponíveis</h1>
          <span className="body-small" style={{ color: "var(--color-text-subtle)" }}>
            {cursosFiltrados.length} curso{cursosFiltrados.length !== 1 ? "s" : ""}
          </span>
        </div>

        {carregando ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}>
            <div className="spinner" />
          </div>
        ) : cursosFiltrados.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px", color: "var(--color-text-subtle)" }}>
            <p className="body-default">Nenhum curso encontrado.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "20px" }}>
            {cursosFiltrados.map((curso) => {
              const corNivel = curso.nivel === "Iniciante" ? "var(--color-level-beginner)" 
                  : curso.nivel === "Intermediário" ? "var(--color-level-intermediate)" 
                  : curso.nivel === "Avançado" ? "var(--color-level-advanced)" 
                  : "var(--color-interactive-accent)";

              return (
                <article
                  key={curso.id}
                  onClick={() => router.push(`/app/curso/detalhes?id=${curso.id}`)}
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
                  {/* Thumbnail Cover com Barra de Nível e Categoria Badge */}
                  <div style={{ height: "180px", width: "100%", position: "relative", borderTop: `3px solid ${corNivel}` }}>
                    <img 
                      src={curso.thumbnail || "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=800&auto=format&fit=crop"} 
                      alt={curso.titulo} 
                      style={{ width: "100%", height: "100%", objectFit: "cover" }} 
                    />
                    {curso.categoria && (
                      <span style={{
                        position: "absolute", top: "12px", left: "12px",
                        backgroundColor: "rgba(0,0,0,0.7)", color: "#fff",
                        fontSize: "11px", fontWeight: 600, padding: "4px 8px", borderRadius: "12px",
                        backdropFilter: "blur(4px)"
                      }}>
                        {curso.categoria}
                      </span>
                    )}
                  </div>
                  
                  {/* Conteúdo Info */}
                  <div style={{ padding: "16px", display: "flex", flexDirection: "column", flexGrow: 1 }}>
                    <h3 style={{
                        color: "var(--color-text-default)", fontWeight: 600, fontSize: "15px",
                        marginBottom: "4px", lineHeight: "1.4",
                        display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden"
                    }}>
                      {curso.titulo}
                    </h3>
                    
                    <p style={{ color: "var(--color-text-subtle)", fontSize: "13px", marginBottom: "16px" }}>
                      {curso.instrutor}
                    </p>
                    
                    <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ color: corNivel, fontSize: "12px", fontWeight: 500 }}>
                        {curso.nivel || "Todos Níveis"}
                      </span>
                      <span style={{ color: "var(--color-interactive-accent)", fontSize: "13px", fontWeight: 600 }}>
                        Acessar →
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
