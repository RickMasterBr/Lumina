"use client";

import { useEffect, useState } from "react";
import { collection, query, getDocs, doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import useMobile from "@/hooks/useMobile";

export default function AdminValidacaoPage() {
  const isMobile = useMobile();
  const [entregas, setEntregas] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function load() {
      // Mock: na vida real isso viria de uma subcoleção "entregas" ou do documento do projeto "em andamento"
      // Para simular, vamos pegar projetos "em_andamento" e gerar entregas fake
      try {
        const snaps = await getDocs(query(collection(db, "projetos")));
        const mockEntregas = snaps.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(p => p.status === "em_andamento")
          .slice(0, 3)
          .map(p => ({
            id: p.id,
            projetoId: p.id,
            projetoTitulo: p.titulo,
            alunoNome: "Estudante Demo",
            urlFigma: "https://figma.com/file/exemplo",
            status: "pendente", // pendente, aprovado, rejeitado
            data: new Date()
          }));
        
        setEntregas(mockEntregas);
      } catch (err) {
        console.error(err);
      } finally {
        setCarregando(false);
      }
    }
    load();
  }, []);

  const handleAcao = (id, novoStatus) => {
    setEntregas(prev => prev.map(e => e.id === id ? { ...e, status: novoStatus } : e));
    // Na vida real: updateDoc(doc(db, "projetos", id), { statusValidacao: novoStatus })
  };

  if (carregando) return <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}><div className="spinner" /></div>;

  return (
    <div style={{ maxWidth: "1000px" }}>
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontFamily: "var(--font-family-heading)", fontSize: "28px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "8px" }}>
          Validação de Protótipos
        </h1>
        <p style={{ color: "var(--color-text-subtle)", fontSize: "14px" }}>
          Revise e aprove as entregas finais dos alunos nos projetos de mercado.
        </p>
      </div>

      <div style={{ backgroundColor: "var(--color-background-secondary)", border: "1px solid var(--color-border-default)", borderRadius: "12px", overflow: "hidden" }}>
        <div style={{ display: isMobile ? "none" : "grid", gridTemplateColumns: "1fr 2fr 1.5fr 2fr", gap: "16px", padding: "16px 24px", borderBottom: "1px solid var(--color-border-default)", backgroundColor: "rgba(0,0,0,0.2)", fontSize: "12px", fontWeight: 700, color: "var(--color-text-subtle)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          <span>Aluno</span>
          <span>Projeto</span>
          <span>Entrega (Link)</span>
          <span>Ações</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          {entregas.length === 0 ? (
            <div style={{ padding: "32px", textAlign: "center", color: "var(--color-text-subtle)" }}>Nenhuma entrega pendente.</div>
          ) : (
            entregas.map((entrega) => (
              <div key={entrega.id} style={{
                display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 2fr 1.5fr 2fr", gap: "16px",
                padding: "16px 24px", borderBottom: "1px solid var(--color-border-default)", alignItems: "center"
              }}>
                <div style={{ fontWeight: 600, color: "var(--color-text-default)", fontSize: "14px" }}>{entrega.alunoNome}</div>
                <div style={{ color: "var(--color-text-subtle)", fontSize: "14px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{entrega.projetoTitulo}</div>
                <div>
                  <a href={entrega.urlFigma} target="_blank" rel="noreferrer" style={{ color: "var(--color-interactive-accent)", fontSize: "13px", textDecoration: "none", display: "flex", alignItems: "center", gap: "4px" }}>
                    <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>link</span>
                    Acessar Protótipo
                  </a>
                </div>
                <div>
                  {entrega.status === "pendente" ? (
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button onClick={() => handleAcao(entrega.id, "aprovado")} style={{ padding: "6px 12px", backgroundColor: "rgba(16, 185, 129, 0.1)", color: "#10B981", border: "1px solid rgba(16, 185, 129, 0.2)", borderRadius: "6px", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}>Aprovar</button>
                      <button onClick={() => handleAcao(entrega.id, "rejeitado")} style={{ padding: "6px 12px", backgroundColor: "rgba(239, 68, 68, 0.1)", color: "#EF4444", border: "1px solid rgba(239, 68, 68, 0.2)", borderRadius: "6px", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}>Rejeitar</button>
                    </div>
                  ) : (
                    <span style={{ fontSize: "12px", fontWeight: 600, padding: "4px 8px", borderRadius: "99px", backgroundColor: entrega.status === "aprovado" ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)", color: entrega.status === "aprovado" ? "#10B981" : "#EF4444", textTransform: "capitalize" }}>
                      {entrega.status}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
