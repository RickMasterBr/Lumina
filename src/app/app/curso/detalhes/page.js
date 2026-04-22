"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { doc, getDoc, updateDoc, arrayUnion } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import useMobile from "@/hooks/useMobile";

export default function DetalhesCursoPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { user } = useAuth();
  const isMobile = useMobile();

  const [curso, setCurso] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [abaAtiva, setAbaAtiva] = useState("curriculo");
  const [matriculando, setMatriculando] = useState(false);
  const [matriculado, setMatriculado] = useState(false);

  useEffect(() => {
    if (!id) { router.push("/app/cursos"); return; }
    async function carregar() {
      try {
        const snap = await getDoc(doc(db, "cursos", id));
        if (snap.exists()) setCurso({ id: snap.id, ...snap.data() });
        if (user) {
          const userSnap = await getDoc(doc(db, "usuarios", user.uid));
          if (userSnap.exists()) {
            setMatriculado((userSnap.data().cursosMatriculados || []).includes(id));
          }
        }
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [id, user, router]);

  const handleMatricula = async () => {
    if (!user || matriculado) return;
    setMatriculando(true);
    try {
      await updateDoc(doc(db, "usuarios", user.uid), { cursosMatriculados: arrayUnion(id) });
      setMatriculado(true);
    } finally {
      setMatriculando(false);
    }
  };

  if (carregando) return <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}><div className="spinner" /></div>;
  if (!curso) return <div style={{ textAlign: "center", padding: "80px", color: "var(--color-text-subtle)" }}>Curso não encontrado.</div>;

  const tabStyle = (aba) => ({
    padding: "10px 20px", border: "none", cursor: "pointer",
    fontSize: "15px", fontWeight: abaAtiva === aba ? 600 : 400,
    color: abaAtiva === aba ? "var(--color-interactive-accent)" : "var(--color-text-subtle)",
    backgroundColor: "transparent",
    borderBottom: abaAtiva === aba ? "2px solid var(--color-interactive-accent)" : "2px solid transparent",
  });

  // Botão de ação (matricular / continuar) — compartilhado entre aside desktop e sticky bar mobile
  const botaoAcao = matriculado ? (
    <button
      onClick={() => {
        const primeiraAula = curso.aulas?.[0];
        router.push(`/app/assistir?cursoId=${id}${primeiraAula ? `&aulaId=${primeiraAula.id}` : ""}`);
      }}
      style={{ width: "100%", padding: "12px", backgroundColor: "var(--color-feedback-success)", color: "#fff", border: "none", borderRadius: "var(--border-radius-pill)", fontSize: "15px", fontWeight: 600, cursor: "pointer" }}
    >
      Continuar Assistindo
    </button>
  ) : (
    <button
      onClick={handleMatricula}
      disabled={matriculando}
      style={{ width: "100%", padding: "12px", backgroundColor: "var(--color-interactive-accent)", color: "#fff", border: "none", borderRadius: "var(--border-radius-pill)", fontSize: "15px", fontWeight: 600, cursor: matriculando ? "not-allowed" : "pointer", opacity: matriculando ? 0.7 : 1 }}
    >
      {matriculando ? "Inscrevendo..." : "Inscreva-se Agora"}
    </button>
  );

  return (
    <>
      <div style={{
        display: "grid",
        gridTemplateColumns: isMobile ? "1fr" : "1fr 320px",
        gap: "40px",
        // Em mobile adicionamos padding-bottom para não ficar atrás da sticky bar
        paddingBottom: isMobile ? "80px" : 0,
      }}>
        <main>
          <button onClick={() => router.back()} style={{ background: "none", border: "none", color: "var(--color-interactive-accent)", cursor: "pointer", marginBottom: "20px", fontSize: "14px" }}>
            ← Voltar
          </button>
          <h1 className="heading-1" style={{ color: "var(--color-text-default)", marginBottom: "16px" }}>{curso.titulo}</h1>
          <div style={{ display: "flex", gap: "20px", marginBottom: "24px", flexWrap: "wrap" }}>
            {[
              { label: "Instrutor", value: curso.instrutor },
              { label: "Nível", value: curso.nivel },
              { label: "Categoria", value: curso.categoria },
              { label: "Aulas", value: `${curso.aulas?.length || 0} aulas` },
            ].map(({ label, value }) => value && (
              <span key={label} className="body-small" style={{ color: "var(--color-text-subtle)" }}>
                {label}: <strong style={{ color: "var(--color-text-default)" }}>{value}</strong>
              </span>
            ))}
          </div>

          <div style={{ display: "flex", borderBottom: "1px solid var(--color-border-default)", marginBottom: "24px" }}>
            <button style={tabStyle("curriculo")} onClick={() => setAbaAtiva("curriculo")}>Currículo</button>
            <button style={tabStyle("sobre")} onClick={() => setAbaAtiva("sobre")}>Sobre</button>
          </div>

          {abaAtiva === "curriculo" && (
            <div>
              {!curso.aulas || curso.aulas.length === 0 ? (
                <p className="body-default" style={{ color: "var(--color-text-subtle)" }}>Nenhuma aula cadastrada ainda.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {[...curso.aulas].sort((a, b) => a.ordem - b.ordem).map((aula, i) => (
                    <div
                      key={aula.id}
                      onClick={() => matriculado && router.push(`/app/assistir?cursoId=${id}&aulaId=${aula.id}`)}
                      style={{
                        display: "flex", alignItems: "center", gap: "14px",
                        padding: "14px 16px",
                        backgroundColor: "var(--color-background-secondary)",
                        border: "1px solid var(--color-border-default)",
                        borderRadius: "var(--border-radius-medium)",
                        cursor: matriculado ? "pointer" : "default",
                        opacity: matriculado ? 1 : 0.7,
                      }}
                    >
                      <span style={{ color: "var(--color-interactive-accent)", display: "flex", alignItems: "center" }}>
                        {matriculado ? (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                        ) : (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                        )}
                      </span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ color: "var(--color-text-default)", fontSize: "14px", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {i + 1}. {aula.titulo}
                        </p>
                      </div>
                      <span className="body-small" style={{ color: "var(--color-text-subtle)", whiteSpace: "nowrap" }}>{aula.duracao}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {abaAtiva === "sobre" && (
            <p className="body-default" style={{ color: "var(--color-text-default)", lineHeight: "1.7" }}>
              {curso.descricao || "Sem descrição disponível."}
            </p>
          )}
        </main>

        {/* Aside desktop — oculto em mobile */}
        {!isMobile && (
          <aside>
            <div style={{ backgroundColor: "var(--color-background-secondary)", border: "1px solid var(--color-border-default)", borderRadius: "var(--border-radius-large)", overflow: "hidden", position: "sticky", top: "80px" }}>
              <div style={{ height: "180px", backgroundColor: "rgba(111,66,193,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {curso.thumbnail
                  ? <img src={curso.thumbnail} alt={curso.titulo} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  : <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="rgba(111,66,193,0.6)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
                }
              </div>
              <div style={{ padding: "24px" }}>
                <h3 className="heading-3" style={{ color: "var(--color-text-default)", marginBottom: "6px" }}>Gratuito</h3>
                <p className="body-small" style={{ color: "var(--color-text-subtle)", marginBottom: "20px" }}>
                  Acesso total · Certificado de conclusão
                </p>
                {botaoAcao}
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Sticky bar mobile — aparece no rodapé em mobile */}
      {isMobile && (
        <div style={{
          position: "fixed",
          bottom: 0, left: 0, right: 0,
          padding: "12px 16px",
          backgroundColor: "var(--color-background-secondary)",
          borderTop: "1px solid var(--color-border-default)",
          zIndex: 50,
          boxSizing: "border-box",
        }}>
          {botaoAcao}
        </div>
      )}
    </>
  );
}
