"use client";

export default function CourseCard({ curso, onClick }) {
  const corNivel = curso.nivel === "Iniciante" ? "var(--color-level-beginner)"
    : curso.nivel === "Intermediário" ? "var(--color-level-intermediate)"
    : curso.nivel === "Avançado" ? "var(--color-level-advanced)"
    : "var(--color-interactive-accent)";

  return (
    <article
      onClick={onClick}
      style={{
        backgroundColor: "var(--color-background-secondary)",
        border: "1px solid var(--color-border-default)",
        borderRadius: "8px",
        overflow: "hidden", cursor: "pointer",
        display: "flex", flexDirection: "column",
        transition: "border-color 0.2s ease-in-out",
      }}
      onMouseEnter={(e) => e.currentTarget.style.borderColor = "var(--color-interactive-accent)"}
      onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--color-border-default)"}
    >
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
      <div style={{ padding: "16px", display: "flex", flexDirection: "column", flexGrow: 1 }}>
        <h3 style={{
          color: "var(--color-text-default)", fontWeight: 600, fontSize: "15px",
          marginBottom: "4px", lineHeight: "1.4",
          display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
        }}>
          {curso.titulo}
        </h3>
        <p style={{ color: "var(--color-text-subtle)", fontSize: "13px", marginBottom: "16px" }}>
          {curso.instrutor}
        </p>
        <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ color: corNivel, fontSize: "12px", fontWeight: 500 }}>
            {curso.nivel || "Todos Níveis"}
          </span>
          <span style={{ color: "var(--color-interactive-accent)", fontSize: "13px", fontWeight: 600 }}>
            Acessar →
          </span>
        </div>
      </div>
    </article>
  );
}
