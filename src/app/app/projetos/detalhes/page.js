"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { doc, getDoc, addDoc, collection, query, where, getDocs, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";

const STATUS_CONFIG = {
  aberto: { label: "Aberto", bg: "rgba(0,191,165,0.15)", color: "var(--color-feedback-success)" },
  em_andamento: { label: "Em andamento", bg: "rgba(255,193,7,0.15)", color: "var(--color-feedback-warning)" },
  concluido: { label: "Concluído", bg: "rgba(255,255,255,0.08)", color: "var(--color-text-subtle)" },
};

const CAND_STATUS = {
  pendente: { label: "Pendente", bg: "rgba(255,193,7,0.15)", color: "var(--color-feedback-warning)" },
  aceito: { label: "Aceito", bg: "rgba(0,191,165,0.15)", color: "var(--color-feedback-success)" },
  rejeitado: { label: "Rejeitado", bg: "rgba(255,255,255,0.08)", color: "var(--color-text-subtle)" },
};

const inputStyle = {
  width: "100%", padding: "10px 14px",
  backgroundColor: "var(--color-background-primary)",
  border: "1px solid var(--color-border-default)",
  borderRadius: "var(--border-radius-medium)",
  color: "var(--color-text-default)",
  fontSize: "14px", outline: "none", boxSizing: "border-box",
};

const labelStyle = {
  display: "block", color: "var(--color-text-subtle)",
  fontSize: "13px", fontWeight: 600, marginBottom: "6px",
  textTransform: "uppercase", letterSpacing: "0.03em",
};

