"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function AdminMentoriaPage() {
  const router = useRouter();
  const [mentores, setMentores] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    getDocs(collection(db, "mentores")).then((snap) => {
      setMentores(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setCarregando(false);
    });
  }, []);

  const excluir = async (id) => {
    if (!confirm("Confirmar exclusão do mentor?")) return;
    await deleteDoc(doc(db, "mentores", id));
    setMentores((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
        <h1 className="heading-2" style={{ color: "var(--color-text-default)" }}>Mentores</h1>
        <button
          onClick={() => router.push("/app/admin/mentoria/novo")}
          style={{
            padding: "10px 20px",
            backgroundColor: "var(--color-interactive-accent)",
            color: "#fff", border: "none",
            borderRadius: "var(--border-radius-pill)",
            cursor: "pointer", fontSize: "14px", fontWeight: 600,
          }}
        >
          + Novo Mentor
        </button>
      </div>

      {carregando ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}><div className="spinner" /></div>
      ) : mentores.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px", color: "var(--color-text-subtle)" }}>
          <p className="body-default">Nenhum mentor cadastrado ainda.</p>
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
                {["Nome", "Especialidade", "Disponível", "Ações"].map((h) => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", color: "var(--color-text-subtle)", fontSize: "12px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mentores.map((mentor) => (
                <tr key={mentor.id} style={{ borderBottom: "1px solid var(--color-border-default)" }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.02)"}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                >
                  <td style={{ padding: "14px 16px", color: "var(--color-text-default)", fontSize: "14px", fontWeight: 500 }}>
                    {mentor.nome}
                  </td>
                  <td style={{ padding: "14px 16px", color: "var(--color-text-subtle)", fontSize: "14px" }}>
                    {mentor.especialidade}
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    <span style={{
                      fontSize: "12px", fontWeight: 600, padding: "3px 10px",
                      borderRadius: "var(--border-radius-pill)",
                      backgroundColor: mentor.disponivel ? "rgba(0,191,165,0.15)" : "rgba(255,255,255,0.08)",
                      color: mentor.disponivel ? "var(--color-feedback-success)" : "var(--color-text-subtle)",
                    }}>
                      {mentor.disponivel ? "Disponível" : "Indisponível"}
                    </span>
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        onClick={() => router.push(`/app/admin/mentoria/editar?id=${mentor.id}`)}
                        style={{ padding: "5px 12px", backgroundColor: "transparent", border: "1px solid var(--color-border-default)", borderRadius: "var(--border-radius-medium)", color: "var(--color-text-default)", cursor: "pointer", fontSize: "12px" }}
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => excluir(mentor.id)}
                        style={{ padding: "5px 12px", backgroundColor: "rgba(244,67,54,0.1)", border: "1px solid var(--color-feedback-error)", borderRadius: "var(--border-radius-medium)", color: "var(--color-feedback-error)", cursor: "pointer", fontSize: "12px" }}
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}
    </div>
  );
}
