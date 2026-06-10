"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import CourseCard from "@/components/plataforma/organisms/CourseCard";
import TourContextual from "@/components/plataforma/molecules/TourContextual";
import useMobile from "@/hooks/useMobile";

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const isMobile = useMobile();

  const [cursosEmProgresso, setCursosEmProgresso] = useState([]);
  const [todosCursos, setTodosCursos] = useState([]);
  const [carregandoProgresso, setCarregandoProgresso] = useState(true);

  const nomeUsuario = user?.displayName || user?.email?.split("@")[0] || "Estudante";

  // Busca cursos em progresso do usuário
  useEffect(() => {
    if (!user) return;

    async function carregarProgresso() {
      try {
        const userSnap = await getDoc(doc(db, "usuarios", user.uid));
        if (!userSnap.exists()) return;

        const ids = userSnap.data().cursosMatriculados || [];
        if (!ids.length) return;

        const [cursosSnaps, progressoSnaps] = await Promise.all([
          Promise.all(ids.map((id) => getDoc(doc(db, "cursos", id)))),
          Promise.all(ids.map((id) => getDoc(doc(db, "usuarios", user.uid, "progresso", id)))),
        ]);

        const emProgresso = [];

        cursosSnaps.forEach((cursoSnap, i) => {
          if (!cursoSnap.exists()) return;
          const curso = { id: cursoSnap.id, ...cursoSnap.data() };
          const totalAulas = (curso.aulas || []).length;
          if (totalAulas === 0) return;

          const progressoSnap = progressoSnaps[i];
          const aulasAssistidas = progressoSnap.exists()
            ? (progressoSnap.data().aulasAssistidas || []).length
            : 0;

          if (aulasAssistidas > 0 && aulasAssistidas < totalAulas) {
            const pct = Math.round((aulasAssistidas / totalAulas) * 100);
            emProgresso.push({ ...curso, aulasAssistidas, totalAulas, pct });
          }
        });

        emProgresso.sort((a, b) => b.aulasAssistidas - a.aulasAssistidas);
        setCursosEmProgresso(emProgresso.slice(0, 2));
      } catch {
      } finally {
        setCarregandoProgresso(false);
      }
    }

    carregarProgresso();
  }, [user]);

  // Busca catálogo de cursos recomendados
  useEffect(() => {
    async function carregarCursos() {
      try {
        const q = query(collection(db, "cursos"), where("publicado", "==", true));
        const snap = await getDocs(q);
        const lista = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setTodosCursos(lista.slice(0, 6)); // Exibe 6 no dashboard
      } catch {
      }
    }
    carregarCursos();
  }, []);

  return (
    <div style={{ width: "100%", paddingBottom: "64px" }}>
      <TourContextual />
      {/* Welcome Header */}
      <header style={{ marginBottom: "40px" }}>
        <h2 style={{ fontSize: isMobile ? "28px" : "32px", fontWeight: 700, color: "var(--color-text-default)", letterSpacing: "-0.01em", marginBottom: "8px" }}>
          Pronto para continuar, {nomeUsuario}?
        </h2>
        <p style={{ fontSize: "16px", color: "var(--color-text-subtle)" }}>
          {cursosEmProgresso.length > 0 
            ? `Você tem ${cursosEmProgresso.length} curso${cursosEmProgresso.length > 1 ? "s" : ""} em andamento. Continue seu progresso.`
            : "Você ainda não começou nenhum curso. Explore nosso catálogo!"}
        </p>
      </header>

      {/* Continue Onde Parou (Hero Bento Box) */}
      <section style={{ marginBottom: "56px" }}>
        <h3 style={{ fontSize: "13px", fontWeight: 600, color: "var(--color-text-subtle)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "20px" }}>
          Continue Onde Parou
        </h3>

        {carregandoProgresso ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "40px" }}>
            <div className="spinner" />
          </div>
        ) : cursosEmProgresso.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            {cursosEmProgresso.map((curso) => (
              <div
                key={curso.id}
                onClick={() => router.push(`/app/assistir?cursoId=${curso.id}`)}
                style={{
                  backgroundColor: "var(--color-background-secondary)",
                  border: "1px solid var(--color-border-default)",
                  borderRadius: "6px",
                  padding: isMobile ? "16px" : "24px",
                  display: "flex",
                  flexDirection: isMobile ? "column" : "row",
                  gap: isMobile ? "20px" : "32px",
                  alignItems: "center",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--color-interactive-accent)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = "0 12px 24px rgba(0,0,0,0.2)";
                  const playBtn = e.currentTarget.querySelector('.play-btn');
                  if (playBtn) playBtn.style.transform = "scale(1.15)";
                  const overlay = e.currentTarget.querySelector('.img-overlay');
                  if (overlay) overlay.style.backgroundColor = "rgba(0,0,0,0.2)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--color-border-default)";
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                  const playBtn = e.currentTarget.querySelector('.play-btn');
                  if (playBtn) playBtn.style.transform = "scale(1)";
                  const overlay = e.currentTarget.querySelector('.img-overlay');
                  if (overlay) overlay.style.backgroundColor = "rgba(0,0,0,0.4)";
                }}
              >
                {/* Thumbnail Side */}
                <div style={{ position: "relative", width: isMobile ? "100%" : "340px", aspectRatio: "16/9", borderRadius: "8px", overflow: "hidden", flexShrink: 0, border: "1px solid var(--color-border-subtle)" }}>
                  {curso.thumbnail ? (
                    <img src={curso.thumbnail} alt={curso.titulo} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg, rgba(124,58,237,0.3), rgba(124,58,237,0.1))" }} />
                  )}
                  <div className="img-overlay" style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", transition: "background-color 0.3s ease" }}>
                    <div className="play-btn" style={{ width: "56px", height: "56px", backgroundColor: "var(--color-interactive-accent)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", transition: "transform 0.3s cubic-bezier(0.25, 1, 0.5, 1)", boxShadow: "0 8px 16px rgba(0,0,0,0.4)" }}>
                      <span className="material-symbols-outlined" style={{ fontSize: "32px", fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
                    </div>
                  </div>
                </div>

                {/* Info Side */}
                <div style={{ flex: 1, width: "100%", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                  <span style={{ alignSelf: "flex-start", padding: "4px 8px", backgroundColor: "var(--color-background-tertiary)", color: "var(--color-text-subtle)", fontSize: "10px", textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.08em", borderRadius: "4px", marginBottom: "12px" }}>
                    {curso.categoria || "Curso em Andamento"}
                  </span>
                  
                  <h4 style={{ fontSize: "22px", fontWeight: 700, color: "var(--color-text-default)", lineHeight: 1.3, marginBottom: "8px" }}>
                    {curso.titulo}
                  </h4>
                  <p style={{ fontSize: "14px", color: "var(--color-text-subtle)", marginBottom: "24px" }}>
                    Última aula: Modulo de Introdução
                  </p>

                  <div style={{ marginBottom: "20px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "8px" }}>
                      <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--color-text-subtle)" }}>Progresso do Curso</span>
                      <span style={{ fontSize: "16px", fontWeight: 700, color: "var(--color-text-default)" }}>{curso.pct}%</span>
                    </div>
                    <div style={{ height: "8px", width: "100%", backgroundColor: "var(--color-background-tertiary)", borderRadius: "4px", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${curso.pct}%`, backgroundColor: "var(--color-interactive-accent)", borderRadius: "4px", transition: "width 0.5s ease" }} />
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <button style={{ padding: "10px 20px", backgroundColor: "var(--color-interactive-accent)", color: "#fff", border: "none", borderRadius: "6px", fontSize: "14px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                      Continuar Aula <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>arrow_forward</span>
                    </button>
                    <span style={{ fontSize: "13px", color: "var(--color-text-subtle)" }}>
                      {curso.aulasAssistidas} de {curso.totalAulas} aulas concluídas
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            onClick={() => router.push("/app/cursos")}
            style={{
              backgroundColor: "var(--color-background-secondary)",
              border: "1px dashed var(--color-border-default)",
              borderRadius: "6px",
              padding: "40px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              transition: "border-color 0.2s",
              textAlign: "center",
            }}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = "var(--color-interactive-accent)"}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--color-border-default)"}
          >
            <div style={{ width: "64px", height: "64px", borderRadius: "50%", backgroundColor: "rgba(111,66,193,0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "16px" }}>
              <span className="material-symbols-outlined" style={{ fontSize: "32px", color: "var(--color-interactive-accent)" }}>rocket_launch</span>
            </div>
            <p style={{ color: "var(--color-text-default)", fontWeight: 600, fontSize: "18px", marginBottom: "8px" }}>Comece sua jornada de aprendizado</p>
            <p style={{ color: "var(--color-text-subtle)", fontSize: "14px" }}>
              Você ainda não está matriculado em nenhum curso. Descubra trilhas de conhecimento e inicie seus estudos.
            </p>
          </div>
        )}
      </section>

      {/* Cursos Recomendados */}
      <section>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "24px" }}>
          <h3 style={{ fontSize: "13px", fontWeight: 600, color: "var(--color-text-subtle)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Cursos Recomendados
          </h3>
          <Link href="/app/cursos" style={{ fontSize: "14px", fontWeight: 600, color: "var(--color-interactive-accent)", display: "flex", alignItems: "center", gap: "4px", textDecoration: "none", transition: "opacity 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.opacity = "0.8"} onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}>
            Ver todos <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>chevron_right</span>
          </Link>
        </div>
        
        {todosCursos.length === 0 ? (
          <p style={{ color: "var(--color-text-subtle)" }}>Nenhum curso publicado ainda.</p>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill, minmax(280px, 1fr))", gap: "24px" }}>
            {todosCursos.map((curso) => (
              <CourseCard
                key={curso.id}
                curso={curso}
                onClick={() => router.push(`/app/curso/detalhes?id=${curso.id}`)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
