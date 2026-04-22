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
        {opcoes.map((o) => (
          <option key={typeof o === "string" ? o : o.value} value={typeof o === "string" ? o : o.value}>
            {typeof o === "string" ? o : o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function FormProjeto({ projetoInicial = null }) {
  const router = useRouter();
  const editando = !!projetoInicial;

  const [titulo, setTitulo] = useState(projetoInicial?.titulo || "");
  const [descricao, setDescricao] = useState(projetoInicial?.descricao || "");
  const [cliente, setCliente] = useState(projetoInicial?.cliente || "");
  const [categoria, setCategoria] = useState(projetoInicial?.categoria || "Design");
  const [status, setStatus] = useState(projetoInicial?.status || "aberto");
  const [vagas, setVagas] = useState(String(projetoInicial?.vagas ?? "1"));
  const [thumbnail, setThumbnail] = useState(projetoInicial?.thumbnail || "");
  const [tags, setTags] = useState(projetoInicial?.tags || []);
  const [tagInput, setTagInput] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const adicionarTag = () => {
    const val = tagInput.trim();
    if (val && !tags.includes(val)) setTags((prev) => [...prev, val]);
    setTagInput("");
  };

  const handleTagKeyDown = (e) => {
    if (e.key === "Enter") { e.preventDefault(); adicionarTag(); }
  };

  const removerTag = (tag) => setTags((prev) => prev.filter((t) => t !== tag));

  const salvar = async (publicado) => {
    setErro("");
    if (!titulo || !cliente) { setErro("Título e cliente são obrigatórios."); return; }
    setSalvando(publicado ? "publicar" : "rascunho");
    try {
      const dados = {
        titulo, descricao, cliente, categoria, status,
        vagas: parseInt(vagas, 10) || 1,
        thumbnail, tags, publicado,
      };
      if (editando) {
        await updateDoc(doc(db, "projetos", projetoInicial.id), dados);
      } else {
        await addDoc(collection(db, "projetos"), { ...dados, criadoEm: serverTimestamp() });
      }
      router.push("/app/admin/projetos");
    } catch {
      setErro("Erro ao salvar projeto. Tente novamente.");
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
          {editando ? "Editar Projeto" : "Novo Projeto"}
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
          <h3 style={{ color: "var(--color-text-default)", fontSize: "16px", fontWeight: 600, marginBottom: "4px" }}>Informações do Projeto</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <CampoTexto label="Título *" value={titulo} onChange={setTitulo} placeholder="Ex: Redesign de App Mobile" required />
            <CampoTexto label="Cliente *" value={cliente} onChange={setCliente} placeholder="Nome do cliente ou empresa" required />
          </div>
          <div>
            <label style={labelStyle}>Descrição</label>
            <textarea
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Descreva o projeto, objetivos e requisitos..."
              rows={4}
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
            <CampoSelect
              label="Categoria"
              value={categoria}
              onChange={setCategoria}
              opcoes={["Design", "Desenvolvimento", "Marketing", "Conteúdo", "Gestão", "Outros"]}
            />
            <CampoSelect
              label="Status"
              value={status}
              onChange={setStatus}
              opcoes={[
                { value: "aberto", label: "Aberto" },
                { value: "em_andamento", label: "Em andamento" },
                { value: "concluido", label: "Concluído" },
              ]}
            />
            <CampoTexto label="Nº de Vagas" value={vagas} onChange={setVagas} type="number" placeholder="1" />
          </div>
          <CampoTexto label="URL da Thumbnail" value={thumbnail} onChange={setThumbnail} placeholder="https://exemplo.com/imagem.jpg" />
        </div>
      )}

      {card(
        <div>
          <h3 style={{ color: "var(--color-text-default)", fontSize: "16px", fontWeight: 600, marginBottom: "16px" }}>Tags</h3>

          {/* Chips de tags existentes */}
          {tags.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
              {tags.map((tag) => (
                <span key={tag} style={{
                  display: "inline-flex", alignItems: "center", gap: "6px",
                  padding: "4px 10px",
                  backgroundColor: "var(--color-interactive-accent-subtle)",
                  border: "1px solid var(--color-interactive-accent)",
                  borderRadius: "var(--border-radius-pill)",
                  color: "var(--color-interactive-accent)",
                  fontSize: "13px", fontWeight: 500,
                }}>
                  {tag}
                  <button
                    type="button"
                    onClick={() => removerTag(tag)}
                    style={{
                      background: "none", border: "none", padding: 0, cursor: "pointer",
                      color: "var(--color-interactive-accent)", lineHeight: 1,
                      fontSize: "14px", display: "flex", alignItems: "center",
                    }}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Input de nova tag */}
          <div style={{ display: "flex", gap: "8px" }}>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder="Digite uma tag e pressione Enter..."
              style={{ ...inputStyle, flex: 1 }}
            />
            <button
              type="button"
              onClick={adicionarTag}
              style={{
                padding: "10px 16px",
                backgroundColor: "rgba(111,66,193,0.2)",
                border: "1px solid var(--color-interactive-accent)",
                borderRadius: "var(--border-radius-medium)",
                color: "var(--color-interactive-accent)",
                cursor: "pointer", fontSize: "14px", fontWeight: 600, whiteSpace: "nowrap",
              }}
            >
              + Adicionar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
