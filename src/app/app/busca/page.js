"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import CourseCard from "@/components/plataforma/organisms/CourseCard";
import ProjectCard from "@/components/plataforma/organisms/ProjectCard";
import PodcastCard from "@/components/plataforma/organisms/PodcastCard";
import useMobile from "@/hooks/useMobile";

function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const isMobile = useMobile();
  
  const [resultados, setResultados] = useState({ cursos: [], projetos: [], podcasts: [] });
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function buscar() {
      if (!query) {
        setCarregando(false);
        return;
      }
      setCarregando(true);
      const termo = query.toLowerCase();

      try {
        const [snapsCursos, snapsProjetos, snapsPodcasts] = await Promise.all([
          getDocs(collection(db, "cursos")),
          getDocs(collection(db, "projetos")),
          getDocs(collection(db, "podcasts"))
        ]);

        const cursosMatch = snapsCursos.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(c => c.titulo?.toLowerCase().includes(termo) || c.descricao?.toLowerCase().includes(termo));

        const projetosMatch = snapsProjetos.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(p => p.titulo?.toLowerCase().includes(termo) || p.descricao?.toLowerCase().includes(termo));

        const podcastsMatch = snapsPodcasts.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(p => p.titulo?.toLowerCase().includes(termo) || p.descricao?.toLowerCase().includes(termo));

        setResultados({ cursos: cursosMatch, projetos: projetosMatch, podcasts: podcastsMatch });
      } catch (err) {
        console.error("Erro na busca:", err);
      } finally {
        setCarregando(false);
      }
    }

    buscar();
  }, [query]);

  const totalResultados = resultados.cursos.length + resultados.projetos.length + resultados.podcasts.length;

  if (carregando) return <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}><div className="spinner" /></div>;

  return (
    <div style={{ maxWidth: "1200px" }}>
      <div style={{ marginBottom: "40px" }}>
        <h1 style={{ fontFamily: "var(--font-family-heading)", fontSize: "28px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "8px" }}>
          Resultados para "{query}"
        </h1>
        <p style={{ color: "var(--color-text-subtle)", fontSize: "15px" }}>
          {totalResultados === 0 ? "Nenhum resultado encontrado." : `Encontramos ${totalResultados} resultado(s) em toda a plataforma.`}
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "48px" }}>
        {resultados.cursos.length > 0 && (
          <section>
            <h2 style={{ fontSize: "20px", fontWeight: 600, color: "var(--color-text-default)", marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" }}>
              <span className="material-symbols-outlined" style={{ color: "var(--color-interactive-accent)" }}>auto_stories</span>
              Cursos
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${isMobile ? "100%" : "280px"}, 1fr))`, gap: "24px" }}>
              {resultados.cursos.map(curso => <CourseCard key={curso.id} curso={curso} />)}
            </div>
          </section>
        )}

        {resultados.projetos.length > 0 && (
          <section>
            <h2 style={{ fontSize: "20px", fontWeight: 600, color: "var(--color-text-default)", marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" }}>
              <span className="material-symbols-outlined" style={{ color: "var(--color-interactive-accent)" }}>work</span>
              Projetos
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${isMobile ? "100%" : "300px"}, 1fr))`, gap: "24px" }}>
              {resultados.projetos.map(projeto => <ProjectCard key={projeto.id} projeto={projeto} />)}
            </div>
          </section>
        )}

        {resultados.podcasts.length > 0 && (
          <section>
            <h2 style={{ fontSize: "20px", fontWeight: 600, color: "var(--color-text-default)", marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" }}>
              <span className="material-symbols-outlined" style={{ color: "var(--color-interactive-accent)" }}>podcasts</span>
              Podcasts
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${isMobile ? "100%" : "280px"}, 1fr))`, gap: "24px" }}>
              {resultados.podcasts.map(podcast => <PodcastCard key={podcast.id} podcast={podcast} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function BuscaPage() {
  return (
    <Suspense fallback={<div style={{ display: "flex", justifyContent: "center", padding: "80px" }}><div className="spinner" /></div>}>
      <SearchContent />
    </Suspense>
  );
}
