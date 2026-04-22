"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function PodcastPage() {
  const router = useRouter();
  const [episodios, setEpisodios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState("");

  useEffect(() => {
    async function carregar() {
      try {
        const q = query(collection(db, "episodios"), where("publicado", "==", true));
        const snap = await getDocs(q);
        setEpisodios(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch {
        setEpisodios([]);
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, []);

  const episodiosFiltrados = episodios.filter((e) =>
    e.titulo?.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", flexWrap: "wrap", gap: "16px" }}>
        <h1 className="heading-2" style={{ color: "var(--color-text-default)" }}>Podcast</h1>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar episódios..."
            style={{
              padding: "10px 12px",
              backgroundColor: "var(--color-background-secondary)",
              border: "1px solid var(--color-border-default)",
              borderRadius: "var(--border-radius-medium)",
              color: "var(--color-text-default)",
              fontSize: "14px", outline: "none", width: "240px",
            }}
          />
          <span className="body-small" style={{ color: "var(--color-text-subtle)", whiteSpace: "nowrap" }}>
            {episodiosFiltrados.length} episódio{episodiosFiltrados.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {carregando ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}>
          <div className="spinner" />
        </div>
      ) : episodiosFiltrados.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px", color: "var(--color-text-subtle)" }}>
          <p className="body-default">Nenhum episódio encontrado.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
          {episodiosFiltrados.map((ep) => (
            <article
              key={ep.id}
              onClick={() => router.push(`/app/podcast/episodio?id=${ep.id}`)}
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
              <div style={{
                height: "6px",
                backgroundColor: ep.plataforma === "spotify" ? "#1DB954" : "var(--color-interactive-accent)",
              }} />
              <div style={{ padding: "20px", display: "flex", flexDirection: "column", flexGrow: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                  <span style={{
                    fontSize: "11px", fontWeight: 600, padding: "3px 8px",
                    borderRadius: "var(--border-radius-pill)",
                    backgroundColor: ep.plataforma === "spotify" ? "rgba(29,185,84,0.15)" : "rgba(255,0,0,0.1)",
                    color: ep.plataforma === "spotify" ? "#1DB954" : "#FF0000",
                    textTransform: "capitalize",
                  }}>
                    {ep.plataforma}
                  </span>
                  {ep.duracao && (
                    <span style={{ color: "var(--color-text-subtle)", fontSize: "12px" }}>
                      {ep.duracao}
                    </span>
                  )}
                </div>

                <h3 style={{
                  color: "var(--color-text-default)", fontWeight: 600, fontSize: "15px",
                  marginBottom: "8px", lineHeight: "1.4",
                  display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
                }}>
                  {ep.titulo}
                </h3>

                {ep.descricao && (
                  <p style={{
                    color: "var(--color-text-subtle)", fontSize: "13px", lineHeight: "1.5",
                    marginBottom: "16px",
                    display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden",
                  }}>
                    {ep.descricao}
                  </p>
                )}

                <div style={{ marginTop: "auto", display: "flex", justifyContent: "flex-end" }}>
                  <span style={{ color: "var(--color-interactive-accent)", fontSize: "13px", fontWeight: 600 }}>
                    Ouvir →
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
