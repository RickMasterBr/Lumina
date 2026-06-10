"use client";

import { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function PostComposer() {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() || !user) return;
    
    setEnviando(true);
    try {
      await addDoc(collection(db, "postagens"), {
        autorId: user.uid,
        autorNome: user.displayName || user.email?.split("@")[0] || "Usuário",
        autorEmail: user.email,
        conteudo: content.trim(),
        likes: [],
        createdAt: serverTimestamp(),
      });
      setContent("");
    } catch (error) {
      console.error("Erro ao criar postagem:", error);
    } finally {
      setEnviando(false);
    }
  };

  const initial = user?.displayName?.[0] || user?.email?.[0]?.toUpperCase() || "U";

  return (
    <div style={{
      backgroundColor: "var(--color-background-secondary)",
      border: "1px solid var(--color-border-default)",
      borderRadius: "12px",
      padding: "20px",
      marginBottom: "24px"
    }}>
      <div style={{ display: "flex", gap: "16px" }}>
        <div style={{
          width: "48px", height: "48px", borderRadius: "50%",
          backgroundColor: "var(--color-interactive-accent)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "#fff", fontWeight: 700, fontSize: "18px", flexShrink: 0
        }}>
          {initial}
        </div>
        
        <form onSubmit={handleSubmit} style={{ flex: 1, display: "flex", flexDirection: "column", gap: "12px" }}>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="O que você está aprendendo hoje?"
            disabled={enviando}
            style={{
              width: "100%", minHeight: "80px",
              backgroundColor: "transparent",
              border: "none", outline: "none",
              color: "var(--color-text-default)",
              fontSize: "16px", fontFamily: "var(--font-family-base)",
              resize: "none",
            }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--color-border-default)", paddingTop: "12px" }}>
            <div style={{ display: "flex", gap: "8px" }}>
              <button type="button" style={{ background: "none", border: "none", color: "var(--color-text-subtle)", cursor: "pointer", display: "flex", alignItems: "center", padding: "8px", borderRadius: "8px" }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--color-background-tertiary)"}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
              >
                <span className="material-symbols-outlined" style={{ fontSize: "20px" }}>image</span>
              </button>
              <button type="button" style={{ background: "none", border: "none", color: "var(--color-text-subtle)", cursor: "pointer", display: "flex", alignItems: "center", padding: "8px", borderRadius: "8px" }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--color-background-tertiary)"}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
              >
                <span className="material-symbols-outlined" style={{ fontSize: "20px" }}>attachment</span>
              </button>
            </div>
            
            <button
              type="submit"
              disabled={!content.trim() || enviando}
              style={{
                backgroundColor: content.trim() ? "var(--color-interactive-accent)" : "var(--color-border-default)",
                color: "#fff",
                border: "none", borderRadius: "8px",
                padding: "8px 24px", fontSize: "14px", fontWeight: 600,
                cursor: content.trim() && !enviando ? "pointer" : "not-allowed",
                transition: "all 0.2s"
              }}
            >
              {enviando ? "Publicando..." : "Publicar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
