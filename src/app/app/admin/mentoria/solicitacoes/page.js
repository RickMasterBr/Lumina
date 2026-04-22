"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

const STATUS_OPCOES = ["Todos", "pendente", "confirmado", "cancelado"];

const STATUS_STYLE = {
  pendente: { bg: "rgba(255,193,7,0.15)", color: "#FFC107" },
  confirmado: { bg: "rgba(0,191,165,0.15)", color: "var(--color-feedback-success)" },
  cancelado: { bg: "rgba(255,255,255,0.08)", color: "var(--color-text-subtle)" },
};

export default function SolicitacoesPage() {
  const [solicitacoes, setSolicitacoes] = useState([]);
  const [mentoresMap, setMentoresMap] = useState({});
  const [carregando, setCarregando] = useState(true);
  const [filtro, setFiltro] = useState("Todos");
  const [atualizando, setAtualizando] = useState(null);

  useEffect(() => {
    async function carregar() {
      const [solSnap, mentSnap] = await Promise.all([
        getDocs(collection(db, "solicitacoes_mentoria")),
        getDocs(collection(db, "mentores")),
      ]);
      const mapa = {};
      mentSnap.docs.forEach((d) => { mapa[d.id] = d.data().nome; });
      setSolicitacoes(solSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setMentoresMap(mapa);
      setCarregando(false);
    }
    carregar();
  }, []);

  const mudarStatus = async (solId, novoStatus) => {
    setAtualizando(solId);
    try {
      await updateDoc(doc(db, "solicitacoes_mentoria", solId), { status: novoStatus });
      setSolicitacoes((prev) => prev.map((s) => s.id === solId ? { ...s, status: novoStatus } : s));
    } finally {
      setAtualizando(null);
    }
  };

  const filtradas = solicitacoes.filter((s) => filtro === "Todos" || s.status === filtro);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
        <h1 className="heading-2" style={{ color: "var(--color-text-default)" }}>Solicitações de Mentoria</h1>
        <span className="body-small" style={{ color: "var(--color-text-subtle)" }}>
          {filtradas.length} solicitaç{filtradas.length !== 1 ? "ões" : "ão"}
        </span>
      </div>

      {/* Filtro de status */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "24px", flexWrap: "wrap" }}>
        {STATUS_OPCOES.map((s) => (
          <button
            key={s}
            onClick={() => setFiltro(s)}
            style={{
              padding: "7px 16px",
              borderRadius: "var(--border-radius-pill)",
              border: filtro === s ? "none" : "1px solid var(--color-border-default)",
              backgroundColor: filtro === s ? "var(--color-interactive-accent)" : "transparent",
              color: filtro === s ? "#fff" : "var(--color-text-subtle)",
              cursor: "pointer", fontSize: "13px", fontWeight: filtro === s ? 600 : 400,
              textTransform: s === "Todos" ? "none" : "capitalize",
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {carregando ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}><div className="spinner" /></div>
      ) : filtradas.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px", color: "var(--color-text-subtle)" }}>
          <p className="body-default">Nenhuma solicitação encontrada.</p>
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
                {["Usuário", "E-mail", "Mentor", "Mensagem", "Status", "Ações"].map((h) => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", color: "var(--color-text-subtle)", fontSize: "12px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtradas.map((sol) => {
                const st = STATUS_STYLE[sol.status] || STATUS_STYLE.cancelado;
                const emAtualizacao = atualizando === sol.id;
                return (
                  <tr key={sol.id} style={{ borderBottom: "1px solid var(--color-border-default)" }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.02)"}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                  >
                    <td style={{ padding: "14px 16px", color: "var(--color-text-default)", fontSize: "14px", fontWeight: 500 }}>
                      {sol.nomeUsuario || "—"}
                    </td>
                    <td style={{ padding: "14px 16px", color: "var(--color-text-subtle)", fontSize: "13px" }}>
                      {sol.emailUsuario}
                    </td>
                    <td style={{ padding: "14px 16px", color: "var(--color-text-default)", fontSize: "14px" }}>
                      {mentoresMap[sol.mentorId] || sol.mentorId}
                    </td>
                    <td style={{ padding: "14px 16px", maxWidth: "220px" }}>
                      <p style={{ color: "var(--color-text-subtle)", fontSize: "13px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {sol.mensagem}
                      </p>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{
                        fontSize: "12px", fontWeight: 600, padding: "3px 10px",
                        borderRadius: "var(--border-radius-pill)",
                        backgroundColor: st.bg, color: st.color,
                        textTransform: "capitalize",
                      }}>
                        {sol.status}
                      </span>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ display: "flex", gap: "6px" }}>
                        {sol.status === "pendente" && (
                          <button
                            onClick={() => mudarStatus(sol.id, "confirmado")}
                            disabled={emAtualizacao}
                            style={{ padding: "5px 10px", backgroundColor: "rgba(0,191,165,0.1)", border: "1px solid var(--color-feedback-success)", borderRadius: "var(--border-radius-medium)", color: "var(--color-feedback-success)", cursor: emAtualizacao ? "not-allowed" : "pointer", fontSize: "12px", opacity: emAtualizacao ? 0.6 : 1 }}
                          >
                            Confirmar
                          </button>
                        )}
                        {sol.status !== "cancelado" && (
                          <button
                            onClick={() => mudarStatus(sol.id, "cancelado")}
                            disabled={emAtualizacao}
                            style={{ padding: "5px 10px", backgroundColor: "rgba(244,67,54,0.1)", border: "1px solid var(--color-feedback-error)", borderRadius: "var(--border-radius-medium)", color: "var(--color-feedback-error)", cursor: emAtualizacao ? "not-allowed" : "pointer", fontSize: "12px", opacity: emAtualizacao ? 0.6 : 1 }}
                          >
                            Cancelar
                          </button>
                        )}
                        {sol.status === "cancelado" && (
                          <button
                            onClick={() => mudarStatus(sol.id, "pendente")}
                            disabled={emAtualizacao}
                            style={{ padding: "5px 10px", backgroundColor: "transparent", border: "1px solid var(--color-border-default)", borderRadius: "var(--border-radius-medium)", color: "var(--color-text-subtle)", cursor: emAtualizacao ? "not-allowed" : "pointer", fontSize: "12px", opacity: emAtualizacao ? 0.6 : 1 }}
                          >
                            Reabrir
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
