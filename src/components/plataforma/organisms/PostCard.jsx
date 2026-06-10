"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { doc, updateDoc, arrayUnion, arrayRemove, collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function PostCard({ post }) {
  const { user, role } = useAuth();
  const [comentarios, setComentarios] = useState([]);
  const [novoComentario, setNovoComentario] = useState("");
  const [mostrarComentarios, setMostrarComentarios] = useState(false);
  const [enviandoComentario, setEnviandoComentario] = useState(false);

  const initial = post.autorNome?.[0]?.toUpperCase() || "U";
  
  const curtiu = post.likes?.includes(user?.uid);
  const data = post.createdAt?.toDate ? post.createdAt.toDate().toLocaleDateString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "Agora mesmo";

  useEffect(() => {
    if (!mostrarComentarios || !user) return;
    
    const q = query(collection(db, `postagens/${post.id}/comentarios`), orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, 
      (snap) => {
        setComentarios(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      },
      (error) => {
        console.error("Erro no listener de comentários:", error);
      }
    );
    return () => unsub();
  }, [mostrarComentarios, post.id, user]);

  const handleLike = async () => {
    if (!user) return;
    const postRef = doc(db, "postagens", post.id);
    try {
      if (curtiu) {
        await updateDoc(postRef, { likes: arrayRemove(user.uid) });
      } else {
        await updateDoc(postRef, { likes: arrayUnion(user.uid) });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!novoComentario.trim() || !user) return;
    
    setEnviandoComentario(true);
    try {
      await addDoc(collection(db, `postagens/${post.id}/comentarios`), {
        autorId: user.uid,
        autorNome: user.displayName || user.email?.split("@")[0] || "Usuário",
        conteudo: novoComentario.trim(),
        createdAt: serverTimestamp()
      });
      setNovoComentario("");
    } catch (err) {
      console.error(err);
    } finally {
      setEnviandoComentario(false);
    }
  };

  const handleDeletePost = async () => {
    if (!confirm("Tem certeza que deseja excluir esta postagem?")) return;
    try {
      await deleteDoc(doc(db, "postagens", post.id));
    } catch(err) {
      console.error("Erro ao excluir", err);
    }
  };

  return (
    <div style={{
      backgroundColor: "var(--color-background-secondary)",
      border: "1px solid var(--color-border-default)",
      borderRadius: "12px",
      padding: "20px",
      marginBottom: "24px"
    }}>
      {/* Header do Post */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <div style={{
            width: "40px", height: "40px", borderRadius: "50%",
            backgroundColor: "var(--color-interactive-accent)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontWeight: 700, fontSize: "16px"
          }}>
            {initial}
          </div>
          <div>
            <h4 style={{ margin: 0, color: "var(--color-text-default)", fontSize: "15px", fontWeight: 600 }}>{post.autorNome}</h4>
            <span style={{ color: "var(--color-text-subtle)", fontSize: "12px" }}>{data}</span>
          </div>
        </div>
        
        {/* Delete option for admin or author */}
        {(role === "admin" || post.autorId === user?.uid) && (
          <button onClick={handleDeletePost} style={{ background: "none", border: "none", color: "var(--color-text-subtle)", cursor: "pointer", padding: "4px" }}>
            <span className="material-symbols-outlined" style={{ fontSize: "20px" }}>delete</span>
          </button>
        )}
      </div>

      {/* Conteúdo */}
      <p style={{ margin: "0 0 16px 0", color: "var(--color-text-default)", fontSize: "15px", lineHeight: "1.5", whiteSpace: "pre-wrap" }}>
        {post.conteudo}
      </p>

      {/* Ações */}
      <div style={{ display: "flex", gap: "16px", borderTop: "1px solid var(--color-border-default)", paddingTop: "12px" }}>
        <button 
          onClick={handleLike}
          style={{ 
            display: "flex", alignItems: "center", gap: "8px", 
            background: "none", border: "none", cursor: "pointer", 
            color: curtiu ? "#EF4444" : "var(--color-text-subtle)",
            fontSize: "14px", fontWeight: 500, padding: "4px 8px", borderRadius: "6px"
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: "20px", fontVariationSettings: curtiu ? "'FILL' 1" : "'FILL' 0" }}>favorite</span>
          {post.likes?.length || 0}
        </button>

        <button 
          onClick={() => setMostrarComentarios(!mostrarComentarios)}
          style={{ 
            display: "flex", alignItems: "center", gap: "8px", 
            background: "none", border: "none", cursor: "pointer", 
            color: "var(--color-text-subtle)",
            fontSize: "14px", fontWeight: 500, padding: "4px 8px", borderRadius: "6px"
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: "20px" }}>chat_bubble</span>
          Comentar
        </button>
      </div>

      {/* Comentários */}
      {mostrarComentarios && (
        <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid var(--color-border-default)" }}>
          <form onSubmit={handleComment} style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
            <input 
              type="text" 
              value={novoComentario}
              onChange={e => setNovoComentario(e.target.value)}
              placeholder="Escreva um comentário..."
              disabled={enviandoComentario}
              style={{
                flex: 1, backgroundColor: "var(--color-background-tertiary)",
                border: "1px solid var(--color-border-default)", borderRadius: "24px",
                padding: "10px 16px", color: "var(--color-text-default)", fontSize: "14px",
                outline: "none"
              }}
            />
            <button type="submit" disabled={!novoComentario.trim() || enviandoComentario} style={{
              background: "none", border: "none", color: novoComentario.trim() ? "var(--color-interactive-accent)" : "var(--color-text-subtle)",
              cursor: novoComentario.trim() ? "pointer" : "default", display: "flex", alignItems: "center"
            }}>
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
            </button>
          </form>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {comentarios.map(c => (
              <div key={c.id} style={{ display: "flex", gap: "12px" }}>
                <div style={{
                  width: "32px", height: "32px", borderRadius: "50%",
                  backgroundColor: "var(--color-interactive-accent-subtle)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "var(--color-interactive-accent)", fontWeight: 700, fontSize: "13px", flexShrink: 0
                }}>
                  {c.autorNome?.[0]?.toUpperCase()}
                </div>
                <div style={{ backgroundColor: "var(--color-background-tertiary)", padding: "10px 14px", borderRadius: "0 12px 12px 12px", flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--color-text-default)" }}>{c.autorNome}</span>
                    <span style={{ fontSize: "11px", color: "var(--color-text-subtle)" }}>
                      {c.createdAt?.toDate ? c.createdAt.toDate().toLocaleDateString("pt-BR", {day: "2-digit", month: "short"}) : ""}
                    </span>
                  </div>
                  <p style={{ margin: "4px 0 0 0", fontSize: "14px", color: "var(--color-text-default)", lineHeight: 1.4 }}>
                    {c.conteudo}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
