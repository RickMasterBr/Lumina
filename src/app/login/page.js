"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    try {
      await signInWithEmailAndPassword(auth, email, senha);
      router.push("/app/dashboard");
    } catch (err) {
      setErro("Email ou senha inválidos.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "var(--color-background-primary)",
      padding: "24px",
    }}>
      <div style={{
        backgroundColor: "var(--color-background-secondary)",
        border: "1px solid var(--color-border-default)",
        borderRadius: "var(--border-radius-large)",
        padding: "40px",
        width: "100%",
        maxWidth: "400px",
      }}>
        <h2 style={{ color: "var(--color-interactive-accent)", fontSize: "28px", fontWeight: 700, marginBottom: "8px", textAlign: "center" }}>
          Lúmina
        </h2>
        <h1 style={{ color: "var(--color-text-default)", fontSize: "22px", fontWeight: 700, marginBottom: "24px", textAlign: "center" }}>
          Acesse sua conta
        </h1>

        {erro && (
          <div style={{ backgroundColor: "rgba(244,67,54,0.15)", border: "1px solid var(--color-feedback-error)", borderRadius: "var(--border-radius-medium)", padding: "12px", marginBottom: "16px", color: "var(--color-feedback-error)", fontSize: "14px" }}>
            {erro}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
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
                fontSize: "15px",
                outline: "none",
                boxSizing: "border-box",
              }}
            />
          </div>
          <div>
            <label style={{ display: "block", color: "var(--color-text-subtle)", fontSize: "14px", marginBottom: "6px" }}>Senha</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Digite sua senha..."
              required
              style={{
                width: "100%", padding: "10px 14px",
                backgroundColor: "var(--color-background-primary)",
                border: "1px solid var(--color-border-default)",
                borderRadius: "var(--border-radius-medium)",
                color: "var(--color-text-default)",
                fontSize: "15px",
                outline: "none",
                boxSizing: "border-box",
              }}
            />
          </div>

          <div style={{ textAlign: "right" }}>
            <Link href="/recuperar-senha" style={{ color: "var(--color-interactive-accent)", fontSize: "13px", textDecoration: "none" }}>
              Esqueci a senha
            </Link>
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
              transition: "background-color 0.2s",
            }}
          >
            {carregando ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "20px", color: "var(--color-text-subtle)", fontSize: "14px" }}>
          Não tem uma conta?{" "}
          <Link href="/cadastro" style={{ color: "var(--color-interactive-accent)", textDecoration: "none", fontWeight: 600 }}>
            Cadastre-se
          </Link>
        </div>

        <div style={{ textAlign: "center", marginTop: "20px" }}>
          <Link href="/app/admin" style={{ fontSize: "12px", color: "#555", textDecoration: "none" }}>
            Acesso Admin
          </Link>
        </div>
      </div>
    </div>
  );
}
