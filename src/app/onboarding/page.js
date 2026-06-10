"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";

const OBJETIVOS = [
  { id: "cursos", label: "Estou aqui para fazer cursos", icon: "school", desc: "Aprender novas habilidades com conteúdos de qualidade" },
  { id: "projetos", label: "Estou procurando projetos", icon: "work", desc: "Aplicar conhecimentos em projetos reais" },
  { id: "networking", label: "Quero me conectar com profissionais", icon: "group", desc: "Expandir minha rede e encontrar mentores" },
];

const TOPICOS = [
  "Marketing Digital", "Design UI/UX", "Empreendedorismo Social",
  "SEO", "Mídia Paga", "Inovação", "Branding", "Copywriting",
  "Gestão de Projetos", "Data Analytics", "Desenvolvimento Web",
  "Inteligência Artificial", "Liderança", "Growth Hacking",
  "Produção de Conteúdo", "E-commerce",
];

export default function OnboardingPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [etapa, setEtapa] = useState(1); // 1 = Metas, 2 = Interesses
  const [objetivo, setObjetivo] = useState(null);
  const [interesses, setInteresses] = useState([]);
  const [salvando, setSalvando] = useState(false);

  const toggleInteresse = (topico) => {
    setInteresses((prev) =>
      prev.includes(topico) ? prev.filter((t) => t !== topico) : [...prev, topico]
    );
  };

  const handleConcluir = async () => {
    if (!user) return;
    setSalvando(true);
    try {
      await updateDoc(doc(db, "usuarios", user.uid), {
        objetivo: objetivo || "cursos",
        interesses,
        onboardingCompleto: true,
      });
      router.push("/app/dashboard");
    } catch (err) {
      console.error("Erro no onboarding:", err);
      router.push("/app/dashboard");
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      backgroundColor: "var(--color-background-primary)", padding: "24px",
    }}>
      <div style={{
        backgroundColor: "var(--color-background-secondary)",
        border: "1px solid var(--color-border-default)",
        borderRadius: "6px", padding: "48px", width: "100%", maxWidth: "560px",
      }}>
        {/* Progress */}
        <div style={{ display: "flex", gap: "8px", marginBottom: "40px" }}>
          {[1, 2].map((step) => (
            <div key={step} style={{
              flex: 1, height: "4px", borderRadius: "99px",
              backgroundColor: etapa >= step ? "var(--color-interactive-accent)" : "var(--color-border-default)",
              transition: "background-color 0.3s"
            }} />
          ))}
        </div>

        {etapa === 1 ? (
          /* ========== ETAPA 1: Objetivo ========== */
          <>
            <div style={{ textAlign: "center", marginBottom: "32px" }}>
              <div style={{
                width: "56px", height: "56px", borderRadius: "50%",
                background: "linear-gradient(135deg, #7C3AED, #3B82F6)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 16px", boxShadow: "0 4px 20px rgba(124,58,237,0.4)"
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: "28px", color: "#fff", fontVariationSettings: "'FILL' 1" }}>rocket_launch</span>
              </div>
              <h1 style={{
                fontFamily: "var(--font-family-heading)", fontSize: "28px",
                fontWeight: 700, color: "var(--color-text-default)",
                letterSpacing: "-0.02em", marginBottom: "8px"
              }}>
                Bem-vindo(a) à Lúmina!
              </h1>
              <p style={{ fontSize: "16px", color: "var(--color-text-subtle)", lineHeight: 1.5 }}>
                Qual seu objetivo principal aqui?
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "32px" }}>
              {OBJETIVOS.map((obj) => (
                <button
                  key={obj.id}
                  onClick={() => setObjetivo(obj.id)}
                  style={{
                    display: "flex", alignItems: "center", gap: "16px",
                    padding: "16px 20px", borderRadius: "6px",
                    backgroundColor: objetivo === obj.id ? "rgba(124,58,237,0.1)" : "transparent",
                    border: `2px solid ${objetivo === obj.id ? "var(--color-interactive-accent)" : "var(--color-border-default)"}`,
                    cursor: "pointer", textAlign: "left", transition: "all 0.2s",
                    color: "var(--color-text-default)",
                  }}
                  onMouseEnter={(e) => { if (objetivo !== obj.id) e.currentTarget.style.borderColor = "rgba(124,58,237,0.4)"; }}
                  onMouseLeave={(e) => { if (objetivo !== obj.id) e.currentTarget.style.borderColor = "var(--color-border-default)"; }}
                >
                  <div style={{
                    width: "44px", height: "44px", borderRadius: "50%",
                    backgroundColor: objetivo === obj.id ? "var(--color-interactive-accent)" : "rgba(124,58,237,0.1)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "all 0.2s", flexShrink: 0,
                  }}>
                    <span className="material-symbols-outlined" style={{
                      fontSize: "22px",
                      color: objetivo === obj.id ? "#fff" : "var(--color-interactive-accent)",
                      fontVariationSettings: "'FILL' 1"
                    }}>{obj.icon}</span>
                  </div>
                  <div>
                    <p style={{ fontSize: "15px", fontWeight: 600, marginBottom: "2px" }}>{obj.label}</p>
                    <p style={{ fontSize: "13px", color: "var(--color-text-subtle)" }}>{obj.desc}</p>
                  </div>
                </button>
              ))}
            </div>

            <button
              onClick={() => setEtapa(2)}
              disabled={!objetivo}
              style={{
                width: "100%", padding: "14px",
                backgroundColor: objetivo ? "var(--color-interactive-accent)" : "var(--color-border-default)",
                color: "#fff", border: "none", borderRadius: "6px",
                fontSize: "15px", fontWeight: 600,
                cursor: objetivo ? "pointer" : "not-allowed",
                opacity: objetivo ? 1 : 0.5, transition: "all 0.2s"
              }}
            >
              Próximo
            </button>
          </>
        ) : (
          /* ========== ETAPA 2: Interesses ========== */
          <>
            <div style={{ textAlign: "center", marginBottom: "32px" }}>
              <div style={{
                width: "56px", height: "56px", borderRadius: "50%",
                background: "linear-gradient(135deg, #7C3AED, #3B82F6)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 16px", boxShadow: "0 4px 20px rgba(124,58,237,0.4)"
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: "28px", color: "#fff", fontVariationSettings: "'FILL' 1" }}>interests</span>
              </div>
              <h1 style={{
                fontFamily: "var(--font-family-heading)", fontSize: "28px",
                fontWeight: 700, color: "var(--color-text-default)",
                letterSpacing: "-0.02em", marginBottom: "8px"
              }}>
                Personalize sua jornada
              </h1>
              <p style={{ fontSize: "16px", color: "var(--color-text-subtle)", lineHeight: 1.5 }}>
                Selecione tópicos de interesse para recomendações personalizadas
              </p>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "32px", justifyContent: "center" }}>
              {TOPICOS.map((topico) => {
                const sel = interesses.includes(topico);
                return (
                  <button
                    key={topico}
                    onClick={() => toggleInteresse(topico)}
                    style={{
                      padding: "8px 16px", borderRadius: "99px",
                      backgroundColor: sel ? "var(--color-interactive-accent)" : "transparent",
                      border: `1px solid ${sel ? "var(--color-interactive-accent)" : "var(--color-border-default)"}`,
                      color: sel ? "#fff" : "var(--color-text-default)",
                      fontSize: "14px", fontWeight: sel ? 600 : 500,
                      cursor: "pointer", transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) => { if (!sel) e.currentTarget.style.borderColor = "var(--color-interactive-accent)"; }}
                    onMouseLeave={(e) => { if (!sel) e.currentTarget.style.borderColor = "var(--color-border-default)"; }}
                  >
                    {topico}
                  </button>
                );
              })}
            </div>

            <div style={{ display: "flex", gap: "12px" }}>
              <button
                onClick={() => setEtapa(1)}
                style={{
                  flex: 1, padding: "14px",
                  backgroundColor: "transparent",
                  border: "1px solid var(--color-border-default)",
                  color: "var(--color-text-default)", borderRadius: "6px",
                  fontSize: "15px", fontWeight: 600, cursor: "pointer",
                  transition: "all 0.2s"
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = "var(--color-interactive-accent)"}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--color-border-default)"}
              >
                Voltar
              </button>
              <button
                onClick={handleConcluir}
                disabled={salvando}
                style={{
                  flex: 2, padding: "14px",
                  backgroundColor: "var(--color-interactive-accent)",
                  color: "#fff", border: "none", borderRadius: "6px",
                  fontSize: "15px", fontWeight: 600,
                  cursor: salvando ? "not-allowed" : "pointer",
                  opacity: salvando ? 0.7 : 1, transition: "all 0.2s"
                }}
              >
                {salvando ? "Salvando..." : "Concluir"}
              </button>
            </div>
          </>
        )}

        {/* Pular */}
        <button
          onClick={() => router.push("/app/dashboard")}
          style={{
            display: "block", margin: "16px auto 0", padding: "8px",
            background: "none", border: "none",
            color: "var(--color-text-subtle)", fontSize: "13px",
            cursor: "pointer", textDecoration: "underline",
          }}
        >
          Pular por agora
        </button>
      </div>
    </div>
  );
}
