"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [cursosMatriculados, setCursosMatriculados] = useState([]);
  const [todosCursos, setTodosCursos] = useState([]);

  const nomeUsuario = user?.displayName || user?.email?.split("@")[0] || "Estudante";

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

      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: "32px" }}>
        <main>
          {/* Continue de onde parou */}
          <section style={{ marginBottom: "32px" }}>
            <h3 className="heading-3" style={{ color: "var(--color-text-default)", marginBottom: "16px" }}>
              Continue de Onde Parou
            </h3>
            <div
              onClick={() => router.push("/app/cursos")}
              style={{
                backgroundColor: "var(--color-background-secondary)",
                border: "1px solid var(--color-border-default)",
                borderRadius: "var(--border-radius-large)",
                padding: "20px 24px",
                cursor: "pointer",
                display: "flex", alignItems: "center", gap: "16px",
                transition: "border-color 0.2s",
              }}
            >
              <div style={{
                width: "48px", height: "48px", borderRadius: "50%",
                backgroundColor: "rgba(111,66,193,0.2)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ color: "var(--color-interactive-accent)" }}>
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </div>
              <div>
                <p style={{ color: "var(--color-text-default)", fontWeight: 600 }}>Explorar Cursos</p>
                <p className="body-small" style={{ color: "var(--color-text-subtle)" }}>
                  Veja todos os cursos disponíveis
                </p>
              </div>
            </div>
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
                {todosCursos.map((curso) => {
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
                        <h4 style={{
                            color: "var(--color-text-default)", fontWeight: 600, fontSize: "15px",
                            marginBottom: "4px", lineHeight: "1.4",
                            display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden"
                        }}>
                          {curso.titulo}
                        </h4>
                        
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
          </section>
        </main>

        <aside>
          <div style={{
            backgroundColor: "var(--color-background-secondary)",
            border: "1px solid var(--color-border-default)",
            borderRadius: "var(--border-radius-large)",
            padding: "20px",
          }}>
            <h4 className="heading-4" style={{ color: "var(--color-text-default)", marginBottom: "16px" }}>Atalhos</h4>
            <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "12px" }}>
              {[
                { href: "/app/perfil", label: "Meu Perfil" },
                { href: "/app/cursos", label: "Catálogo de Cursos" },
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
