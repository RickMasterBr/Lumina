"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { doc, getDoc, setDoc, arrayUnion } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import useMobile from "@/hooks/useMobile";

export default function AssistirCursoPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const cursoId = searchParams.get("cursoId");
  const aulaIdParam = searchParams.get("aulaId");
  const { user } = useAuth();
  const isMobile = useMobile();

  const [curso, setCurso] = useState(null);
  const [aulaAtual, setAulaAtual] = useState(null);
  const [aulasAssistidas, setAulasAssistidas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [abaAtiva, setAbaAtiva] = useState("qa");
  const [nota, setNota] = useState("");
  const [statusNota, setStatusNota] = useState("");
  const notasRef = useRef({});
  const debounceRef = useRef(null);

  useEffect(() => {
    if (!cursoId) { router.push("/app/cursos"); return; }
    async function carregar() {
      try {
        const snap = await getDoc(doc(db, "cursos", cursoId));
        if (!snap.exists()) { router.push("/app/cursos"); return; }
        const dadosCurso = { id: snap.id, ...snap.data() };
        setCurso(dadosCurso);
        const aulas = dadosCurso.aulas || [];
        const aulaInicial = aulas.find((a) => a.id === aulaIdParam) || aulas[0];
        setAulaAtual(aulaInicial);
        if (user) {
          const [progressoSnap, notasSnap] = await Promise.all([
            getDoc(doc(db, "usuarios", user.uid, "progresso", cursoId)),
            getDoc(doc(db, "usuarios", user.uid, "notas", cursoId)),
          ]);
          if (progressoSnap.exists()) setAulasAssistidas(progressoSnap.data().aulasAssistidas || []);
          if (notasSnap.exists()) notasRef.current = notasSnap.data().aulas || {};
        }
        if (aulaInicial) setNota(notasRef.current[aulaInicial.id] || "");
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [cursoId, aulaIdParam, user, router]);

  const marcarAssistida = async (aulaId) => {
    if (!user || aulasAssistidas.includes(aulaId)) return;
    setAulasAssistidas((prev) => [...prev, aulaId]);
    await setDoc(doc(db, "usuarios", user.uid, "progresso", cursoId), { aulasAssistidas: arrayUnion(aulaId) }, { merge: true });
  };

  const irParaAula = (aula) => {
    setAulaAtual(aula);
    setNota(notasRef.current[aula.id] || "");
    setStatusNota("");
    if (debounceRef.current) clearTimeout(debounceRef.current);
    router.push(`/app/assistir?cursoId=${cursoId}&aulaId=${aula.id}`, { scroll: false });
  };

  const handleNotaChange = (valor) => {
    setNota(valor);
    notasRef.current[aulaAtual.id] = valor;
    setStatusNota("salvando");
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      if (!user) return;
      await setDoc(doc(db, "usuarios", user.uid, "notas", cursoId), { aulas: notasRef.current });
      setStatusNota("salvo");
    }, 1500);
  };

  if (carregando) return <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}><div className="spinner" /></div>;
  if (!curso || !aulaAtual) return <div style={{ textAlign: "center", padding: "80px", color: "var(--color-text-subtle)" }}>Aula não encontrada.</div>;

  const aulasOrdenadas = [...(curso.aulas || [])].sort((a, b) => a.ordem - b.ordem);
  const idxAtual = aulasOrdenadas.findIndex((a) => a.id === aulaAtual.id);
  const totalAulas = aulasOrdenadas.length;
  const progresso = totalAulas > 0 ? Math.round((aulasAssistidas.length / totalAulas) * 100) : 0;

  const tabStyle = (aba) => ({
    padding: "10px 16px", border: "none", cursor: "pointer",
    fontSize: "14px", fontWeight: abaAtiva === aba ? 600 : 400,
    color: abaAtiva === aba ? "var(--color-interactive-accent)" : "var(--color-text-subtle)",
    backgroundColor: "transparent",
    borderBottom: abaAtiva === aba ? "2px solid var(--color-interactive-accent)" : "2px solid transparent",
  });

  // Lista de aulas (sidebar desktop / abaixo do player mobile)
  const listaAulas = (
    <div style={{
      backgroundColor: "var(--color-background-secondary)",
      border: "1px solid var(--color-border-default)",
      borderRadius: "var(--border-radius-large)",
      overflow: "hidden",
    }}>
      <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--color-border-default)" }}>
        <h4 style={{ color: "var(--color-text-default)", fontWeight: 600, marginBottom: "10px", fontSize: "15px" }}>Conteúdo do Curso</h4>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
          <span className="body-small" style={{ color: "var(--color-text-subtle)" }}>{progresso}% Concluído</span>
          <span className="body-small" style={{ color: "var(--color-text-subtle)" }}>{aulasAssistidas.length}/{totalAulas}</span>
        </div>
        <div style={{ height: "6px", backgroundColor: "var(--color-background-primary)", borderRadius: "3px" }}>
          <div style={{ height: "100%", width: `${progresso}%`, backgroundColor: "var(--color-interactive-accent)", borderRadius: "3px", transition: "width 0.3s" }} />
        </div>
      </div>
      <div style={{ maxHeight: isMobile ? "300px" : "500px", overflowY: "auto" }}>
        {aulasOrdenadas.map((aula, i) => {
          const isAtiva = aula.id === aulaAtual.id;
          const isAssistida = aulasAssistidas.includes(aula.id);
          return (
            <div key={aula.id} onClick={() => irParaAula(aula)} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 16px", cursor: "pointer", backgroundColor: isAtiva ? "rgba(111,66,193,0.15)" : "transparent", borderLeft: isAtiva ? "3px solid var(--color-interactive-accent)" : "3px solid transparent" }}>
              <span style={{ minWidth: "20px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {isAssistida ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-feedback-success)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                ) : isAtiva ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="var(--color-interactive-accent)"><path d="M8 5v14l11-7z"/></svg>
                ) : (
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-subtle)" strokeWidth="2"><circle cx="12" cy="12" r="10"/></svg>
                )}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ color: isAtiva ? "var(--color-interactive-accent)" : "var(--color-text-default)", fontSize: "13px", fontWeight: isAtiva ? 600 : 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {i + 1}. {aula.titulo}
                </p>
              </div>
              <span style={{ color: "var(--color-text-subtle)", fontSize: "12px", whiteSpace: "nowrap" }}>{aula.duracao}</span>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: isMobile ? "1fr" : "1fr 320px",
      gap: "24px",
      maxWidth: "1300px",
    }}>
      <main>
        <button onClick={() => router.push(`/app/curso/detalhes?id=${cursoId}`)} style={{ background: "none", border: "none", color: "var(--color-interactive-accent)", cursor: "pointer", marginBottom: "16px", fontSize: "14px" }}>
          ← Voltar para Detalhes
        </button>
        <div style={{ position: "relative", paddingBottom: "56.25%", height: 0, borderRadius: "var(--border-radius-large)", overflow: "hidden", backgroundColor: "#000", marginBottom: "20px" }}>
          {aulaAtual.youtubeVideoId ? (
            <iframe src={`https://www.youtube.com/embed/${aulaAtual.youtubeVideoId}?autoplay=0&rel=0`} title={aulaAtual.titulo} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }} />
          ) : (
            <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-text-subtle)" }}>Vídeo não disponível</div>
          )}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h1 className="heading-3" style={{ color: "var(--color-text-default)" }}>{aulaAtual.titulo}</h1>
            <p className="body-small" style={{ color: "var(--color-text-subtle)", marginTop: "4px" }}>Aula {idxAtual + 1} de {totalAulas}</p>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <button onClick={() => idxAtual > 0 && irParaAula(aulasOrdenadas[idxAtual - 1])} disabled={idxAtual === 0} style={{ padding: "8px 16px", backgroundColor: "var(--color-background-secondary)", border: "1px solid var(--color-border-default)", borderRadius: "var(--border-radius-medium)", color: idxAtual === 0 ? "var(--color-text-subtle)" : "var(--color-text-default)", cursor: idxAtual === 0 ? "not-allowed" : "pointer", fontSize: "14px" }}>← Anterior</button>
            <button onClick={() => { marcarAssistida(aulaAtual.id); if (idxAtual < totalAulas - 1) irParaAula(aulasOrdenadas[idxAtual + 1]); }} disabled={idxAtual === totalAulas - 1} style={{ padding: "8px 16px", backgroundColor: "var(--color-interactive-accent)", border: "none", borderRadius: "var(--border-radius-medium)", color: "#fff", cursor: idxAtual === totalAulas - 1 ? "not-allowed" : "pointer", opacity: idxAtual === totalAulas - 1 ? 0.6 : 1, fontSize: "14px", fontWeight: 600 }}>Próxima →</button>
          </div>
        </div>

        {/* Lista de aulas em mobile (abaixo dos controles) */}
        {isMobile && <div style={{ marginBottom: "20px" }}>{listaAulas}</div>}

        <div style={{ borderBottom: "1px solid var(--color-border-default)", marginBottom: "20px", display: "flex", alignItems: "center" }}>
          <button style={tabStyle("qa")} onClick={() => setAbaAtiva("qa")}>Perguntas e Respostas</button>
          <button style={tabStyle("notas")} onClick={() => setAbaAtiva("notas")}>
            Anotações
            {abaAtiva === "notas" && statusNota && (
              <span style={{ marginLeft: "8px", fontSize: "11px", fontWeight: 400, color: statusNota === "salvo" ? "var(--color-feedback-success)" : "var(--color-text-subtle)" }}>
                {statusNota === "salvando" ? "Salvando..." : "Salvo"}
              </span>
            )}
          </button>
          <button style={tabStyle("simulador")} onClick={() => setAbaAtiva("simulador")}>Simulador Prático</button>
          <button style={tabStyle("recursos")} onClick={() => setAbaAtiva("recursos")}>Recursos</button>
        </div>
        <div style={{ backgroundColor: "var(--color-background-secondary)", border: "1px solid var(--color-border-default)", borderRadius: "var(--border-radius-large)", padding: "20px" }}>
          {abaAtiva === "qa" && <p className="body-default" style={{ color: "var(--color-text-subtle)" }}>Nenhuma pergunta nesta aula ainda.</p>}
          {abaAtiva === "notas" && (
            <textarea
              value={nota}
              onChange={(e) => handleNotaChange(e.target.value)}
              placeholder="Digite suas anotações aqui..."
              style={{ width: "100%", minHeight: "120px", resize: "vertical", backgroundColor: "var(--color-background-primary)", border: "1px solid var(--color-border-default)", borderRadius: "var(--border-radius-medium)", color: "var(--color-text-default)", padding: "12px", fontSize: "16px", outline: "none", boxSizing: "border-box" }}
            />
          )}
          {abaAtiva === "simulador" && (
            <div style={{ backgroundColor: "var(--color-background-primary)", border: "1px solid var(--color-border-default)", borderRadius: "var(--border-radius-medium)", overflow: "hidden" }}>
              <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--color-border-default)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "var(--color-text-default)", fontSize: "14px", fontWeight: 600 }}>Exercício Prático</span>
                <span style={{ color: "var(--color-interactive-accent)", fontSize: "12px", fontWeight: 600 }}>JS Sandbox</span>
              </div>
              <textarea 
                placeholder="// Escreva seu código JavaScript aqui..."
                style={{ width: "100%", height: "200px", resize: "vertical", backgroundColor: "#1e1e1e", border: "none", color: "#d4d4d4", padding: "16px", fontFamily: "monospace", fontSize: "14px", outline: "none", boxSizing: "border-box" }}
              />
              <div style={{ padding: "12px 16px", borderTop: "1px solid var(--color-border-default)", display: "flex", justifyContent: "flex-end" }}>
                <button style={{ padding: "8px 16px", backgroundColor: "var(--color-interactive-accent)", border: "none", borderRadius: "6px", color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: "13px" }}>Executar Código</button>
              </div>
            </div>
          )}
          {abaAtiva === "recursos" && <p className="body-default" style={{ color: "var(--color-text-subtle)" }}>Nenhum recurso disponível para esta aula.</p>}
        </div>
      </main>

      {/* Sidebar desktop */}
      {!isMobile && (
        <aside style={{ position: "sticky", top: "80px", height: "fit-content" }}>
          {listaAulas}
        </aside>
      )}
    </div>
  );
}
