"use client";

import { useState } from "react";

export default function CourseCard({ curso, onClick }) {
  const [hovered, setHovered] = useState(false);
  const corNivel = curso.nivel === "Iniciante" ? "var(--color-level-beginner)"
    : curso.nivel === "Intermediário" ? "var(--color-level-intermediate)"
    : curso.nivel === "Avançado" ? "var(--color-level-advanced)"
    : "var(--color-interactive-accent)";

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        zIndex: hovered ? 10 : 1,
        borderRadius: "6px",
        cursor: "pointer",
      }}
    >
      <div style={{
        backgroundColor: "var(--color-background-secondary)",
        border: `1px solid ${hovered ? "var(--color-interactive-accent)" : "var(--color-border-default)"}`,
        borderRadius: "6px",
        display: "flex", flexDirection: "column",
        position: "relative",
        transform: hovered ? "scale(1.08)" : "scale(1)",
        transition: "all 0.3s cubic-bezier(0.25, 1, 0.5, 1)",
        transitionDelay: hovered ? "0.4s" : "0s",
        boxShadow: hovered ? "0 20px 40px rgba(0,0,0,0.6)" : "none",
        overflow: "visible",
      }}>
        {/* Base */}
        <div style={{ overflow: "hidden", borderRadius: "6px 6px 0 0" }} onClick={onClick}>
          <div style={{ height: "180px", width: "100%", position: "relative", borderTop: `3px solid ${corNivel}` }}>
            <img
              src={curso.thumbnail || "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=800&auto=format&fit=crop"}
              alt={curso.titulo}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            {curso.categoria && (
              <span style={{
                position: "absolute", top: "12px", left: "12px",
                backgroundColor: "rgba(0,0,0,0.7)", color: "#fff",
                fontSize: "11px", fontWeight: 600, padding: "4px 8px", borderRadius: "12px",
                backdropFilter: "blur(4px)",
              }}>
                {curso.categoria}
              </span>
            )}
          </div>
          <div style={{ padding: "16px", display: "flex", flexDirection: "column", position: "relative", zIndex: 2, backgroundColor: "var(--color-background-secondary)" }}>
            <h3 style={{
              color: "var(--color-text-default)", fontWeight: 600, fontSize: "15px",
              marginBottom: "4px", lineHeight: "1.4",
              display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
            }}>
              {curso.titulo}
            </h3>
            <p style={{ color: "var(--color-text-subtle)", fontSize: "13px", marginBottom: "8px" }}>
              {curso.instrutor}
            </p>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ color: corNivel, fontSize: "12px", fontWeight: 500 }}>
                {curso.nivel || "Todos Níveis"}
              </span>
              <span style={{ color: "var(--color-interactive-accent)", fontSize: "13px", fontWeight: 600 }}>
                {curso.aulas ? `${curso.aulas.length} aulas` : "Acessar →"}
              </span>
            </div>
          </div>
        </div>

        {/* Gaveta Suspensa (Pop-up Hover) */}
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
            {curso.descricao || "Explore este curso para dominar as técnicas fundamentais e expandir seus conhecimentos nessa área promissora."}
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
            Acessar Curso
          </button>
        </div>
      </div>
    </article>
  );
}
