"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import PodcastCard from "@/components/plataforma/organisms/PodcastCard";

export default function PodcastPage() {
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
    <div style={{ width: "100%", paddingBottom: "64px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px", flexWrap: "wrap", gap: "16px" }}>
        <h1 style={{ fontFamily: "var(--font-family-heading)", fontSize: "32px", fontWeight: 700, color: "var(--color-text-default)", letterSpacing: "-0.02em" }}>Podcasts</h1>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar episódios..."
            style={{
              padding: "10px 16px",
              backgroundColor: "var(--color-background-secondary)",
              border: "1px solid var(--color-border-default)",
              borderRadius: "6px",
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
        <div style={{ textAlign: "center", padding: "60px", color: "var(--color-text-subtle)", backgroundColor: "var(--color-background-secondary)", borderRadius: "6px", border: "1px solid var(--color-border-default)" }}>
          <p style={{ fontSize: "16px" }}>Nenhum episódio encontrado.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "24px", paddingBottom: "60px" }}>
          {episodiosFiltrados.map((ep) => (
            <PodcastCard key={ep.id} episodio={ep} />
          ))}
        </div>
      )}
    </div>
  );
}
