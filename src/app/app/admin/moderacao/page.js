"use client";

import { useEffect, useState } from "react";
import { collection, query, orderBy, onSnapshot, doc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import useMobile from "@/hooks/useMobile";

export default function AdminModeracaoPage() {
  const { user } = useAuth();
  const isMobile = useMobile();
  const [postagens, setPostagens] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, "postagens"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, 
      (snap) => {
        setPostagens(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        setCarregando(false);
      },
      (error) => {
        console.error("Erro no listener de moderação de postagens:", error);
        setCarregando(false);
      }
    );
    return () => unsub();
  }, [user]);

  const handleExcluir = async (id) => {
    if (!confirm("Tem certeza que deseja excluir esta postagem da plataforma?")) return;
    try {
      await deleteDoc(doc(db, "postagens", id));
    } catch (err) {
      console.error(err);
    }
  };

  if (carregando) return <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}><div className="spinner" /></div>;

  return (
    <div style={{ maxWidth: "1000px" }}>
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontFamily: "var(--font-family-heading)", fontSize: "28px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "8px" }}>
          Moderação de Conteúdo
        </h1>
        <p style={{ color: "var(--color-text-subtle)", fontSize: "14px" }}>
          Visualize e gerencie as publicações da Comunidade.
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {postagens.length === 0 ? (
          <p style={{ color: "var(--color-text-subtle)" }}>Nenhuma postagem na comunidade.</p>
        ) : (
          postagens.map(post => (
            <div key={post.id} style={{
              backgroundColor: "var(--color-background-secondary)",
              border: "1px solid var(--color-border-default)",
              borderRadius: "8px", padding: "16px",
              display: "flex", flexDirection: isMobile ? "column" : "row",
              justifyContent: "space-between", alignItems: isMobile ? "flex-start" : "center", gap: "16px"
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                  <span style={{ fontWeight: 600, color: "var(--color-text-default)", fontSize: "14px" }}>{post.autorNome}</span>
                  <span style={{ color: "var(--color-text-subtle)", fontSize: "12px" }}>
                    {post.createdAt?.toDate ? post.createdAt.toDate().toLocaleString() : "agora"}
                  </span>
                </div>
                <p style={{ margin: 0, color: "var(--color-text-default)", fontSize: "14px", lineHeight: "1.4" }}>
                  {post.conteudo}
                </p>
                <div style={{ marginTop: "8px", fontSize: "12px", color: "var(--color-interactive-accent)" }}>
                  {post.likes?.length || 0} curtidas
                </div>
              </div>

              <button
                onClick={() => handleExcluir(post.id)}
                style={{
                  padding: "8px 16px", backgroundColor: "rgba(239, 68, 68, 0.1)", color: "#EF4444",
                  border: "1px solid rgba(239, 68, 68, 0.2)", borderRadius: "6px",
                  fontSize: "13px", fontWeight: 600, cursor: "pointer",
                  display: "flex", alignItems: "center", gap: "6px"
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>delete</span>
                Remover Post
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
