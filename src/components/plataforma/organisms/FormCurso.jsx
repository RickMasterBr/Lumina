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

export default function FormCurso({ cursoInicial = null }) {
  const router = useRouter();
  const editando = !!cursoInicial;

  const [titulo, setTitulo] = useState(cursoInicial?.titulo || "");
  const [instrutor, setInstrutor] = useState(cursoInicial?.instrutor || "");
  const [descricao, setDescricao] = useState(cursoInicial?.descricao || "");
  const [categoria, setCategoria] = useState(cursoInicial?.categoria || "Marketing");
  const [nivel, setNivel] = useState(cursoInicial?.nivel || "Iniciante");
  const [thumbnail, setThumbnail] = useState(cursoInicial?.thumbnail || "");
  const [playlistId, setPlaylistId] = useState(cursoInicial?.youtubePlaylistId || "");
  const [aulas, setAulas] = useState(cursoInicial?.aulas || []);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  // Aula temporária
  const [novaAula, setNovaAula] = useState({ titulo: "", youtubeVideoId: "", duracao: "" });

  const adicionarAula = () => {
    if (!novaAula.titulo || !novaAula.youtubeVideoId) return;
    const id = `aula_${Date.now()}`;
    setAulas((prev) => [...prev, { ...novaAula, id, ordem: prev.length + 1 }]);
    setNovaAula({ titulo: "", youtubeVideoId: "", duracao: "" });
  };

  const removerAula = (id) => setAulas((prev) => prev.filter((a) => a.id !== id));

  const salvar = async (publicado) => {
    setErro("");
    if (!titulo || !instrutor) { setErro("Título e instrutor são obrigatórios."); return; }
    setSalvando(publicado ? "publicar" : "rascunho");
    try {
      const dados = { titulo, instrutor, descricao, categoria, nivel, thumbnail, youtubePlaylistId: playlistId, publicado, aulas };
      if (editando) {
        await updateDoc(doc(db, "cursos", cursoInicial.id), dados);
      } else {
        await addDoc(collection(db, "cursos"), { ...dados, criadoEm: serverTimestamp() });
      }
      router.push("/app/admin/cursos");
    } catch {
      setErro("Erro ao salvar curso. Tente novamente.");
    } finally {
      setSalvando(false);
    }
  };

  const card = (children) => (
    <div style={{
      backgroundColor: "var(--color-background-secondary)",
      border: "1px solid var(--color-border-default)",
      borderRadius: "var(--border-radius-large)",
      padding: "24px", marginBottom: "24px",
    }}>
      {children}
    </div>
  );

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
        <h1 className="heading-2" style={{ color: "var(--color-text-default)" }}>
          {editando ? "Editar Curso" : "Novo Curso"}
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

      {card(
        <div style={{ display: "grid", gap: "16px" }}>
          <h3 style={{ color: "var(--color-text-default)", fontSize: "16px", fontWeight: 600, marginBottom: "4px" }}>Informações Básicas</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <CampoTexto label="Título *" value={titulo} onChange={setTitulo} placeholder="Ex: Marketing Digital para Iniciantes" required />
            <CampoTexto label="Instrutor *" value={instrutor} onChange={setInstrutor} placeholder="Nome do instrutor" required />
          </div>
          <div>
            <label style={labelStyle}>Descrição</label>
            <textarea
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Descreva o conteúdo do curso..."
              rows={4}
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <CampoSelect label="Nível" value={nivel} onChange={setNivel} opcoes={["Iniciante", "Intermediário", "Avançado"]} />
            <CampoSelect label="Categoria" value={categoria} onChange={setCategoria} opcoes={["Marketing", "Design", "Programação", "Gestão", "Negócios", "Outros"]} />
          </div>
          <CampoTexto label="URL da Thumbnail" value={thumbnail} onChange={setThumbnail} placeholder="https://exemplo.com/imagem.jpg" />
          <CampoTexto label="YouTube Playlist ID (opcional)" value={playlistId} onChange={setPlaylistId} placeholder="Ex: PLxxxxxxxxxx" />
        </div>
      )}

      {card(
        <div>
          <h3 style={{ color: "var(--color-text-default)", fontSize: "16px", fontWeight: 600, marginBottom: "16px" }}>
            Aulas ({aulas.length})
          </h3>

          {/* Lista de aulas */}
          {aulas.length > 0 && (
            <div style={{ marginBottom: "20px", display: "flex", flexDirection: "column", gap: "8px" }}>
              {aulas.map((aula, i) => (
                <div key={aula.id} style={{
                  display: "flex", alignItems: "center", gap: "12px",
                  padding: "12px 16px",
                  backgroundColor: "var(--color-background-primary)",
                  border: "1px solid var(--color-border-default)",
                  borderRadius: "var(--border-radius-medium)",
                }}>
                  <span style={{ color: "var(--color-text-subtle)", fontSize: "13px", minWidth: "24px" }}>{i + 1}.</span>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: "var(--color-text-default)", fontSize: "14px", fontWeight: 500 }}>{aula.titulo}</p>
                    <p style={{ color: "var(--color-text-subtle)", fontSize: "12px" }}>ID: {aula.youtubeVideoId} · {aula.duracao || "Sem duração"}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removerAula(aula.id)}
                    style={{ padding: "4px 10px", backgroundColor: "transparent", border: "1px solid var(--color-feedback-error)", borderRadius: "var(--border-radius-medium)", color: "var(--color-feedback-error)", cursor: "pointer", fontSize: "12px" }}
                  >
                    Remover
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Adicionar nova aula */}
          <div style={{
            padding: "16px",
            backgroundColor: "var(--color-background-primary)",
            border: "1px dashed var(--color-border-default)",
            borderRadius: "var(--border-radius-medium)",
          }}>
            <p style={{ color: "var(--color-text-subtle)", fontSize: "13px", fontWeight: 600, marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.03em" }}>
              Adicionar Aula
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 120px", gap: "12px", marginBottom: "12px" }}>
              <CampoTexto label="Título da Aula" value={novaAula.titulo} onChange={(v) => setNovaAula((p) => ({ ...p, titulo: v }))} placeholder="Ex: Introdução ao Curso" />
              <CampoTexto label="YouTube Video ID" value={novaAula.youtubeVideoId} onChange={(v) => setNovaAula((p) => ({ ...p, youtubeVideoId: v }))} placeholder="Ex: dQw4w9WgXcQ" />
              <CampoTexto label="Duração" value={novaAula.duracao} onChange={(v) => setNovaAula((p) => ({ ...p, duracao: v }))} placeholder="Ex: 10m" />
            </div>
            <button
              type="button"
              onClick={adicionarAula}
              style={{
                padding: "8px 20px",
                backgroundColor: "rgba(111,66,193,0.2)",
                border: "1px solid var(--color-interactive-accent)",
                borderRadius: "var(--border-radius-medium)",
                color: "var(--color-interactive-accent)",
                cursor: "pointer", fontSize: "14px", fontWeight: 600,
              }}
            >
              + Adicionar Aula
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
