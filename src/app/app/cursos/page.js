"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import CourseCard from "@/components/plataforma/organisms/CourseCard";
import useMobile from "@/hooks/useMobile";

const NIVEIS = ["Todos", "Iniciante", "Intermediário", "Avançado"];

export default function CursosPage() {
  const router = useRouter();
  const isMobile = useMobile();
  const [cursos, setCursos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState("");
  const [nivelFiltro, setNivelFiltro] = useState("Todos");
  const [categoriaFiltro, setCategoriaFiltro] = useState("Todas");
  const [filtrosExpandidos, setFiltrosExpandidos] = useState(false);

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

  const sidebarContent = (
    <>
      {/* Input de busca — sempre visível */}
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
            fontSize: "16px", outline: "none", boxSizing: "border-box",
          }}
        />
      </div>

      {/* Filtros colapsáveis em mobile */}
      {(!isMobile || filtrosExpandidos) && (
        <>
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
        </>
      )}
    </>
  );

  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: isMobile ? "1fr" : "240px 1fr",
      gap: "20px",
    }}>
      {/* Sidebar filtros */}
      <aside>
        {isMobile ? (
          <>
            <button
              onClick={() => setFiltrosExpandidos((v) => !v)}
              style={{
                width: "100%", padding: "10px 16px", marginBottom: "12px",
                backgroundColor: "var(--color-background-secondary)",
                border: "1px solid var(--color-border-default)",
                borderRadius: "var(--border-radius-medium)",
                color: "var(--color-text-default)",
                fontSize: "14px", fontWeight: 600,
                cursor: "pointer", textAlign: "left",
                display: "flex", justifyContent: "space-between", alignItems: "center",
              }}
            >
              <span>🔍 Filtros</span>
              <span>{filtrosExpandidos ? "▲" : "▼"}</span>
            </button>
            {sidebarContent}
          </>
        ) : (
          <>
            <h2 className="heading-3" style={{ color: "var(--color-text-default)", marginBottom: "20px" }}>Filtros</h2>
            {sidebarContent}
          </>
        )}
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
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
            {cursosFiltrados.map((curso) => (
              <CourseCard
                key={curso.id}
                curso={curso}
                onClick={() => router.push(`/app/curso/detalhes?id=${curso.id}`)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