export default function ProjetoDetalhesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { user } = useAuth();

  const [projeto, setProjeto] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [candidaturaExistente, setCandidaturaExistente] = useState(null);
  const [mensagem, setMensagem] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!id) { router.push("/app/projetos"); return; }
    async function carregar() {
      try {
        const snap = await getDoc(doc(db, "projetos", id));
        if (!snap.exists()) { router.push("/app/projetos"); return; }
        setProjeto({ id: snap.id, ...snap.data() });

        if (user) {
          const q = query(
            collection(db, "projetos", snap.id, "candidaturas"),
            where("userId", "==", user.uid)
          );
          const candSnap = await getDocs(q);
          if (!candSnap.empty) {
            setCandidaturaExistente({ id: candSnap.docs[0].id, ...candSnap.docs[0].data() });
          }
        }
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [id, user, router]);

  const enviarCandidatura = async (e) => {
    e.preventDefault();
    setErro("");
    if (!mensagem.trim()) { setErro("Por favor, escreva uma mensagem."); return; }
    setEnviando(true);
    try {
      const docRef = await addDoc(collection(db, "projetos", projeto.id, "candidaturas"), {
        userId: user.uid,
        nomeUsuario: user.displayName || user.email,
        emailUsuario: user.email,
        mensagem: mensagem.trim(),
        portfolioUrl: portfolioUrl.trim(),
        status: "pendente",
        criadoEm: serverTimestamp(),
      });
      setCandidaturaExistente({
        id: docRef.id,
        userId: user.uid,
        nomeUsuario: user.displayName || user.email,
        emailUsuario: user.email,
        mensagem: mensagem.trim(),
        portfolioUrl: portfolioUrl.trim(),
        status: "pendente",
      });
    } catch {
      setErro("Erro ao enviar candidatura. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  };

  if (carregando) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!projeto) {
    return (
      <div style={{ textAlign: "center", padding: "80px", color: "var(--color-text-subtle)" }}>
        Projeto não encontrado.
      </div>
    );
  }

  const st = STATUS_CONFIG[projeto.status] || STATUS_CONFIG.concluido;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "24px", maxWidth: "1100px" }}>
      {/* Conteúdo principal */}
      <main>
        <button
          onClick={() => router.push("/app/projetos")}
          style={{ background: "none", border: "none", color: "var(--color-interactive-accent)", cursor: "pointer", marginBottom: "24px", fontSize: "14px", padding: 0 }}
        >
          ← Voltar para Projetos
        </button>

        {projeto.thumbnail && (
          <div style={{ borderRadius: "var(--border-radius-large)", overflow: "hidden", marginBottom: "24px", maxHeight: "280px" }}>
            <img src={projeto.thumbnail} alt={projeto.titulo} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px", flexWrap: "wrap" }}>
          <span style={{
            fontSize: "12px", fontWeight: 600, padding: "3px 10px",
            borderRadius: "var(--border-radius-pill)",
            backgroundColor: st.bg, color: st.color,
          }}>
            {st.label}
          </span>
          {projeto.categoria && (
            <span style={{ color: "var(--color-text-subtle)", fontSize: "13px" }}>{projeto.categoria}</span>
          )}
        </div>

        <h1 className="heading-2" style={{ color: "var(--color-text-default)", marginBottom: "6px" }}>
          {projeto.titulo}
        </h1>
        <p style={{ color: "var(--color-text-subtle)", fontSize: "14px", marginBottom: "24px" }}>
          Cliente: <strong style={{ color: "var(--color-text-default)" }}>{projeto.cliente}</strong>
        </p>

        {projeto.descricao && (
          <div style={{
            backgroundColor: "var(--color-background-secondary)",
            border: "1px solid var(--color-border-default)",
            borderRadius: "var(--border-radius-large)",
            padding: "24px", marginBottom: "24px",
          }}>
            <h2 className="heading-3" style={{ color: "var(--color-text-default)", marginBottom: "12px" }}>Sobre o Projeto</h2>
            <p className="body-default" style={{ color: "var(--color-text-subtle)", lineHeight: "1.7", whiteSpace: "pre-wrap" }}>
              {projeto.descricao}
            </p>
          </div>
        )}

        {projeto.tags?.length > 0 && (
          <div style={{ marginBottom: "24px" }}>
            <h3 style={{ color: "var(--color-text-subtle)", fontSize: "13px", fontWeight: 600, marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Tags</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {projeto.tags.map((tag) => (
                <span key={tag} style={{
                  fontSize: "13px", padding: "4px 12px",
                  backgroundColor: "var(--color-interactive-accent-subtle)",
                  color: "var(--color-interactive-accent)",
                  borderRadius: "var(--border-radius-pill)",
                  border: "1px solid var(--color-interactive-accent)",
                  fontWeight: 500,
                }}>
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Sidebar candidatura */}
      <aside style={{ position: "sticky", top: "80px", height: "fit-content" }}>
        <div style={{
          backgroundColor: "var(--color-background-secondary)",
          border: "1px solid var(--color-border-default)",
          borderRadius: "var(--border-radius-large)",
          overflow: "hidden",
        }}>
          <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--color-border-default)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ color: "var(--color-text-subtle)", fontSize: "13px" }}>Vagas disponíveis</span>
              <strong style={{ color: "var(--color-text-default)", fontSize: "22px" }}>{projeto.vagas ?? 1}</strong>
            </div>
          </div>

          <div style={{ padding: "24px" }}>
            {candidaturaExistente ? (
              <div>
                <p style={{ color: "var(--color-text-subtle)", fontSize: "13px", marginBottom: "12px" }}>
                  Sua candidatura:
                </p>
                {(() => {
                  const cs = CAND_STATUS[candidaturaExistente.status] || CAND_STATUS.pendente;
                  return (
                    <span style={{
                      display: "inline-block",
                      fontSize: "13px", fontWeight: 600, padding: "6px 14px",
                      borderRadius: "var(--border-radius-pill)",
                      backgroundColor: cs.bg, color: cs.color,
                    }}>
                      {cs.label}
                    </span>
                  );
                })()}
                {candidaturaExistente.status === "aceito" && (
                  <div style={{ marginTop: "16px" }}>
                    <p className="body-small" style={{ color: "var(--color-feedback-success)", marginBottom: "12px" }}>
                      Parabéns! Sua candidatura foi aceita.
                    </p>
                    <button
                      onClick={() => router.push(`/app/projetos/gerenciar?id=${projeto.id}`)}
                      style={{
                        width: "100%", padding: "12px",
                        backgroundColor: "var(--color-interactive-accent)",
                        color: "#fff", border: "none", borderRadius: "var(--border-radius-pill)",
                        fontSize: "14px", fontWeight: 600, cursor: "pointer",
                        transition: "all 0.2s"
                      }}
                    >
                      Acessar Workspace do Projeto
                    </button>
                  </div>
                )}
              </div>
            ) : projeto.status !== "aberto" ? (
              <p className="body-small" style={{ color: "var(--color-text-subtle)" }}>
                Este projeto não está aceitando candidaturas no momento.
              </p>
            ) : (
              <form onSubmit={enviarCandidatura}>
                <h3 style={{ color: "var(--color-text-default)", fontSize: "15px", fontWeight: 600, marginBottom: "16px" }}>
                  Candidatar-se
                </h3>

                {erro && (
                  <div style={{ backgroundColor: "rgba(244,67,54,0.15)", border: "1px solid var(--color-feedback-error)", borderRadius: "var(--border-radius-medium)", padding: "10px", marginBottom: "14px", color: "var(--color-feedback-error)", fontSize: "13px" }}>
                    {erro}
                  </div>
                )}

                <div style={{ marginBottom: "14px" }}>
                  <label style={labelStyle}>Mensagem *</label>
                  <textarea
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    placeholder="Por que você é a pessoa ideal para este projeto?"
                    rows={4}
                    style={{ ...inputStyle, resize: "vertical" }}
                    required
                  />
                </div>

                <div style={{ marginBottom: "20px" }}>
                  <label style={labelStyle}>URL do Portfólio</label>
                  <input
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://seu-portfolio.com"
                    style={inputStyle}
                  />
                </div>

                <button
                  type="submit"
                  disabled={enviando}
                  style={{
                    width: "100%", padding: "12px",
                    backgroundColor: "var(--color-interactive-accent)",
                    border: "none", borderRadius: "var(--border-radius-pill)",
                    color: "#fff", cursor: enviando ? "not-allowed" : "pointer",
                    fontSize: "14px", fontWeight: 600, opacity: enviando ? 0.7 : 1,
                  }}
                >
                  {enviando ? "Enviando..." : "Enviar Candidatura"}
                </button>
              </form>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
