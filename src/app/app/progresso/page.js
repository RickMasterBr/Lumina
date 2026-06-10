"use client";

import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import useMobile from "@/hooks/useMobile";

const BADGES = [
  { id: "primeiro_curso", label: "Primeiro Curso", icon: "school", desc: "Matriculou-se no primeiro curso", cor: "#F59E0B" },
  { id: "explorador", label: "Explorador", icon: "explore", desc: "Visitou todas as seções da plataforma", cor: "#8B5CF6" },
  { id: "social", label: "Social", icon: "group", desc: "Candidatou-se a um projeto", cor: "#3B82F6" },
  { id: "dedicado", label: "Dedicado", icon: "local_fire_department", desc: "5 dias consecutivos na plataforma", cor: "#EF4444" },
  { id: "mentor", label: "Mentorado", icon: "psychology", desc: "Completou uma sessão de mentoria", cor: "#10B981" },
  { id: "graduado", label: "Graduado", icon: "workspace_premium", desc: "Concluiu seu primeiro curso", cor: "#F97316" },
];

export default function ProgressoPage() {
  const { user } = useAuth();
  const isMobile = useMobile();
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function carregar() {
      try {
        const snap = await getDoc(doc(db, "usuarios", user.uid));
        if (!snap.exists()) { setCarregando(false); return; }
        const d = snap.data();

        const ids = d.cursosMatriculados || [];
        let totalAulasAssistidas = 0;
        let totalAulas = 0;
        let cursosConcluidos = 0;

        if (ids.length > 0) {
          const [cursosSnaps, progressoSnaps] = await Promise.all([
            Promise.all(ids.map((id) => getDoc(doc(db, "cursos", id)))),
            Promise.all(ids.map((id) => getDoc(doc(db, "usuarios", user.uid, "progresso", id)))),
          ]);

          cursosSnaps.forEach((cursoSnap, i) => {
            if (!cursoSnap.exists()) return;
            const aulas = (cursoSnap.data().aulas || []).length;
            totalAulas += aulas;
            const assistidas = progressoSnaps[i].exists()
              ? (progressoSnaps[i].data().aulasAssistidas || []).length : 0;
            totalAulasAssistidas += assistidas;
            if (aulas > 0 && assistidas >= aulas) cursosConcluidos++;
          });
        }

        // Badges desbloqueados
        const badgesDesbloqueados = [];
        if (ids.length > 0) badgesDesbloqueados.push("primeiro_curso");
        if (cursosConcluidos > 0) badgesDesbloqueados.push("graduado");
        if ((d.skills || []).length >= 3) badgesDesbloqueados.push("explorador");

        setDados({
          nome: d.nome || "Estudante",
          cursosMatriculados: ids.length,
          cursosConcluidos,
          totalAulasAssistidas,
          totalAulas,
          skills: d.skills || [],
          interesses: d.interesses || [],
          badgesDesbloqueados,
          pontos: (totalAulasAssistidas * 10) + (cursosConcluidos * 100),
        });
      } catch (err) { console.error(err); }
      finally { setCarregando(false); }
    }
    carregar();
  }, [user]);

  if (carregando) return <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}><div className="spinner" /></div>;
  if (!dados) return null;

  const pctGeral = dados.totalAulas > 0 ? Math.round((dados.totalAulasAssistidas / dados.totalAulas) * 100) : 0;

  // Heatmap mockado (últimos 7 dias de atividade simulada com base nos dados reais)
  const diasSemana = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
  const atividadeSemanal = diasSemana.map((_, i) => {
    // Simula atividade baseada nos dados reais
    if (dados.totalAulasAssistidas === 0) return 0;
    const seed = (dados.totalAulasAssistidas * (i + 1)) % 5;
    return seed;
  });

  return (
    <div style={{ width: "100%", paddingBottom: "64px" }}>
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{
          fontFamily: "var(--font-family-heading)", fontSize: "32px",
          fontWeight: 700, color: "var(--color-text-default)",
          letterSpacing: "-0.02em", marginBottom: "8px"
        }}>
          Meu Progresso
        </h1>
        <p style={{ fontSize: "16px", color: "var(--color-text-subtle)", lineHeight: 1.5 }}>
          Acompanhe sua evolução na plataforma Lúmina
        </p>
      </div>

      {/* KPIs Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)",
        gap: "16px", marginBottom: "32px"
      }}>
        {[
          { label: "Cursos Matriculados", value: dados.cursosMatriculados, icon: "auto_stories", color: "#3B82F6" },
          { label: "Cursos Concluídos", value: dados.cursosConcluidos, icon: "check_circle", color: "#10B981" },
          { label: "Aulas Assistidas", value: dados.totalAulasAssistidas, icon: "play_circle", color: "#8B5CF6" },
          { label: "Pontos", value: dados.pontos.toLocaleString(), icon: "star", color: "#F59E0B" },
        ].map((kpi) => (
          <div key={kpi.label} style={{
            backgroundColor: "var(--color-background-secondary)",
            border: "1px solid var(--color-border-default)", borderRadius: "6px",
            padding: "20px", display: "flex", flexDirection: "column",
            transition: "border-color 0.2s",
          }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = kpi.color}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--color-border-default)"}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
              <span className="material-symbols-outlined" style={{ fontSize: "24px", color: kpi.color, fontVariationSettings: "'FILL' 1" }}>{kpi.icon}</span>
            </div>
            <p style={{ fontSize: "28px", fontWeight: 700, fontFamily: "var(--font-family-heading)", color: "var(--color-text-default)", marginBottom: "4px" }}>
              {kpi.value}
            </p>
            <p style={{ fontSize: "13px", color: "var(--color-text-subtle)" }}>{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Row: Progresso Geral + Heatmap */}
      <div style={{
        display: "grid",
        gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
        gap: "24px", marginBottom: "32px"
      }}>
        {/* Progresso Geral (Ring Chart) */}
        <div style={{
          backgroundColor: "var(--color-background-secondary)",
          border: "1px solid var(--color-border-default)", borderRadius: "6px",
          padding: "28px", display: "flex", flexDirection: "column", alignItems: "center"
        }}>
          <h3 style={{ fontFamily: "var(--font-family-heading)", fontSize: "18px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "24px", alignSelf: "flex-start" }}>
            Progresso Geral
          </h3>

          {/* Ring */}
          <div style={{ position: "relative", width: "140px", height: "140px", marginBottom: "16px" }}>
            <svg viewBox="0 0 100 100" style={{ transform: "rotate(-90deg)" }}>
              <circle cx="50" cy="50" r="42" fill="none" stroke="var(--color-border-default)" strokeWidth="8" />
              <circle cx="50" cy="50" r="42" fill="none" stroke="var(--color-interactive-accent)" strokeWidth="8"
                strokeDasharray={`${pctGeral * 2.64} ${264 - pctGeral * 2.64}`}
                strokeLinecap="round" style={{ transition: "stroke-dasharray 1s ease" }}
              />
            </svg>
            <div style={{
              position: "absolute", inset: 0, display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center"
            }}>
              <span style={{ fontSize: "32px", fontWeight: 700, fontFamily: "var(--font-family-heading)", color: "var(--color-text-default)" }}>
                {pctGeral}%
              </span>
            </div>
          </div>

          <p style={{ fontSize: "14px", color: "var(--color-text-subtle)", textAlign: "center" }}>
            {dados.totalAulasAssistidas} de {dados.totalAulas} aulas concluídas
          </p>
        </div>

        {/* Heatmap de Atividade */}
        <div style={{
          backgroundColor: "var(--color-background-secondary)",
          border: "1px solid var(--color-border-default)", borderRadius: "6px",
          padding: "28px"
        }}>
          <h3 style={{ fontFamily: "var(--font-family-heading)", fontSize: "18px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "24px" }}>
            Atividade Semanal
          </h3>

          <div style={{ display: "flex", gap: "8px", justifyContent: "space-between" }}>
            {diasSemana.map((dia, i) => {
              const nivel = atividadeSemanal[i]; // 0-4
              const cores = [
                "var(--color-border-default)",
                "rgba(124,58,237,0.2)",
                "rgba(124,58,237,0.4)",
                "rgba(124,58,237,0.7)",
                "var(--color-interactive-accent)",
              ];
              return (
                <div key={dia} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", flex: 1 }}>
                  <div style={{
                    width: "100%", maxWidth: "48px", aspectRatio: "1", borderRadius: "6px",
                    backgroundColor: cores[nivel],
                    transition: "all 0.3s",
                    display: "flex", alignItems: "center", justifyContent: "center"
                  }}>
                    {nivel > 0 && (
                      <span style={{ fontSize: "12px", fontWeight: 700, color: nivel >= 3 ? "#fff" : "var(--color-interactive-accent)" }}>
                        {nivel}
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: "11px", color: "var(--color-text-subtle)", fontWeight: 500 }}>{dia}</span>
                </div>
              );
            })}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "20px", justifyContent: "flex-end" }}>
            <span style={{ fontSize: "11px", color: "var(--color-text-subtle)" }}>Menos</span>
            {[0, 1, 2, 3, 4].map((n) => (
              <div key={n} style={{
                width: "14px", height: "14px", borderRadius: "3px",
                backgroundColor: [
                  "var(--color-border-default)", "rgba(124,58,237,0.2)",
                  "rgba(124,58,237,0.4)", "rgba(124,58,237,0.7)",
                  "var(--color-interactive-accent)"
                ][n]
              }} />
            ))}
            <span style={{ fontSize: "11px", color: "var(--color-text-subtle)" }}>Mais</span>
          </div>
        </div>
      </div>

      {/* Skills & Interesses */}
      {(dados.skills.length > 0 || dados.interesses.length > 0) && (
        <div style={{
          backgroundColor: "var(--color-background-secondary)",
          border: "1px solid var(--color-border-default)", borderRadius: "6px",
          padding: "28px", marginBottom: "32px"
        }}>
          <h3 style={{ fontFamily: "var(--font-family-heading)", fontSize: "18px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "20px" }}>
            Habilidades & Interesses
          </h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {dados.skills.map((s) => (
              <span key={s} style={{
                padding: "6px 14px", borderRadius: "99px", fontSize: "13px", fontWeight: 600,
                backgroundColor: "rgba(124,58,237,0.15)", color: "var(--color-interactive-accent)"
              }}>{s}</span>
            ))}
            {dados.interesses.map((i) => (
              <span key={i} style={{
                padding: "6px 14px", borderRadius: "99px", fontSize: "13px", fontWeight: 500,
                backgroundColor: "rgba(59,130,246,0.1)", color: "#60A5FA"
              }}>{i}</span>
            ))}
          </div>
        </div>
      )}

      {/* Badges */}
      <div style={{
        backgroundColor: "var(--color-background-secondary)",
        border: "1px solid var(--color-border-default)", borderRadius: "6px",
        padding: "28px"
      }}>
        <h3 style={{ fontFamily: "var(--font-family-heading)", fontSize: "18px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "24px" }}>
          Conquistas
        </h3>

        <div style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "repeat(2, 1fr)" : "repeat(3, 1fr)",
          gap: "16px"
        }}>
          {BADGES.map((badge) => {
            const desbloqueado = dados.badgesDesbloqueados.includes(badge.id);
            return (
              <div key={badge.id} style={{
                padding: "20px", borderRadius: "6px",
                border: `1px solid ${desbloqueado ? badge.cor + "44" : "var(--color-border-default)"}`,
                backgroundColor: desbloqueado ? badge.cor + "0D" : "var(--color-background-primary)",
                opacity: desbloqueado ? 1 : 0.45,
                display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center",
                transition: "all 0.3s",
              }}>
                <div style={{
                  width: "56px", height: "56px", borderRadius: "50%",
                  backgroundColor: desbloqueado ? badge.cor + "22" : "var(--color-border-default)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  marginBottom: "12px"
                }}>
                  <span className="material-symbols-outlined" style={{
                    fontSize: "28px", color: desbloqueado ? badge.cor : "var(--color-text-subtle)",
                    fontVariationSettings: desbloqueado ? "'FILL' 1" : "'FILL' 0"
                  }}>{desbloqueado ? badge.icon : "lock"}</span>
                </div>
                <p style={{ fontSize: "14px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "4px" }}>
                  {badge.label}
                </p>
                <p style={{ fontSize: "12px", color: "var(--color-text-subtle)", lineHeight: 1.4 }}>
                  {badge.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
