"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { collection, addDoc, updateDoc, doc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

const inputStyle = {
  width: "100%", padding: "10px 14px",
  backgroundColor: "var(--color-background-primary)",
  border: "1px solid var(--color-border-default)",
  borderRadius: "var(--border-radius-medium)",
  color: "var(--color-text-default)",
  fontSize: "14px", outline: "none", boxSizing: "border-box",
};

const labelStyle = {
  display: "block", color: "var(--color-text-subtle)",
  fontSize: "13px", fontWeight: 600, marginBottom: "6px",
  textTransform: "uppercase", letterSpacing: "0.03em",
};

function CampoTexto({ label, value, onChange, type = "text", placeholder, required }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        style={inputStyle}
      />
    </div>
  );
}

export default function FormMentor({ mentorInicial = null }) {
  const router = useRouter();
  const editando = !!mentorInicial;

  const [nome, setNome] = useState(mentorInicial?.nome || "");
  const [bio, setBio] = useState(mentorInicial?.bio || "");
  const [especialidade, setEspecialidade] = useState(mentorInicial?.especialidade || "");
  const [fotoUrl, setFotoUrl] = useState(mentorInicial?.fotoUrl || "");
  const [agendaUrl, setAgendaUrl] = useState(mentorInicial?.agendaUrl || "");
  const [disponivel, setDisponivel] = useState(mentorInicial?.disponivel ?? true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const salvar = async () => {
    setErro("");
    if (!nome || !especialidade) { setErro("Nome e especialidade são obrigatórios."); return; }
    setSalvando(true);
    try {
      const dados = { nome, bio, especialidade, fotoUrl, agendaUrl, disponivel };
      if (editando) {
        await updateDoc(doc(db, "mentores", mentorInicial.id), dados);
      } else {
        await addDoc(collection(db, "mentores"), { ...dados, criadoEm: serverTimestamp() });
      }
      router.push("/app/admin/mentoria");
    } catch {
      setErro("Erro ao salvar mentor. Tente novamente.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
        <h1 className="heading-2" style={{ color: "var(--color-text-default)" }}>
          {editando ? "Editar Mentor" : "Novo Mentor"}
        </h1>
        <div style={{ display: "flex", gap: "12px" }}>
          <button
            type="button"
            onClick={() => router.back()}
            style={{
              padding: "10px 20px", backgroundColor: "transparent",
              border: "1px solid var(--color-border-default)",
              borderRadius: "var(--border-radius-pill)",
              color: "var(--color-text-default)", cursor: "pointer", fontSize: "14px",
            }}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={salvar}
            disabled={salvando}
            style={{
              padding: "10px 24px",
              backgroundColor: "var(--color-interactive-accent)",
              border: "none", borderRadius: "var(--border-radius-pill)",
              color: "#fff", cursor: salvando ? "not-allowed" : "pointer",
              fontSize: "14px", fontWeight: 600, opacity: salvando ? 0.7 : 1,
            }}
          >
            {salvando ? "Salvando..." : editando ? "Salvar Alterações" : "Criar Mentor"}
          </button>
        </div>
      </div>

      {erro && (
        <div style={{ backgroundColor: "rgba(244,67,54,0.15)", border: "1px solid var(--color-feedback-error)", borderRadius: "var(--border-radius-medium)", padding: "12px", marginBottom: "20px", color: "var(--color-feedback-error)", fontSize: "14px" }}>
          {erro}
        </div>
      )}

      <div style={{
        backgroundColor: "var(--color-background-secondary)",
        border: "1px solid var(--color-border-default)",
        borderRadius: "var(--border-radius-large)",
        padding: "24px",
      }}>
        <div style={{ display: "grid", gap: "16px" }}>
          <h3 style={{ color: "var(--color-text-default)", fontSize: "16px", fontWeight: 600, marginBottom: "4px" }}>Informações do Mentor</h3>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <CampoTexto label="Nome *" value={nome} onChange={setNome} placeholder="Nome completo do mentor" required />
            <CampoTexto label="Especialidade *" value={especialidade} onChange={setEspecialidade} placeholder="Ex: Marketing Digital, SEO, Design" required />
          </div>

          <div>
            <label style={labelStyle}>Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Apresentação profissional do mentor..."
              rows={4}
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <CampoTexto label="URL da Foto" value={fotoUrl} onChange={setFotoUrl} placeholder="https://exemplo.com/foto.jpg" />
            <CampoTexto label="URL da Agenda (Calendly etc.)" value={agendaUrl} onChange={setAgendaUrl} placeholder="https://calendly.com/..." />
          </div>

          <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={disponivel}
              onChange={(e) => setDisponivel(e.target.checked)}
              style={{ accentColor: "var(--color-interactive-accent)", width: "16px", height: "16px" }}
            />
            <span style={{ color: "var(--color-text-default)", fontSize: "14px" }}>Disponível para mentorias</span>
          </label>
        </div>
      </div>
    </div>
  );
}
