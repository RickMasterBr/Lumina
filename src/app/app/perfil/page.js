"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { db, auth } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";

export default function PerfilPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [perfil, setPerfil] = useState(null);
  const [editando, setEditando] = useState(false);
  const [nome, setNome] = useState("");
  const [bio, setBio] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!user) return;
    getDoc(doc(db, "usuarios", user.uid)).then((snap) => {
      if (snap.exists()) {
        const d = snap.data();
        setPerfil(d);
        setNome(d.nome || "");
        setBio(d.bio || "");
      }
    });
  }, [user]);

  const handleSalvar = async () => {
    if (!user) return;
    setSalvando(true);
    await updateDoc(doc(db, "usuarios", user.uid), { nome, bio });
    setPerfil((p) => ({ ...p, nome, bio }));
    setEditando(false);
    setSalvando(false);
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const initial = perfil?.nome?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "U";

  return (
    <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: "32px" }}>
      {/* Coluna identidade */}
      <aside>
        <div style={{
          backgroundColor: "var(--color-background-secondary)",
          border: "1px solid var(--color-border-default)",
          borderRadius: "var(--border-radius-large)",
          padding: "28px", textAlign: "center",
        }}>
          <div style={{
            width: "80px", height: "80px", borderRadius: "50%",
            backgroundColor: "var(--color-interactive-accent)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "32px", fontWeight: 700, color: "#fff",
            margin: "0 auto 16px",
          }}>
            {initial}
          </div>

          {editando ? (
            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              style={{
                width: "100%", padding: "8px 12px", marginBottom: "12px",
                backgroundColor: "var(--color-background-primary)",
                border: "1px solid var(--color-border-default)",
                borderRadius: "var(--border-radius-medium)",
                color: "var(--color-text-default)", fontSize: "15px",
                textAlign: "center", outline: "none", boxSizing: "border-box",
              }}
            />
          ) : (
            <h2 className="heading-2" style={{ color: "var(--color-text-default)", marginBottom: "4px", fontSize: "20px" }}>
              {perfil?.nome || "Usuário"}
            </h2>
          )}

          <p className="body-small" style={{ color: "var(--color-text-subtle)", marginBottom: "16px" }}>
            {user?.email}
          </p>

          {editando ? (
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={handleSalvar}
                disabled={salvando}
                style={{
                  flex: 1, padding: "8px",
                  backgroundColor: "var(--color-interactive-accent)",
                  color: "#fff", border: "none",
                  borderRadius: "var(--border-radius-medium)",
                  cursor: "pointer", fontSize: "13px", fontWeight: 600,
                }}
              >
                {salvando ? "Salvando..." : "Salvar"}
              </button>
              <button
                onClick={() => setEditando(false)}
                style={{
                  flex: 1, padding: "8px",
                  backgroundColor: "transparent",
                  color: "var(--color-text-subtle)",
                  border: "1px solid var(--color-border-default)",
                  borderRadius: "var(--border-radius-medium)",
                  cursor: "pointer", fontSize: "13px",
                }}
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              onClick={() => setEditando(true)}
              style={{
                width: "100%", padding: "8px",
                backgroundColor: "transparent",
                color: "var(--color-text-default)",
                border: "1px solid var(--color-border-default)",
                borderRadius: "var(--border-radius-medium)",
                cursor: "pointer", fontSize: "13px",
              }}
            >
              Editar Perfil
            </button>
          )}

          <div style={{ marginTop: "20px", paddingTop: "20px", borderTop: "1px solid var(--color-border-default)", textAlign: "center" }}>
            <strong style={{ color: "var(--color-text-default)", fontSize: "18px", display: "block" }}>
              {perfil?.cursosMatriculados?.length || 0}
            </strong>
            <span className="body-small" style={{ color: "var(--color-text-subtle)" }}>Cursos</span>
          </div>

          <div style={{ marginTop: "20px", textAlign: "left" }}>
            <h4 style={{ color: "var(--color-text-default)", fontSize: "15px", fontWeight: 600, marginBottom: "8px" }}>Sobre</h4>
            {editando ? (
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Fale sobre você..."
                rows={3}
                style={{
                  width: "100%", padding: "8px 12px",
                  backgroundColor: "var(--color-background-primary)",
                  border: "1px solid var(--color-border-default)",
                  borderRadius: "var(--border-radius-medium)",
                  color: "var(--color-text-default)", fontSize: "14px",
                  resize: "vertical", outline: "none", boxSizing: "border-box",
                }}
              />
            ) : (
              <p className="body-small" style={{ color: "var(--color-text-subtle)", lineHeight: 1.5 }}>
                {perfil?.bio || "Nenhuma biografia adicionada."}
              </p>
            )}
          </div>
        </div>

        {/* Botão de Sair Global */}
        <button
          onClick={handleLogout}
          style={{
            marginTop: "16px",
            width: "100%", padding: "12px",
            backgroundColor: "transparent",
            color: "var(--color-feedback-error)",
            border: "1px solid var(--color-feedback-error)",
            borderRadius: "var(--border-radius-large)",
            cursor: "pointer", fontSize: "14px", fontWeight: 600,
            transition: "all 0.2s"
          }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "rgba(239, 68, 68, 0.1)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
        >
          Sair da conta
        </button>
      </aside>

      {/* Conteúdo */}
      <main>
        <h2 className="heading-2" style={{ color: "var(--color-text-default)", marginBottom: "24px" }}>Meus Cursos</h2>

        {!perfil?.cursosMatriculados?.length ? (
          <div style={{
            textAlign: "center", padding: "60px",
            backgroundColor: "var(--color-background-secondary)",
            border: "1px solid var(--color-border-default)",
            borderRadius: "var(--border-radius-large)",
          }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-subtle)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: "16px" }}>
              <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
            </svg>
            <p className="body-default" style={{ color: "var(--color-text-subtle)", marginBottom: "16px" }}>
              Você ainda não está matriculado em nenhum curso.
            </p>
            <button
              onClick={() => router.push("/app/cursos")}
              style={{
                padding: "10px 24px",
                backgroundColor: "var(--color-interactive-accent)",
                color: "#fff", border: "none",
                borderRadius: "var(--border-radius-pill)",
                cursor: "pointer", fontSize: "14px", fontWeight: 600,
              }}
            >
              Explorar Cursos
            </button>
          </div>
        ) : (
          <p className="body-default" style={{ color: "var(--color-text-subtle)" }}>
            {perfil.cursosMatriculados.length} curso{perfil.cursosMatriculados.length !== 1 ? "s" : ""} matriculado{perfil.cursosMatriculados.length !== 1 ? "s" : ""}.
          </p>
        )}
      </main>
    </div>
  );
}
