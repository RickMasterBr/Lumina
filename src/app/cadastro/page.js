"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export default function CadastroPage() {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const handleCadastro = async (e) => {
    e.preventDefault();
    setErro("");
    if (senha !== confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }
    if (senha.length < 6) {
      setErro("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    setCarregando(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, senha);
      await setDoc(doc(db, "usuarios", user.uid), {
        uid: user.uid,
        nome,
        email,
        role: "aluno",
        criadoEm: serverTimestamp(),
        cursosMatriculados: [],
      });
      router.push("/onboarding");
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        setErro("Este email já está cadastrado.");
      } else {
        setErro("Erro ao criar conta. Tente novamente.");
      }
    } finally {
      setCarregando(false);
    }
  };

  const inputStyle = {
    width: "100%", padding: "10px 14px",
    backgroundColor: "var(--color-background-primary)",
    border: "1px solid var(--color-border-default)",
    borderRadius: "var(--border-radius-medium)",
    color: "var(--color-text-default)",
    fontSize: "15px", outline: "none",
    boxSizing: "border-box",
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
        padding: "40px", width: "100%", maxWidth: "420px",
      }}>
        <h2 style={{ color: "var(--color-interactive-accent)", fontSize: "28px", fontWeight: 700, marginBottom: "8px", textAlign: "center" }}>
          Lúmina
        </h2>
        <h1 style={{ color: "var(--color-text-default)", fontSize: "22px", fontWeight: 700, marginBottom: "24px", textAlign: "center" }}>
          Crie sua conta
        </h1>

        {erro && (
          <div style={{ backgroundColor: "rgba(244,67,54,0.15)", border: "1px solid var(--color-feedback-error)", borderRadius: "var(--border-radius-medium)", padding: "12px", marginBottom: "16px", color: "var(--color-feedback-error)", fontSize: "14px" }}>
            {erro}
          </div>
        )}

        <form onSubmit={handleCadastro} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {[
            { label: "Nome Completo", value: nome, onChange: setNome, type: "text", placeholder: "Digite seu nome..." },
            { label: "Email", value: email, onChange: setEmail, type: "email", placeholder: "Digite seu email..." },
            { label: "Senha", value: senha, onChange: setSenha, type: "password", placeholder: "Crie uma senha..." },
            { label: "Confirmar Senha", value: confirmarSenha, onChange: setConfirmarSenha, type: "password", placeholder: "Confirme sua senha..." },
          ].map(({ label, value, onChange, type, placeholder }) => (
            <div key={label}>
              <label style={{ display: "block", color: "var(--color-text-subtle)", fontSize: "14px", marginBottom: "6px" }}>{label}</label>
              <input
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                required
                style={inputStyle}
              />
            </div>
          ))}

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
            {carregando ? "Criando conta..." : "Criar conta"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "20px", color: "var(--color-text-subtle)", fontSize: "14px" }}>
          Já tem uma conta?{" "}
          <Link href="/login" style={{ color: "var(--color-interactive-accent)", textDecoration: "none", fontWeight: 600 }}>
            Acesse
          </Link>
        </div>

        <div style={{ textAlign: "center", marginTop: "16px", color: "var(--color-text-subtle)", fontSize: "12px", lineHeight: 1.5 }}>
          Ao criar uma conta, você concorda com nossos{" "}
          <Link href="/termos" style={{ color: "var(--color-text-default)", textDecoration: "underline" }}>Termos de Uso</Link>
          {" "}e{" "}
          <Link href="/privacidade" style={{ color: "var(--color-text-default)", textDecoration: "underline" }}>Política de Privacidade</Link>.
        </div>
      </div>
    </div>
  );
}
