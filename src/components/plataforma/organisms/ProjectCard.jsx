"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import useMobile from "@/hooks/useMobile";

const STATUS_CONFIG = {
  aberto: { label: "Aberto", bg: "rgba(0,191,165,0.15)", color: "var(--color-feedback-success)" },
  em_andamento: { label: "Em andamento", bg: "rgba(255,193,7,0.15)", color: "var(--color-feedback-warning)" },
  concluido: { label: "Concluído", bg: "rgba(255,255,255,0.08)", color: "var(--color-text-subtle)" },
};

export default function ProjectCard({ projeto }) {
  const router = useRouter();
  const isMobile = useMobile();
  const [hovered, setHovered] = useState(false);
  const st = STATUS_CONFIG[projeto.status] || STATUS_CONFIG.concluido;

  const onClick = () => router.push(`/app/projetos/detalhes?id=${projeto.id}`);

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        zIndex: (!isMobile && hovered) ? 10 : 1,
        borderRadius: "6px",
        cursor: "pointer",
      }}
    >
      <div style={{
        backgroundColor: "var(--color-background-secondary)",
        border: `1px solid ${(!isMobile && hovered) ? "var(--color-interactive-accent)" : "var(--color-border-default)"}`,
        borderRadius: "6px",
        display: "flex", flexDirection: "column",
        position: "relative",
        transform: (!isMobile && hovered) ? "scale(1.04)" : "scale(1)",
        transition: "all 0.3s cubic-bezier(0.25, 1, 0.5, 1)",
        transitionDelay: (!isMobile && hovered) ? "0.4s" : "0s",
        boxShadow: (!isMobile && hovered) ? "0 20px 40px rgba(0,0,0,0.6)" : "none",
        overflow: isMobile ? "hidden" : "visible",
      }}>
        {/* Base */}
        <div style={{ overflow: "hidden", borderRadius: "6px 6px 0 0" }} onClick={onClick}>
          {projeto.thumbnail && (
            <div style={{ height: "160px", width: "100%", position: "relative" }}>
              <img
                src={projeto.thumbnail}
                alt={projeto.titulo}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
          )}
          <div style={{ padding: "16px", display: "flex", flexDirection: "column", position: "relative", zIndex: 2, backgroundColor: "var(--color-background-secondary)", minHeight: projeto.thumbnail ? "auto" : "180px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
              <span style={{
                fontSize: "11px", fontWeight: 700, padding: "3px 8px",
                borderRadius: "99px",
                backgroundColor: st.bg, color: st.color,
                textTransform: "uppercase", letterSpacing: "0.05em"
              }}>
                {st.label}
              </span>
              {projeto.categoria && (
                <span style={{ color: "var(--color-text-subtle)", fontSize: "12px", fontWeight: 500 }}>{projeto.categoria}</span>
              )}
            </div>

            <h3 style={{
              color: "var(--color-text-default)", fontWeight: 700, fontSize: "16px", fontFamily: "var(--font-family-heading)",
              marginBottom: "4px", lineHeight: "1.4",
              display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
            }}>
              {projeto.titulo}
            </h3>

            <p style={{ color: "var(--color-text-subtle)", fontSize: "13px", marginBottom: "12px", fontWeight: 500 }}>
              {projeto.cliente}
            </p>

            {projeto.tags?.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginBottom: "12px" }}>
                {projeto.tags.slice(0, 3).map((tag) => (
                  <span key={tag} style={{
                    fontSize: "11px", padding: "2px 7px",
                    backgroundColor: "rgba(124,58,237,0.1)",
                    color: "var(--color-interactive-accent)",
                    borderRadius: "99px", fontWeight: 600
                  }}>
                    {tag}
                  </span>
                ))}
                {projeto.tags.length > 3 && (
                  <span style={{ fontSize: "11px", color: "var(--color-text-subtle)", fontWeight: 600 }}>+{projeto.tags.length - 3}</span>
                )}
              </div>
            )}

            <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--color-border-default)", paddingTop: "12px" }}>
              <span style={{ color: "var(--color-text-subtle)", fontSize: "12px", fontWeight: 500 }}>
                {projeto.vagas ?? 1} vaga{(projeto.vagas ?? 1) !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>

        {/* Gaveta Suspensa (Pop-up Hover) */}
        {!isMobile && (
          <div style={{
            position: "absolute",
            top: "100%",
            left: "-1px", right: "-1px",
            backgroundColor: "var(--color-background-secondary)",
            borderLeft: `1px solid ${hovered ? "var(--color-interactive-accent)" : "transparent"}`,
            borderRight: `1px solid ${hovered ? "var(--color-interactive-accent)" : "transparent"}`,
            borderBottom: `1px solid ${hovered ? "var(--color-interactive-accent)" : "transparent"}`,
            borderTop: "none",
            borderRadius: "0 0 6px 6px",
            padding: hovered ? "16px" : "0 16px",
            maxHeight: hovered ? "200px" : "0",
            opacity: hovered ? 1 : 0,
            visibility: hovered ? "visible" : "hidden",
            transition: "all 0.3s cubic-bezier(0.25, 1, 0.5, 1)",
            transitionDelay: hovered ? "0.4s" : "0s",
            boxShadow: hovered ? "0 20px 40px rgba(0,0,0,0.6)" : "none",
            overflow: "hidden",
            zIndex: 1,
          }}>
            <p style={{ margin: "0 0 16px", fontSize: "13px", lineHeight: 1.5, color: "var(--color-text-subtle)", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
              {projeto.descricao || "Este projeto oferece uma excelente oportunidade para aplicar seus conhecimentos em um cenário real e enriquecer seu portfólio."}
            </p>
            <button onClick={onClick} style={{
              width: "100%", padding: "10px",
              backgroundColor: "var(--color-interactive-accent)",
              color: "#fff", border: "none", borderRadius: "6px",
              fontSize: "14px", fontWeight: 600, cursor: "pointer",
              transition: "opacity 0.2s"
            }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = "0.8"}
            onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
            >
              Ver Detalhes do Projeto
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
