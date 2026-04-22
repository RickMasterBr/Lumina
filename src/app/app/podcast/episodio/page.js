"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function EpisodioPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  const [episodio, setEpisodio] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    if (!id) { router.push("/app/podcast"); return; }
    async function carregar() {
      try {
        const snap = await getDoc(doc(db, "episodios", id));
        if (!snap.exists()) { router.push("/app/podcast"); return; }
        setEpisodio({ id: snap.id, ...snap.data() });
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [id, router]);

  if (carregando) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!episodio) {
    return (
      <div style={{ textAlign: "center", padding: "80px", color: "var(--color-text-subtle)" }}>
        Episódio não encontrado.
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "800px" }}>
      <button
        onClick={() => router.push("/app/podcast")}
        style={{ background: "none", border: "none", color: "var(--color-interactive-accent)", cursor: "pointer", marginBottom: "24px", fontSize: "14px", padding: 0 }}
      >
        ← Voltar para Podcast
      </button>

      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
        <span style={{
          fontSize: "12px", fontWeight: 600, padding: "3px 10px",
          borderRadius: "var(--border-radius-pill)",
          backgroundColor: episodio.plataforma === "spotify" ? "rgba(29,185,84,0.15)" : "rgba(255,0,0,0.1)",
          color: episodio.plataforma === "spotify" ? "#1DB954" : "#FF0000",
          textTransform: "capitalize",
        }}>
          {episodio.plataforma}
        </span>
        {episodio.duracao && (
          <span style={{ color: "var(--color-text-subtle)", fontSize: "13px" }}>{episodio.duracao}</span>
        )}
      </div>

      <h1 className="heading-2" style={{ color: "var(--color-text-default)", marginBottom: "24px" }}>
        {episodio.titulo}
      </h1>

      <div style={{ position: "relative", paddingBottom: "56.25%", height: 0, borderRadius: "var(--border-radius-large)", overflow: "hidden", backgroundColor: "#000", marginBottom: "28px" }}>
        <iframe
          src={episodio.embedUrl}
          title={episodio.titulo}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: "none" }}
        />
      </div>

      {episodio.descricao && (
        <div style={{
          backgroundColor: "var(--color-background-secondary)",
          border: "1px solid var(--color-border-default)",
          borderRadius: "var(--border-radius-large)",
          padding: "24px",
        }}>
          <h2 className="heading-3" style={{ color: "var(--color-text-default)", marginBottom: "12px" }}>Sobre este episódio</h2>
          <p className="body-default" style={{ color: "var(--color-text-subtle)", lineHeight: "1.7", whiteSpace: "pre-wrap" }}>
            {episodio.descricao}
          </p>
        </div>
      )}
    </div>
  );
}
