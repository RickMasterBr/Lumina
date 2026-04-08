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
    <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: "32px" }}>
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
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "20px" }}>
            {cursosFiltrados.map((curso) => (
              <article
                key={curso.id}
                onClick={() => router.push(`/app/curso/detalhes?id=${curso.id}`)}
                style={{
                  backgroundColor: "var(--color-background-secondary)",
                  border: "1px solid var(--color-border-default)",
                  borderRadius: "var(--border-radius-large)",
                  overflow: "hidden", cursor: "pointer",
                  transition: "border-color 0.2s, transform 0.2s",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--color-interactive-accent)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--color-border-default)"; e.currentTarget.style.transform = "translateY(0)"; }}
              >
                {curso.thumbnail && (
                  <div style={{ height: "140px", overflow: "hidden" }}>
                    <img src={curso.thumbnail} alt={curso.titulo} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                )}
                <div style={{ padding: "16px" }}>
                  <h3 style={{ color: "var(--color-text-default)", fontWeight: 600, fontSize: "15px", marginBottom: "6px" }}>
                    {curso.titulo}
                  </h3>
                  <p className="body-small" style={{ color: "var(--color-text-subtle)", marginBottom: "10px" }}>
                    {curso.instrutor}
                  </p>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    {curso.nivel && (
                      <span style={{
                        backgroundColor: "rgba(111,66,193,0.2)",
                        color: "var(--color-interactive-accent)",
                        fontSize: "11px", fontWeight: 600,
                        padding: "3px 8px", borderRadius: "var(--border-radius-pill)",
                      }}>
                        {curso.nivel}
                      </span>
                    )}
                    {curso.categoria && (
                      <span style={{
                        backgroundColor: "rgba(255,255,255,0.05)",
                        color: "var(--color-text-subtle)",
                        fontSize: "11px",
                        padding: "3px 8px", borderRadius: "var(--border-radius-pill)",
                      }}>
                        {curso.categoria}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
