"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";

const STATUS_CONFIG = {
  aberto: { label: "Aberto", bg: "rgba(0,191,165,0.15)", color: "var(--color-feedback-success)" },
  em_andamento: { label: "Em andamento", bg: "rgba(255,193,7,0.15)", color: "var(--color-feedback-warning)" },
  concluido: { label: "Concluído", bg: "rgba(255,255,255,0.08)", color: "var(--color-text-subtle)" },
};

export default function AdminProjetosPage() {
  const router = useRouter();
  const [projetos, setProjetos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    getDocs(collection(db, "projetos")).then((snap) => {
      setProjetos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setCarregando(false);
    });
  }, []);

  const excluir = async (id) => {
    if (!confirm("Confirmar exclusão do projeto?")) return;
    await deleteDoc(doc(db, "projetos", id));
    setProjetos((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
        <h1 className="heading-2" style={{ color: "var(--color-text-default)" }}>Projetos</h1>
        <button
          onClick={() => router.push("/app/admin/projetos/novo")}
          style={{
            padding: "10px 20px",
            backgroundColor: "var(--color-interactive-accent)",
            color: "#fff", border: "none",
            borderRadius: "var(--border-radius-pill)",
            cursor: "pointer", fontSize: "14px", fontWeight: 600,
          }}
        >
          + Novo Projeto
        </button>
      </div>

      {carregando ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}><div className="spinner" /></div>
      ) : projetos.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px", color: "var(--color-text-subtle)" }}>
          <p className="body-default">Nenhum projeto cadastrado ainda.</p>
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
                {["Título", "Cliente", "Categoria", "Status", "Vagas", "Publicado", "Ações"].map((h) => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", color: "var(--color-text-subtle)", fontSize: "12px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {projetos.map((projeto) => {
                const st = STATUS_CONFIG[projeto.status] || STATUS_CONFIG.concluido;
                return (
                  <tr key={projeto.id} style={{ borderBottom: "1px solid var(--color-border-default)" }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.02)"}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                  >
                    <td style={{ padding: "14px 16px", color: "var(--color-text-default)", fontSize: "14px", fontWeight: 500 }}>
                      {projeto.titulo}
                    </td>
                    <td style={{ padding: "14px 16px", color: "var(--color-text-subtle)", fontSize: "14px" }}>
                      {projeto.cliente}
                    </td>
                    <td style={{ padding: "14px 16px", color: "var(--color-text-subtle)", fontSize: "14px" }}>
                      {projeto.categoria}
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{
                        fontSize: "12px", fontWeight: 600, padding: "3px 10px",
                        borderRadius: "var(--border-radius-pill)",
                        backgroundColor: st.bg, color: st.color,
                      }}>
                        {st.label}
                      </span>
                    </td>
                    <td style={{ padding: "14px 16px", color: "var(--color-text-default)", fontSize: "14px", textAlign: "center" }}>
                      {projeto.vagas ?? 1}
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{
                        fontSize: "12px", fontWeight: 600, padding: "3px 10px",
                        borderRadius: "var(--border-radius-pill)",
                        backgroundColor: projeto.publicado ? "rgba(0,191,165,0.15)" : "rgba(255,255,255,0.08)",
                        color: projeto.publicado ? "var(--color-feedback-success)" : "var(--color-text-subtle)",
                      }}>
                        {projeto.publicado ? "Publicado" : "Rascunho"}
                      </span>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          onClick={() => router.push(`/app/admin/projetos/editar?id=${projeto.id}`)}
                          style={{ padding: "5px 10px", backgroundColor: "transparent", border: "1px solid var(--color-border-default)", borderRadius: "var(--border-radius-medium)", color: "var(--color-text-default)", cursor: "pointer", fontSize: "12px" }}
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => router.push(`/app/admin/projetos/candidaturas?projetoId=${projeto.id}`)}
                          style={{ padding: "5px 10px", backgroundColor: "rgba(111,66,193,0.1)", border: "1px solid var(--color-interactive-accent)", borderRadius: "var(--border-radius-medium)", color: "var(--color-interactive-accent)", cursor: "pointer", fontSize: "12px" }}
                        >
                          Candidaturas
                        </button>
                        <button
                          onClick={() => excluir(projeto.id)}
                          style={{ padding: "5px 10px", backgroundColor: "rgba(244,67,54,0.1)", border: "1px solid var(--color-feedback-error)", borderRadius: "var(--border-radius-medium)", color: "var(--color-feedback-error)", cursor: "pointer", fontSize: "12px" }}
                        >
                          Excluir
                        </button>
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
