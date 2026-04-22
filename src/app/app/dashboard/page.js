"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import CourseCard from "@/components/plataforma/organisms/CourseCard";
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
        // Busca o doc do usuário para obter cursosMatriculados
        const userSnap = await getDoc(doc(db, "usuarios", user.uid));
        if (!userSnap.exists()) return;

        const ids = userSnap.data().cursosMatriculados || [];
        if (!ids.length) return;

        // Busca dados do curso e progresso em paralelo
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

          // Exibe apenas cursos com ao menos 1 aula assistida e não 100% concluídos
          if (aulasAssistidas > 0 && aulasAssistidas < totalAulas) {
            const pct = Math.round((aulasAssistidas / totalAulas) * 100);
            emProgresso.push({ ...curso, aulasAssistidas, totalAulas, pct });
          }
        });

        // Ordena pelo que tem mais aulas assistidas e pega até 2
        emProgresso.sort((a, b) => b.aulasAssistidas - a.aulasAssistidas);
        setCursosEmProgresso(emProgresso.slice(0, 2));
      } catch {
        // silencioso
      } finally {
        setCarregandoProgresso(false);
      }
    }

    carregarProgresso();
  }, [user]);

  // Busca catálogo de cursos publicados
  useEffect(() => {
    async function carregarCursos() {
      try {
        const q = query(collection(db, "cursos"), where("publicado", "==", true));
        const snap = await getDocs(q);
        const lista = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setTodosCursos(lista.slice(0, 6));
      } catch {
        // silencioso
      }
    }
    carregarCursos();
  }, []);

  return (
    <div>
      <header style={{ marginBottom: "32px" }}>
        <h1 className="heading-1" style={{ color: "var(--color-text-default)" }}>
          Olá, {nomeUsuario}!
        </h1>
        <p className="body-default" style={{ color: "var(--color-text-subtle)", marginTop: "8px" }}>
          Que bom te ver de novo. Vamos continuar aprendendo?
        </p>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 280px", gap: "32px" }}>
        <main>
          {/* Continue de onde parou */}
          <section style={{ marginBottom: "32px" }}>
            <h3 className="heading-3" style={{ color: "var(--color-text-default)", marginBottom: "16px" }}>
              Continue de Onde Parou
            </h3>

            {carregandoProgresso ? (
              <div style={{ display: "flex", justifyContent: "center", padding: "32px" }}>
                <div className="spinner" />
              </div>
            ) : cursosEmProgresso.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {cursosEmProgresso.map((curso) => (
                  <div
                    key={curso.id}
                    style={{
                      backgroundColor: "var(--color-background-secondary)",
                      border: "1px solid var(--color-border-default)",
                      borderRadius: "var(--border-radius-large)",
                      padding: "16px 20px",
                      display: "flex",
                      alignItems: "center",
                      gap: "16px",
                    }}
                  >
                    {/* Thumbnail */}
                    <div
                      style={{
                        width: "80px",
                        height: "52px",
                        borderRadius: "var(--border-radius-medium)",
                        backgroundColor: "rgba(111,66,193,0.2)",
                        overflow: "hidden",
                        flexShrink: 0,
                      }}
                    >
                      {curso.thumbnail ? (
                        <img
                          src={curso.thumbnail}
                          alt={curso.titulo}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <div
                          style={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ color: "var(--color-interactive-accent)" }}>
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </div>
                      )}
                    </div>

                    {/* Info + progresso */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p
                        style={{
                          color: "var(--color-text-default)",
                          fontWeight: 600,
                          fontSize: "14px",
                          marginBottom: "8px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {curso.titulo}
                      </p>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                        <span className="body-small" style={{ color: "var(--color-text-subtle)" }}>
                          {curso.pct}% Concluído
                        </span>
                        <span className="body-small" style={{ color: "var(--color-text-subtle)" }}>
                          {curso.aulasAssistidas}/{curso.totalAulas} aulas
                        </span>
                      </div>
                      <div style={{ height: "6px", backgroundColor: "var(--color-background-primary)", borderRadius: "3px" }}>
                        <div
                          style={{
                            height: "100%",
                            width: `${curso.pct}%`,
                            backgroundColor: "var(--color-interactive-accent)",
                            borderRadius: "3px",
                            transition: "width 0.3s",
                          }}
                        />
                      </div>
                    </div>

                    {/* Botão Continuar */}
                    <button
                      onClick={() => router.push(`/app/assistir?cursoId=${curso.id}`)}
                      style={{
                        padding: "8px 18px",
                        backgroundColor: "var(--color-interactive-accent)",
                        border: "none",
                        borderRadius: "var(--border-radius-pill)",
                        color: "#fff",
                        cursor: "pointer",
                        fontSize: "13px",
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                    >
                      Continuar
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              /* Card genérico quando não há cursos em progresso */
              <div
                onClick={() => router.push("/app/cursos")}
                style={{
                  backgroundColor: "var(--color-background-secondary)",
                  border: "1px solid var(--color-border-default)",
                  borderRadius: "var(--border-radius-large)",
                  padding: "20px 24px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                  transition: "border-color 0.2s",
                }}
              >
                <div
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "50%",
                    backgroundColor: "rgba(111,66,193,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ color: "var(--color-interactive-accent)" }}>
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
                <div>
                  <p style={{ color: "var(--color-text-default)", fontWeight: 600 }}>Explorar Cursos</p>
                  <p className="body-small" style={{ color: "var(--color-text-subtle)" }}>
                    Veja todos os cursos disponíveis
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Catálogo */}
          <section>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 className="heading-3" style={{ color: "var(--color-text-default)" }}>Cursos Disponíveis</h3>
              <Link href="/app/cursos" style={{ color: "var(--color-interactive-accent)", fontSize: "14px", textDecoration: "none" }}>
                Ver todos →
              </Link>
            </div>
            {todosCursos.length === 0 ? (
              <p className="body-default" style={{ color: "var(--color-text-subtle)" }}>
                Nenhum curso publicado ainda.
              </p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "20px" }}>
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
        </main>

        <aside>
          <div
            style={{
              backgroundColor: "var(--color-background-secondary)",
              border: "1px solid var(--color-border-default)",
              borderRadius: "var(--border-radius-large)",
              padding: "20px",
            }}
          >
            <h4 className="heading-4" style={{ color: "var(--color-text-default)", marginBottom: "16px" }}>Atalhos</h4>
            <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "12px" }}>
              {[
                { href: "/app/perfil", label: "Meu Perfil" },
                { href: "/app/cursos", label: "Catálogo de Cursos" },
                { href: "/app/projetos", label: "Projetos" },
                { href: "/app/mentoria", label: "Mentoria" },
                { href: "/app/podcast", label: "Podcast" },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} style={{ color: "var(--color-interactive-accent)", textDecoration: "none", fontSize: "14px" }}>
                    → {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
