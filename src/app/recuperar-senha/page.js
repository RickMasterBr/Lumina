"use client";

import { useState } from "react";
import Link from "next/link";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function RecuperarSenhaPage() {
  const [email, setEmail] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const handleRecuperar = async (e) => {
    e.preventDefault();
    setErro("");
    setMensagem("");
    setCarregando(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setMensagem("Email de recuperação enviado! Verifique sua caixa de entrada.");
    } catch {
      setErro("Não foi possível enviar o email. Verifique o endereço informado.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center",
      justifyContent: "center",
      backgroundColor: "var(--color-background-primary)", padding: "24px",
    }}>
      <div style={{
        backgroundColor: "var(--color-background-secondary)",
        border: "1px solid var(--color-border-default)",
        borderRadius: "var(--border-radius-large)",
        padding: "40px", width: "100%", maxWidth: "400px",
      }}>
        <h2 style={{ color: "var(--color-interactive-accent)", fontSize: "28px", fontWeight: 700, marginBottom: "8px", textAlign: "center" }}>
          Lúmina
        </h2>
        <h1 style={{ color: "var(--color-text-default)", fontSize: "22px", fontWeight: 700, marginBottom: "8px", textAlign: "center" }}>
          Recuperar senha
        </h1>
        <p style={{ color: "var(--color-text-subtle)", fontSize: "14px", textAlign: "center", marginBottom: "24px" }}>
          Informe seu email e enviaremos um link para redefinir sua senha.
        </p>

        {mensagem && (
          <div style={{ backgroundColor: "rgba(0,191,165,0.15)", border: "1px solid var(--color-feedback-success)", borderRadius: "var(--border-radius-medium)", padding: "12px", marginBottom: "16px", color: "var(--color-feedback-success)", fontSize: "14px" }}>
            {mensagem}
          </div>
        )}
        {erro && (
          <div style={{ backgroundColor: "rgba(244,67,54,0.15)", border: "1px solid var(--color-feedback-error)", borderRadius: "var(--border-radius-medium)", padding: "12px", marginBottom: "16px", color: "var(--color-feedback-error)", fontSize: "14px" }}>
            {erro}
          </div>
        )}

        <form onSubmit={handleRecuperar} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <label style={{ display: "block", color: "var(--color-text-subtle)", fontSize: "14px", marginBottom: "6px" }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Digite seu email..."
              required
              style={{
                width: "100%", padding: "10px 14px",
                backgroundColor: "var(--color-background-primary)",
                border: "1px solid var(--color-border-default)",
                borderRadius: "var(--border-radius-medium)",
                color: "var(--color-text-default)",
                fontSize: "15px", outline: "none", boxSizing: "border-box",
              }}
            />
          </div>
          <button
            type="submit"
            disabled={carregando}
            style={{
              width: "100%", padding: "12px",
              backgroundColor: "var(--color-interactive-accent)",
              color: "#fff", border: "none",
              borderRadius: "var(--border-radius-pill)",
              fontSize: "15px", fontWeight: 600,
              cursor: carregando ? "not-allowed" : "pointer",
              opacity: carregando ? 0.7 : 1,
            }}
          >
            {carregando ? "Enviando..." : "Enviar link de recuperação"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "20px" }}>
          <Link href="/login" style={{ color: "var(--color-interactive-accent)", fontSize: "14px", textDecoration: "none" }}>
            ← Voltar para o login
          </Link>
        </div>
      </div>
    </div>
  );
}
