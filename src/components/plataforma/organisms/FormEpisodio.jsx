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

function CampoSelect({ label, value, onChange, opcoes }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ ...inputStyle, cursor: "pointer" }}
      >
        {opcoes.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

export default function FormEpisodio({ episodioInicial = null }) {
  const router = useRouter();
  const editando = !!episodioInicial;

  const [titulo, setTitulo] = useState(episodioInicial?.titulo || "");
  const [descricao, setDescricao] = useState(episodioInicial?.descricao || "");
  const [embedUrl, setEmbedUrl] = useState(episodioInicial?.embedUrl || "");
  const [plataforma, setPlataforma] = useState(episodioInicial?.plataforma || "spotify");
  const [duracao, setDuracao] = useState(episodioInicial?.duracao || "");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const salvar = async (publicado) => {
    setErro("");
    if (!titulo || !embedUrl) { setErro("Título e URL do embed são obrigatórios."); return; }
    setSalvando(publicado ? "publicar" : "rascunho");
    try {
      const dados = { titulo, descricao, embedUrl, plataforma, duracao, publicado };
      if (editando) {
        await updateDoc(doc(db, "episodios", episodioInicial.id), dados);
      } else {
        await addDoc(collection(db, "episodios"), { ...dados, publicadoEm: serverTimestamp() });
      }
      router.push("/app/admin/podcast");
    } catch {
      setErro("Erro ao salvar episódio. Tente novamente.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
        <h1 className="heading-2" style={{ color: "var(--color-text-default)" }}>
          {editando ? "Editar Episódio" : "Novo Episódio"}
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
            onClick={() => salvar(false)}
            disabled={!!salvando}
            style={{
              padding: "10px 20px", backgroundColor: "transparent",
              border: "1px solid var(--color-border-default)",
              borderRadius: "var(--border-radius-pill)",
              color: "var(--color-text-default)", cursor: salvando ? "not-allowed" : "pointer",
              fontSize: "14px", opacity: salvando ? 0.7 : 1,
            }}
          >
            {salvando === "rascunho" ? "Salvando..." : "Salvar Rascunho"}
          </button>
          <button
            type="button"
            onClick={() => salvar(true)}
            disabled={!!salvando}
            style={{
              padding: "10px 24px",
              backgroundColor: "var(--color-interactive-accent)",
              border: "none", borderRadius: "var(--border-radius-pill)",
              color: "#fff", cursor: salvando ? "not-allowed" : "pointer",
              fontSize: "14px", fontWeight: 600, opacity: salvando ? 0.7 : 1,
            }}
          >
            {salvando === "publicar" ? "Publicando..." : editando ? "Salvar e Publicar" : "Publicar"}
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
        padding: "24px", marginBottom: "24px",
      }}>
        <div style={{ display: "grid", gap: "16px" }}>
          <h3 style={{ color: "var(--color-text-default)", fontSize: "16px", fontWeight: 600, marginBottom: "4px" }}>Informações do Episódio</h3>
          <CampoTexto label="Título *" value={titulo} onChange={setTitulo} placeholder="Ex: Como crescer nas redes sociais" required />
          <div>
            <label style={labelStyle}>Descrição</label>
            <textarea
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Descreva o conteúdo do episódio..."
              rows={4}
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <CampoSelect label="Plataforma" value={plataforma} onChange={setPlataforma} opcoes={["spotify", "youtube"]} />
            <CampoTexto label="Duração" value={duracao} onChange={setDuracao} placeholder="Ex: 42min" />
          </div>
          <CampoTexto label="URL do Embed *" value={embedUrl} onChange={setEmbedUrl} placeholder="https://open.spotify.com/embed/episode/... ou https://www.youtube.com/embed/..." required />
        </div>
      </div>
    </div>
  );
}
