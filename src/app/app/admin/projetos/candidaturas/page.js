"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { collection, getDocs, doc, updateDoc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

const CAND_STATUS = {
  pendente: { label: "Pendente", bg: "rgba(255,193,7,0.15)", color: "var(--color-feedback-warning)" },
  aceito: { label: "Aceito", bg: "rgba(0,191,165,0.15)", color: "var(--color-feedback-success)" },
  rejeitado: { label: "Rejeitado", bg: "rgba(255,255,255,0.08)", color: "var(--color-text-subtle)" },
};

export default function CandidaturasPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const projetoId = searchParams.get("projetoId");

  const [candidaturas, setCandidaturas] = useState([]);
  const [tituloProjeto, setTituloProjeto] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(null);

  useEffect(() => {
    async function carregar() {
      if (!projetoId) { setCarregando(false); return; }
      try {
        const [candSnap, projSnap] = await Promise.all([
          getDocs(collection(db, "projetos", projetoId, "candidaturas")),
          getDoc(doc(db, "projetos", projetoId)),
        ]);
        setCandidaturas(candSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
        if (projSnap.exists()) setTituloProjeto(projSnap.data().titulo || "");
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [projetoId]);

  const mudarStatus = async (candId, novoStatus) => {
    setAtualizando(candId);
    try {
      await updateDoc(doc(db, "projetos", projetoId, "candidaturas", candId), { status: novoStatus });
      setCandidaturas((prev) => prev.map((c) => c.id === candId ? { ...c, status: novoStatus } : c));
    } finally {
      setAtualizando(null);
    }
  };

  if (!projetoId) {
    return (
      <div style={{ textAlign: "center", padding: "80px", color: "var(--color-text-subtle)" }}>
        <p className="body-default" style={{ marginBottom: "16px" }}>Nenhum projeto selecionado.</p>
        <button
          onClick={() => router.push("/app/admin/projetos")}
          style={{ padding: "10px 24px", backgroundColor: "var(--color-interactive-accent)", border: "none", borderRadius: "var(--border-radius-pill)", color: "#fff", cursor: "pointer", fontSize: "14px", fontWeight: 600 }}
        >
          Ver Projetos
        </button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
        <h1 className="heading-2" style={{ color: "var(--color-text-default)" }}>Candidaturas</h1>
        <button
          onClick={() => router.push("/app/admin/projetos")}
          style={{ padding: "8px 16px", backgroundColor: "transparent", border: "1px solid var(--color-border-default)", borderRadius: "var(--border-radius-pill)", color: "var(--color-text-subtle)", cursor: "pointer", fontSize: "13px" }}
        >
          ← Voltar
        </button>
      </div>
      {tituloProjeto && (
        <p className="body-small" style={{ color: "var(--color-text-subtle)", marginBottom: "28px" }}>
          Projeto: <strong style={{ color: "var(--color-text-default)" }}>{tituloProjeto}</strong>
          {" · "}{candidaturas.length} candidatura{candidaturas.length !== 1 ? "s" : ""}
        </p>
      )}

      {carregando ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}><div className="spinner" /></div>
      ) : candidaturas.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px", color: "var(--color-text-subtle)" }}>
          <p className="body-default">Nenhuma candidatura recebida.</p>
        </div>
      ) : (
        <div style={{
          backgroundColor: "var(--color-background-secondary)",
          border: "1px solid var(--color-border-default)",
          borderRadius: "var(--border-radius-large)",
          overflow: "hidden",
        }}>
          <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--color-border-default)" }}>
                {["Nome", "E-mail", "Portfólio", "Mensagem", "Status", "Ações"].map((h) => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", color: "var(--color-text-subtle)", fontSize: "12px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {candidaturas.map((cand) => {
                const cs = CAND_STATUS[cand.status] || CAND_STATUS.pendente;
                const emAtualizacao = atualizando === cand.id;
                return (
                  <tr key={cand.id} style={{ borderBottom: "1px solid var(--color-border-default)" }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.02)"}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                  >
                    <td style={{ padding: "14px 16px", color: "var(--color-text-default)", fontSize: "14px", fontWeight: 500 }}>
                      {cand.nomeUsuario || "—"}
                    </td>
                    <td style={{ padding: "14px 16px", color: "var(--color-text-subtle)", fontSize: "13px" }}>
                      {cand.emailUsuario}
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      {cand.portfolioUrl ? (
                        <a href={cand.portfolioUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--color-interactive-accent)", fontSize: "13px" }}>
                          Ver →
                        </a>
                      ) : (
                        <span style={{ color: "var(--color-text-subtle)", fontSize: "13px" }}>—</span>
                      )}
                    </td>
                    <td style={{ padding: "14px 16px", maxWidth: "220px" }}>
                      <p style={{ color: "var(--color-text-subtle)", fontSize: "13px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {cand.mensagem}
                      </p>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{
                        fontSize: "12px", fontWeight: 600, padding: "3px 10px",
                        borderRadius: "var(--border-radius-pill)",
                        backgroundColor: cs.bg, color: cs.color,
                      }}>
                        {cs.label}
                      </span>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ display: "flex", gap: "6px" }}>
                        {cand.status !== "aceito" && (
                          <button
                            onClick={() => mudarStatus(cand.id, "aceito")}
                            disabled={emAtualizacao}
                            style={{ padding: "5px 10px", backgroundColor: "rgba(0,191,165,0.1)", border: "1px solid var(--color-feedback-success)", borderRadius: "var(--border-radius-medium)", color: "var(--color-feedback-success)", cursor: emAtualizacao ? "not-allowed" : "pointer", fontSize: "12px", opacity: emAtualizacao ? 0.6 : 1 }}
                          >
                            Aceitar
                          </button>
                        )}
                        {cand.status !== "rejeitado" && (
                          <button
                            onClick={() => mudarStatus(cand.id, "rejeitado")}
                            disabled={emAtualizacao}
                            style={{ padding: "5px 10px", backgroundColor: "rgba(244,67,54,0.1)", border: "1px solid var(--color-feedback-error)", borderRadius: "var(--border-radius-medium)", color: "var(--color-feedback-error)", cursor: emAtualizacao ? "not-allowed" : "pointer", fontSize: "12px", opacity: emAtualizacao ? 0.6 : 1 }}
                          >
                            Rejeitar
                          </button>
                        )}
                        {cand.status !== "pendente" && (
                          <button
                            onClick={() => mudarStatus(cand.id, "pendente")}
                            disabled={emAtualizacao}
                            style={{ padding: "5px 10px", backgroundColor: "transparent", border: "1px solid var(--color-border-default)", borderRadius: "var(--border-radius-medium)", color: "var(--color-text-subtle)", cursor: emAtualizacao ? "not-allowed" : "pointer", fontSize: "12px", opacity: emAtualizacao ? 0.6 : 1 }}
                          >
                            Pendente
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </div>
      )}
    </div>
  );
}
