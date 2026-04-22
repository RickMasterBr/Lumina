"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { doc, getDoc, addDoc, collection, query, where, getDocs, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";

export default function MentorPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { user } = useAuth();

  const [mentor, setMentor] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [solicitacaoEnviada, setSolicitacaoEnviada] = useState(false);

  useEffect(() => {
    if (!id) { router.push("/app/mentoria"); return; }
    async function carregar() {
      try {
        const snap = await getDoc(doc(db, "mentores", id));
        if (!snap.exists()) { router.push("/app/mentoria"); return; }
        setMentor({ id: snap.id, ...snap.data() });

        // Verificar se já existe solicitação ativa do usuário para este mentor
        if (user) {
          const q = query(
            collection(db, "solicitacoes_mentoria"),
            where("mentorId", "==", snap.id),
            where("userId", "==", user.uid),
            where("status", "in", ["pendente", "confirmado"])
          );
          const solSnap = await getDocs(q);
          if (!solSnap.empty) setSolicitacaoEnviada(true);
        }
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [id, user, router]);

  const enviarSolicitacao = async () => {
    setErro("");
    if (!mensagem.trim()) { setErro("Por favor, escreva uma mensagem."); return; }
    setEnviando(true);
    try {
      // Dupla verificação antes de salvar
      const q = query(
        collection(db, "solicitacoes_mentoria"),
        where("mentorId", "==", mentor.id),
        where("userId", "==", user.uid),
        where("status", "in", ["pendente", "confirmado"])
      );
      const existente = await getDocs(q);
      if (!existente.empty) {
        setSolicitacaoEnviada(true);
        setModalAberto(false);
        return;
      }

      await addDoc(collection(db, "solicitacoes_mentoria"), {
        mentorId: mentor.id,
        userId: user.uid,
        nomeUsuario: user.displayName || user.email,
        emailUsuario: user.email,
        mensagem: mensagem.trim(),
        status: "pendente",
        criadoEm: serverTimestamp(),
      });
      setSolicitacaoEnviada(true);
      setModalAberto(false);
      setMensagem("");
    } catch {
      setErro("Erro ao enviar solicitação. Tente novamente.");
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

  if (!mentor) {
    return (
      <div style={{ textAlign: "center", padding: "80px", color: "var(--color-text-subtle)" }}>
        Mentor não encontrado.
      </div>
    );
  }

  return (
    <>
      <div style={{ maxWidth: "720px" }}>
        <button
          onClick={() => router.push("/app/mentoria")}
          style={{ background: "none", border: "none", color: "var(--color-interactive-accent)", cursor: "pointer", marginBottom: "24px", fontSize: "14px", padding: 0 }}
        >
          ← Voltar para Mentoria
        </button>

        <div style={{
          backgroundColor: "var(--color-background-secondary)",
          border: "1px solid var(--color-border-default)",
          borderRadius: "var(--border-radius-large)",
          overflow: "hidden",
        }}>
          {/* Header com foto */}
          <div style={{ display: "flex", gap: "24px", padding: "32px", borderBottom: "1px solid var(--color-border-default)", alignItems: "flex-start" }}>
            <div style={{ width: "96px", height: "96px", borderRadius: "50%", overflow: "hidden", flexShrink: 0, backgroundColor: "var(--color-background-primary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {mentor.fotoUrl ? (
                <img src={mentor.fotoUrl} alt={mentor.nome} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <span style={{ color: "#fff", fontWeight: 700, fontSize: "36px", backgroundColor: "var(--color-interactive-accent)", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {mentor.nome?.[0]?.toUpperCase() || "M"}
                </span>
              )}
            </div>

            <div style={{ flex: 1 }}>
              <span style={{
                fontSize: "12px", fontWeight: 600, padding: "3px 10px",
                borderRadius: "var(--border-radius-pill)",
                backgroundColor: "rgba(111,66,193,0.15)",
                color: "var(--color-interactive-accent)",
                display: "inline-block", marginBottom: "10px",
              }}>
                {mentor.especialidade}
              </span>
              <h1 className="heading-2" style={{ color: "var(--color-text-default)", marginBottom: "0" }}>
                {mentor.nome}
              </h1>
            </div>
          </div>

          {/* Bio */}
          {mentor.bio && (
            <div style={{ padding: "28px 32px", borderBottom: "1px solid var(--color-border-default)" }}>
              <h2 className="heading-3" style={{ color: "var(--color-text-default)", marginBottom: "12px" }}>Sobre</h2>
              <p className="body-default" style={{ color: "var(--color-text-subtle)", lineHeight: "1.7", whiteSpace: "pre-wrap" }}>
                {mentor.bio}
              </p>
            </div>
          )}

          {/* Ações */}
          <div style={{ padding: "24px 32px", display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
            {solicitacaoEnviada ? (
              <>
                <span style={{
                  padding: "10px 20px",
                  backgroundColor: "rgba(0,191,165,0.15)",
                  border: "1px solid var(--color-feedback-success)",
                  borderRadius: "var(--border-radius-pill)",
                  color: "var(--color-feedback-success)",
                  fontSize: "14px", fontWeight: 600,
                }}>
                  ✓ Solicitação enviada
                </span>
                {mentor.agendaUrl && (
                  <a
                    href={mentor.agendaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      padding: "10px 24px",
                      backgroundColor: "var(--color-interactive-accent)",
                      border: "none", borderRadius: "var(--border-radius-pill)",
                      color: "#fff", fontSize: "14px", fontWeight: 600,
                      textDecoration: "none", display: "inline-block",
                    }}
                  >
                    Acessar Agenda →
                  </a>
                )}
              </>
            ) : (
              <button
                onClick={() => setModalAberto(true)}
                style={{
                  padding: "10px 24px",
                  backgroundColor: "var(--color-interactive-accent)",
                  border: "none", borderRadius: "var(--border-radius-pill)",
                  color: "#fff", cursor: "pointer",
                  fontSize: "14px", fontWeight: 600,
                }}
              >
                Solicitar Mentoria
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Modal inline */}
      {modalAberto && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setModalAberto(false); }}
          style={{
            position: "fixed", inset: 0, zIndex: 200,
            backgroundColor: "rgba(0,0,0,0.6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "24px",
          }}
        >
          <div style={{
            backgroundColor: "var(--color-background-secondary)",
            border: "1px solid var(--color-border-default)",
            borderRadius: "var(--border-radius-large)",
            padding: "32px",
            width: "100%", maxWidth: "480px",
          }}>
            <h2 className="heading-3" style={{ color: "var(--color-text-default)", marginBottom: "8px" }}>
              Solicitar Mentoria
            </h2>
            <p className="body-small" style={{ color: "var(--color-text-subtle)", marginBottom: "20px" }}>
              Com {mentor.nome} · {mentor.especialidade}
            </p>

            {erro && (
              <div style={{ backgroundColor: "rgba(244,67,54,0.15)", border: "1px solid var(--color-feedback-error)", borderRadius: "var(--border-radius-medium)", padding: "10px 12px", marginBottom: "16px", color: "var(--color-feedback-error)", fontSize: "13px" }}>
                {erro}
              </div>
            )}

            <div style={{ marginBottom: "20px" }}>
              <label style={{
                display: "block", color: "var(--color-text-subtle)",
                fontSize: "13px", fontWeight: 600, marginBottom: "6px",
                textTransform: "uppercase", letterSpacing: "0.03em",
              }}>
                Mensagem
              </label>
              <textarea
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                placeholder="Descreva o que você gostaria de trabalhar na mentoria..."
                rows={5}
                style={{
                  width: "100%", padding: "10px 14px",
                  backgroundColor: "var(--color-background-primary)",
                  border: "1px solid var(--color-border-default)",
                  borderRadius: "var(--border-radius-medium)",
                  color: "var(--color-text-default)",
                  fontSize: "14px", outline: "none",
                  boxSizing: "border-box", resize: "vertical",
                }}
              />
            </div>

            <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
              <button
                onClick={() => { setModalAberto(false); setErro(""); setMensagem(""); }}
                style={{
                  padding: "10px 20px", backgroundColor: "transparent",
                  border: "1px solid var(--color-border-default)",
                  borderRadius: "var(--border-radius-pill)",
                  color: "var(--color-text-default)", cursor: "pointer", fontSize: "14px",
                }}
              >
                Cancelar
              </button>
              <button
                onClick={enviarSolicitacao}
                disabled={enviando}
                style={{
                  padding: "10px 24px",
                  backgroundColor: "var(--color-interactive-accent)",
                  border: "none", borderRadius: "var(--border-radius-pill)",
                  color: "#fff", cursor: enviando ? "not-allowed" : "pointer",
                  fontSize: "14px", fontWeight: 600, opacity: enviando ? 0.7 : 1,
                }}
              >
                {enviando ? "Enviando..." : "Enviar Solicitação"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
