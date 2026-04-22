"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function MentoriaPage() {
  const router = useRouter();
  const [mentores, setMentores] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState("");
  const [especialidadeFiltro, setEspecialidadeFiltro] = useState("Todas");

  useEffect(() => {
    async function carregar() {
      try {
        const q = query(collection(db, "mentores"), where("disponivel", "==", true));
        const snap = await getDocs(q);
        setMentores(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch {
        setMentores([]);
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, []);

  const especialidades = ["Todas", ...Array.from(new Set(mentores.map((m) => m.especialidade).filter(Boolean)))];

  const mentoresFiltrados = mentores.filter((m) => {
    const matchBusca = m.nome?.toLowerCase().includes(busca.toLowerCase()) ||
      m.especialidade?.toLowerCase().includes(busca.toLowerCase());
    const matchEsp = especialidadeFiltro === "Todas" || m.especialidade === especialidadeFiltro;
    return matchBusca && matchEsp;
  });

  return (
    <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: "20px" }}>
      {/* Sidebar filtros */}
      <aside>
        <h2 className="heading-3" style={{ color: "var(--color-text-default)", marginBottom: "20px" }}>Filtros</h2>

        <div style={{ marginBottom: "20px" }}>
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar mentores..."
            style={{
              width: "100%", padding: "10px 12px",
              backgroundColor: "var(--color-background-secondary)",
              border: "1px solid var(--color-border-default)",
              borderRadius: "var(--border-radius-medium)",
              color: "var(--color-text-default)",
              fontSize: "14px", outline: "none", boxSizing: "border-box",
            }}
          />
        </div>

        <div>
          <h4 style={{ color: "var(--color-text-subtle)", fontSize: "13px", fontWeight: 600, marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Especialidade
          </h4>
          {especialidades.map((esp) => (
            <label key={esp} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", cursor: "pointer" }}>
              <input
                type="radio"
                name="especialidade"
                value={esp}
                checked={especialidadeFiltro === esp}
                onChange={() => setEspecialidadeFiltro(esp)}
                style={{ accentColor: "var(--color-interactive-accent)" }}
              />
              <span style={{ color: "var(--color-text-default)", fontSize: "14px" }}>{esp}</span>
            </label>
          ))}
        </div>
      </aside>

      {/* Resultados */}
      <main>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <h1 className="heading-2" style={{ color: "var(--color-text-default)" }}>Mentoria</h1>
          <span className="body-small" style={{ color: "var(--color-text-subtle)" }}>
            {mentoresFiltrados.length} mentor{mentoresFiltrados.length !== 1 ? "es" : ""}
          </span>
        </div>

        {carregando ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}>
            <div className="spinner" />
          </div>
        ) : mentoresFiltrados.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px", color: "var(--color-text-subtle)" }}>
            <p className="body-default">Nenhum mentor encontrado.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "20px" }}>
            {mentoresFiltrados.map((mentor) => (
              <article
                key={mentor.id}
                onClick={() => router.push(`/app/mentoria/mentor?id=${mentor.id}`)}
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
                <div style={{ height: "160px", width: "100%", backgroundColor: "var(--color-background-primary)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                  {mentor.fotoUrl ? (
                    <img src={mentor.fotoUrl} alt={mentor.nome} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <div style={{ width: "72px", height: "72px", borderRadius: "50%", backgroundColor: "var(--color-interactive-accent)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: "28px" }}>
                      {mentor.nome?.[0]?.toUpperCase() || "M"}
                    </div>
                  )}
                </div>

                <div style={{ padding: "16px", display: "flex", flexDirection: "column", flexGrow: 1 }}>
                  <span style={{
                    fontSize: "11px", fontWeight: 600, padding: "3px 8px",
                    borderRadius: "var(--border-radius-pill)",
                    backgroundColor: "rgba(111,66,193,0.15)",
                    color: "var(--color-interactive-accent)",
                    alignSelf: "flex-start", marginBottom: "10px",
                  }}>
                    {mentor.especialidade}
                  </span>

                  <h3 style={{ color: "var(--color-text-default)", fontWeight: 600, fontSize: "15px", marginBottom: "6px", lineHeight: "1.4" }}>
                    {mentor.nome}
                  </h3>

                  {mentor.bio && (
                    <p style={{
                      color: "var(--color-text-subtle)", fontSize: "13px", lineHeight: "1.5", marginBottom: "16px",
                      display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
                    }}>
                      {mentor.bio}
                    </p>
                  )}

                  <div style={{ marginTop: "auto", display: "flex", justifyContent: "flex-end" }}>
                    <span style={{ color: "var(--color-interactive-accent)", fontSize: "13px", fontWeight: 600 }}>
                      Ver perfil →
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
