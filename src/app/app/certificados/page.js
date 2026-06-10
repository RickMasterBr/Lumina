"use client";

import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import useMobile from "@/hooks/useMobile";

export default function CertificadosPage() {
  const { user } = useAuth();
  const isMobile = useMobile();
  const [certificados, setCertificados] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function carregar() {
      try {
        const snap = await getDoc(doc(db, "usuarios", user.uid));
        if (!snap.exists()) { setCarregando(false); return; }

        const d = snap.data();
        const ids = d.cursosMatriculados || [];
        if (!ids.length) { setCarregando(false); return; }

        const [cursosSnaps, progressoSnaps] = await Promise.all([
          Promise.all(ids.map((id) => getDoc(doc(db, "cursos", id)))),
          Promise.all(ids.map((id) => getDoc(doc(db, "usuarios", user.uid, "progresso", id)))),
        ]);

        const certs = [];
        cursosSnaps.forEach((cursoSnap, i) => {
          if (!cursoSnap.exists()) return;
          const curso = { id: cursoSnap.id, ...cursoSnap.data() };
          const totalAulas = (curso.aulas || []).length;

          const progressoSnap = progressoSnaps[i];
          const aulasAssistidas = progressoSnap.exists()
            ? (progressoSnap.data().aulasAssistidas || []).length
            : 0;

          const pct = totalAulas > 0 ? Math.round((aulasAssistidas / totalAulas) * 100) : 0;

          if (pct === 100) {
            certs.push({
              ...curso,
              concluidoEm: progressoSnap.data()?.concluidoEm || null,
              nomeAluno: d.nome || user.displayName || user.email?.split("@")[0] || "Estudante",
            });
          }
        });

        setCertificados(certs);
      } catch (err) {
        console.error("Erro ao carregar certificados:", err);
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [user]);

  const formatarData = (timestamp) => {
    if (!timestamp) return new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
  };

  return (
    <div style={{ width: "100%", paddingBottom: "64px" }}>
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{
          fontFamily: "var(--font-family-heading)", fontSize: "32px",
          fontWeight: 700, color: "var(--color-text-default)",
          letterSpacing: "-0.02em", marginBottom: "8px"
        }}>
          Meus Certificados
        </h1>
        <p style={{ fontSize: "16px", color: "var(--color-text-subtle)", maxWidth: "600px", lineHeight: 1.5 }}>
          Certificados emitidos ao concluir 100% de um curso. Compartilhe suas conquistas!
        </p>
      </div>

      {carregando ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}>
          <div className="spinner" />
        </div>
      ) : certificados.length === 0 ? (
        /* Empty State */
        <div style={{
          backgroundColor: "var(--color-background-secondary)",
          border: "1px solid var(--color-border-default)",
          borderRadius: "6px", padding: "64px 24px",
          display: "flex", flexDirection: "column",
          alignItems: "center", textAlign: "center", minHeight: "300px",
          justifyContent: "center"
        }}>
          <div style={{
            width: "80px", height: "80px", borderRadius: "50%",
            backgroundColor: "rgba(124,58,237,0.1)", color: "var(--color-interactive-accent)",
            display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "24px"
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: "40px", fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
          </div>
          <h2 style={{ fontSize: "24px", fontWeight: 700, fontFamily: "var(--font-family-heading)", color: "var(--color-text-default)", marginBottom: "12px" }}>
            Nenhum certificado ainda
          </h2>
          <p style={{ fontSize: "16px", color: "var(--color-text-subtle)", maxWidth: "400px", lineHeight: 1.5 }}>
            Complete 100% de um curso para receber seu certificado de conclusão. Continue aprendendo!
          </p>
        </div>
      ) : (
        /* Grid de Certificados */
        <div style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill, minmax(400px, 1fr))",
          gap: "24px"
        }}>
          {certificados.map((cert) => (
            <div
              key={cert.id}
              style={{
                backgroundColor: "var(--color-background-secondary)",
                border: "1px solid var(--color-border-default)",
                borderRadius: "6px",
                overflow: "hidden",
                transition: "all 0.3s cubic-bezier(0.25, 1, 0.5, 1)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--color-interactive-accent)";
                e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.4)";
                e.currentTarget.style.transform = "translateY(-4px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--color-border-default)";
                e.currentTarget.style.boxShadow = "none";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              {/* Visual do Certificado */}
              <div style={{
                background: "linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(59,130,246,0.1) 100%)",
                padding: "32px", textAlign: "center", position: "relative",
                borderBottom: "1px solid var(--color-border-default)"
              }}>
                {/* Selo */}
                <div style={{
                  width: "64px", height: "64px", borderRadius: "50%",
                  background: "linear-gradient(135deg, #7C3AED, #3B82F6)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  margin: "0 auto 16px", boxShadow: "0 4px 20px rgba(124,58,237,0.4)"
                }}>
                  <span className="material-symbols-outlined" style={{ fontSize: "32px", color: "#fff", fontVariationSettings: "'FILL' 1" }}>verified</span>
                </div>

                <p style={{ fontSize: "11px", fontWeight: 700, color: "var(--color-interactive-accent)", textTransform: "uppercase", letterSpacing: "0.15em", marginBottom: "8px" }}>
                  Certificado de Conclusão
                </p>
                <h3 style={{
                  fontFamily: "var(--font-family-heading)", fontSize: "20px",
                  fontWeight: 700, color: "var(--color-text-default)",
                  lineHeight: 1.3, marginBottom: "12px"
                }}>
                  {cert.titulo}
                </h3>
                <p style={{ fontSize: "14px", color: "var(--color-text-subtle)" }}>
                  Concedido a <strong style={{ color: "var(--color-text-default)" }}>{cert.nomeAluno}</strong>
                </p>
              </div>

              {/* Footer */}
              <div style={{ padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ fontSize: "12px", color: "var(--color-text-subtle)", marginBottom: "2px" }}>Data de emissão</p>
                  <p style={{ fontSize: "14px", color: "var(--color-text-default)", fontWeight: 600 }}>
                    {formatarData(cert.concluidoEm)}
                  </p>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    onClick={() => {
                      const url = `${window.location.origin}/app/certificados?cert=${cert.id}`;
                      navigator.clipboard.writeText(url);
                      alert("Link copiado!");
                    }}
                    style={{
                      padding: "8px 14px", backgroundColor: "transparent",
                      border: "1px solid var(--color-border-default)", borderRadius: "6px",
                      color: "var(--color-text-subtle)", fontSize: "13px", fontWeight: 600,
                      cursor: "pointer", display: "flex", alignItems: "center", gap: "6px",
                      transition: "all 0.2s"
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--color-interactive-accent)"; e.currentTarget.style.color = "var(--color-text-default)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--color-border-default)"; e.currentTarget.style.color = "var(--color-text-subtle)"; }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>share</span>
                    Compartilhar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
