"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PodcastCard({ episodio }) {
  const router = useRouter();
  const [hovered, setHovered] = useState(false);

  const onClick = () => router.push(`/app/podcast/episodio?id=${episodio.id}`);

  const isSpotify = episodio.plataforma === "spotify";
  const accentColor = isSpotify ? "#1DB954" : "var(--color-interactive-accent)";
  const badgeBg = isSpotify ? "rgba(29,185,84,0.15)" : "rgba(124,58,237,0.15)";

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
          {/* Barra de cor no topo */}
          <div style={{ height: "4px", backgroundColor: accentColor }} />

          <div style={{ padding: "20px", display: "flex", flexDirection: "column", position: "relative", zIndex: 2, backgroundColor: "var(--color-background-secondary)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
              <span style={{
                fontSize: "11px", fontWeight: 700, padding: "3px 8px",
                borderRadius: "99px",
                backgroundColor: badgeBg, color: accentColor,
                textTransform: "uppercase", letterSpacing: "0.05em"
              }}>
                {episodio.plataforma || "podcast"}
              </span>
              {episodio.duracao && (
                <span style={{ color: "var(--color-text-subtle)", fontSize: "12px", fontWeight: 500 }}>
                  • {episodio.duracao}
                </span>
              )}
            </div>

            <h3 style={{
              color: "var(--color-text-default)", fontWeight: 700, fontSize: "16px", fontFamily: "var(--font-family-heading)",
              marginBottom: "8px", lineHeight: "1.4",
              display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
            }}>
              {episodio.titulo}
            </h3>

            <div style={{ marginTop: "auto", borderTop: "1px solid var(--color-border-default)", paddingTop: "12px", display: "flex", justifyContent: "flex-end", alignItems: "center" }}>
              <span style={{ color: accentColor, fontSize: "13px", fontWeight: 700, display: "flex", alignItems: "center", gap: "4px" }}>
                Ouvir
                <span className="material-symbols-outlined" style={{ fontSize: "16px", fontVariationSettings: "'FILL' 1" }}>play_circle</span>
              </span>
            </div>
          </div>
        </div>

        {/* Gaveta Suspensa */}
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
            {episodio.descricao || "Um episódio cheio de insights e aprendizados práticos para acelerar sua jornada no mercado."}
          </p>
          <button onClick={onClick} style={{
            width: "100%", padding: "10px",
            backgroundColor: isSpotify ? "#1DB954" : "var(--color-interactive-accent)",
            color: "#fff", border: "none", borderRadius: "6px",
            fontSize: "14px", fontWeight: 600, cursor: "pointer",
            transition: "opacity 0.2s",
            display: "flex", alignItems: "center", justifyContent: "center", gap: "8px"
          }}
          onMouseEnter={(e) => e.currentTarget.style.opacity = "0.8"}
          onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
          >
            <span className="material-symbols-outlined" style={{ fontSize: "18px", fontVariationSettings: "'FILL' 1" }}>play_circle</span>
            Ouvir Episódio
          </button>
        </div>
      </div>
    </article>
  );
}
