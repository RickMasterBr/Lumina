"use client";

import Link from "next/link";

export default function NotFound() {
  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      backgroundColor: "var(--color-background-primary)",
      textAlign: "center", padding: "24px"
    }}>
      <div style={{ marginBottom: "32px", position: "relative" }}>
        <h1 style={{
          fontSize: "120px", fontWeight: 800, fontFamily: "var(--font-family-heading)",
          background: "linear-gradient(135deg, #7C3AED, #3B82F6)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          lineHeight: 1, margin: 0, textShadow: "0 20px 40px rgba(124,58,237,0.2)"
        }}>
          404
        </h1>
        <div style={{
          position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
          width: "100%", height: "100%", filter: "blur(40px)", opacity: 0.3,
          background: "linear-gradient(135deg, #7C3AED, #3B82F6)", zIndex: -1
        }} />
      </div>
      
      <h2 style={{ fontSize: "24px", fontWeight: 700, fontFamily: "var(--font-family-heading)", color: "var(--color-text-default)", marginBottom: "16px" }}>
        Ops! Página não encontrada
      </h2>
      <p style={{ fontSize: "16px", color: "var(--color-text-subtle)", maxWidth: "460px", lineHeight: 1.6, marginBottom: "32px" }}>
        Parece que a página que você está procurando não existe, foi movida ou você não tem permissão para acessá-la.
      </p>
      
      <div style={{ display: "flex", gap: "16px" }}>
        <Link href="/" style={{
          padding: "12px 24px", backgroundColor: "var(--color-interactive-accent)",
          color: "#fff", borderRadius: "99px", textDecoration: "none",
          fontWeight: 600, fontSize: "15px", transition: "opacity 0.2s"
        }}
        onMouseEnter={(e) => e.currentTarget.style.opacity = "0.8"}
        onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
        >
          Ir para a Home
        </Link>
        <button
          onClick={() => window.history.back()}
          style={{
            padding: "12px 24px", backgroundColor: "transparent", border: "1px solid var(--color-border-default)",
            color: "var(--color-text-default)", borderRadius: "99px",
            fontWeight: 600, fontSize: "15px", cursor: "pointer", transition: "all 0.2s"
          }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = "var(--color-interactive-accent)"}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--color-border-default)"}
        >
          Voltar
        </button>
      </div>
    </div>
  );
}
