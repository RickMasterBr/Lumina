"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import useMobile from "@/hooks/useMobile";

export default function MentorCard({ mentor }) {
  const router = useRouter();
  const isMobile = useMobile();
  const [hovered, setHovered] = useState(false);

  const onClick = () => router.push(`/app/mentoria/mentor?id=${mentor.id}`);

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
          {/* Foto do Mentor */}
          <div style={{
            height: "180px", width: "100%",
            backgroundColor: "var(--color-background-primary)",
            display: "flex", alignItems: "center", justifyContent: "center",
            overflow: "hidden",
            borderTop: "3px solid var(--color-interactive-accent)",
          }}>
            {mentor.fotoUrl ? (
              <img
                src={mentor.fotoUrl}
                alt={mentor.nome}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <div style={{
                width: "80px", height: "80px", borderRadius: "50%",
                backgroundColor: "var(--color-interactive-accent)",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff", fontWeight: 700, fontSize: "32px",
                boxShadow: "0 0 30px rgba(124,58,237,0.4)",
              }}>
                {mentor.nome?.[0]?.toUpperCase() || "M"}
              </div>
            )}
          </div>

          {/* Conteúdo Base */}
          <div style={{ padding: "16px", display: "flex", flexDirection: "column", position: "relative", zIndex: 2, backgroundColor: "var(--color-background-secondary)" }}>
            <span style={{
              fontSize: "11px", fontWeight: 700, padding: "3px 8px",
              borderRadius: "99px",
              backgroundColor: "rgba(124,58,237,0.1)",
              color: "var(--color-interactive-accent)",
              alignSelf: "flex-start", marginBottom: "10px",
              textTransform: "uppercase", letterSpacing: "0.05em"
            }}>
              {mentor.especialidade || "Mentor"}
            </span>

            <h3 style={{
              color: "var(--color-text-default)", fontWeight: 700, fontSize: "16px", fontFamily: "var(--font-family-heading)",
              marginBottom: "6px", lineHeight: "1.4",
            }}>
              {mentor.nome}
            </h3>

            {mentor.empresa && (
              <p style={{ color: "var(--color-text-subtle)", fontSize: "13px", marginBottom: "8px", fontWeight: 500 }}>
                {mentor.empresa}
              </p>
            )}

            <div style={{ marginTop: "8px", borderTop: "1px solid var(--color-border-default)", paddingTop: "12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ color: "var(--color-text-subtle)", fontSize: "12px" }}>
                {mentor.sessoes ?? 0} sessões
              </span>
              <span style={{ color: "var(--color-interactive-accent)", fontSize: "13px", fontWeight: 700, display: "flex", alignItems: "center", gap: "4px" }}>
                Ver perfil
                <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>arrow_forward</span>
              </span>
            </div>
          </div>
        </div>

        {/* Gaveta Suspensa */}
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
              {mentor.bio || "Especialista com experiência prática e paixão por compartilhar conhecimento. Agende uma sessão e acelere sua jornada."}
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
              Agendar Mentoria
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
