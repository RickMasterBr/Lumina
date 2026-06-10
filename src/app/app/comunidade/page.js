"use client";

import { useEffect, useState } from "react";
import { collection, query, orderBy, onSnapshot, limit } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import PostComposer from "@/components/plataforma/organisms/PostComposer";
import PostCard from "@/components/plataforma/organisms/PostCard";
import useMobile from "@/hooks/useMobile";

export default function ComunidadePage() {
  const { user } = useAuth();
  const isMobile = useMobile();
  const [postagens, setPostagens] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, "postagens"), orderBy("createdAt", "desc"), limit(50));
    const unsub = onSnapshot(q, 
      (snap) => {
        setPostagens(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        setCarregando(false);
      },
      (error) => {
        console.error("Erro no listener de postagens da comunidade:", error);
        setCarregando(false);
      }
    );
    return () => unsub();
  }, [user]);

  const trendingTopics = [
    { label: "#UXDesign", posts: 142 },
    { label: "#CarreiraTech", posts: 89 },
    { label: "#React", posts: 64 },
    { label: "#LuminaNetworking", posts: 45 },
  ];

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", paddingBottom: "40px" }}>
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontFamily: "var(--font-family-heading)", fontSize: "28px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "8px" }}>
          Comunidade
        </h1>
        <p style={{ color: "var(--color-text-subtle)", fontSize: "15px" }}>
          Compartilhe suas ideias, projetos e conecte-se com outros membros.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 300px", gap: "32px" }}>
        {/* Feed Principal */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <PostComposer />

          {carregando ? (
            <div style={{ display: "flex", justifyContent: "center", padding: "40px" }}>
              <div className="spinner" />
            </div>
          ) : postagens.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", backgroundColor: "var(--color-background-secondary)", borderRadius: "12px", border: "1px dashed var(--color-border-default)" }}>
              <span className="material-symbols-outlined" style={{ fontSize: "48px", color: "var(--color-interactive-accent)", opacity: 0.5, marginBottom: "16px" }}>forum</span>
              <h3 style={{ margin: "0 0 8px 0", color: "var(--color-text-default)" }}>Nenhuma postagem ainda</h3>
              <p style={{ margin: 0, color: "var(--color-text-subtle)" }}>Seja o primeiro a compartilhar algo com a comunidade!</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
              {postagens.map(post => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>

        {/* Sidebar Direita (Desktop) */}
        {!isMobile && (
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            {/* Box de Perfil Resumido */}
            <div style={{ backgroundColor: "var(--color-background-secondary)", border: "1px solid var(--color-border-default)", borderRadius: "12px", padding: "24px", textAlign: "center" }}>
              <div style={{
                width: "64px", height: "64px", borderRadius: "50%", margin: "0 auto 16px auto",
                backgroundColor: "var(--color-interactive-accent)", display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff", fontSize: "24px", fontWeight: 700
              }}>
                {user?.displayName?.[0] || user?.email?.[0]?.toUpperCase() || "U"}
              </div>
              <h3 style={{ margin: "0 0 4px 0", fontSize: "16px", color: "var(--color-text-default)" }}>
                {user?.displayName || "Estudante"}
              </h3>
              <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "var(--color-text-subtle)" }}>Membro Lúmina</p>
            </div>

            {/* Trending Topics */}
            <div style={{ backgroundColor: "var(--color-background-secondary)", border: "1px solid var(--color-border-default)", borderRadius: "12px", padding: "20px" }}>
              <h3 style={{ margin: "0 0 16px 0", fontSize: "15px", fontWeight: 600, color: "var(--color-text-default)" }}>Em Alta na Rede</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {trendingTopics.map(topic => (
                  <div key={topic.label}>
                    <p style={{ margin: "0 0 4px 0", fontSize: "14px", fontWeight: 600, color: "var(--color-interactive-accent)", cursor: "pointer" }}>{topic.label}</p>
                    <p style={{ margin: 0, fontSize: "12px", color: "var(--color-text-subtle)" }}>{topic.posts} postagens</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
