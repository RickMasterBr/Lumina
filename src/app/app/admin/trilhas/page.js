"use client";

import { useEffect, useState } from "react";
import { collection, query, getDocs, addDoc, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function AdminTrilhasPage() {
  const [trilhas, setTrilhas] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [editando, setEditando] = useState(null);

  // Form state
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [cursosSelecionados, setCursosSelecionados] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        const [snapTrilhas, snapCursos] = await Promise.all([
          getDocs(query(collection(db, "trilhas"))),
          getDocs(query(collection(db, "cursos")))
        ]);
        
        setTrilhas(snapTrilhas.docs.map(d => ({ id: d.id, ...d.data() })));
        setCursos(snapCursos.docs.map(d => ({ id: d.id, titulo: d.data().titulo })));
      } catch (err) {
        console.error(err);
      } finally {
        setCarregando(false);
      }
    }
    load();
  }, []);

  const handleSalvar = async (e) => {
    e.preventDefault();
    try {
      const payload = { titulo, descricao, cursos: cursosSelecionados };
      if (editando) {
        await updateDoc(doc(db, "trilhas", editando), payload);
        setTrilhas(prev => prev.map(t => t.id === editando ? { id: editando, ...payload } : t));
      } else {
        const d = await addDoc(collection(db, "trilhas"), payload);
        setTrilhas(prev => [...prev, { id: d.id, ...payload }]);
      }
      resetForm();
    } catch (err) {
      console.error(err);
    }
  };

  const handleExcluir = async (id) => {
    if (!confirm("Excluir esta trilha?")) return;
    try {
      await deleteDoc(doc(db, "trilhas", id));
      setTrilhas(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setEditando(null);
    setTitulo("");
    setDescricao("");
    setCursosSelecionados([]);
  };

  const loadForm = (t) => {
    setEditando(t.id);
    setTitulo(t.titulo);
    setDescricao(t.descricao || "");
    setCursosSelecionados(t.cursos || []);
  };

  if (carregando) return <div className="spinner" style={{ margin: "40px auto" }} />;

  return (
    <div style={{ maxWidth: "1000px" }}>
      <div style={{ marginBottom: "32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-family-heading)", fontSize: "28px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "8px" }}>Trilhas de Aprendizado</h1>
          <p style={{ color: "var(--color-text-subtle)", fontSize: "14px" }}>Crie e gerencie agrupamentos de cursos.</p>
        </div>
        {editando && <button onClick={resetForm} style={{ padding: "8px 16px", background: "var(--color-background-tertiary)", border: "1px solid var(--color-border-default)", color: "var(--color-text-default)", borderRadius: "6px", cursor: "pointer" }}>Cancelar Edição</button>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "32px" }}>
        {/* Formulario */}
        <div style={{ backgroundColor: "var(--color-background-secondary)", padding: "24px", borderRadius: "8px", border: "1px solid var(--color-border-default)" }}>
          <h3 style={{ marginTop: 0, marginBottom: "20px", color: "var(--color-text-default)" }}>{editando ? "Editar Trilha" : "Nova Trilha"}</h3>
          <form onSubmit={handleSalvar} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <label style={{ display: "flex", flexDirection: "column", gap: "8px", color: "var(--color-text-default)", fontSize: "14px", fontWeight: 500 }}>
              Título
              <input type="text" required value={titulo} onChange={e => setTitulo(e.target.value)} style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--color-border-default)", backgroundColor: "var(--color-background-tertiary)", color: "#fff" }} />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: "8px", color: "var(--color-text-default)", fontSize: "14px", fontWeight: 500 }}>
              Descrição
              <textarea value={descricao} onChange={e => setDescricao(e.target.value)} style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--color-border-default)", backgroundColor: "var(--color-background-tertiary)", color: "#fff", resize: "vertical" }} />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: "8px", color: "var(--color-text-default)", fontSize: "14px", fontWeight: 500 }}>
              Cursos da Trilha
              <select multiple value={cursosSelecionados} onChange={e => setCursosSelecionados(Array.from(e.target.selectedOptions, o => o.value))} style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--color-border-default)", backgroundColor: "var(--color-background-tertiary)", color: "#fff", height: "150px" }}>
                {cursos.map(c => <option key={c.id} value={c.id}>{c.titulo}</option>)}
              </select>
              <span style={{ fontSize: "11px", color: "var(--color-text-subtle)" }}>Segure Ctrl/Cmd para selecionar vários</span>
            </label>
            
            <button type="submit" style={{ padding: "12px", backgroundColor: "var(--color-interactive-accent)", color: "#fff", border: "none", borderRadius: "6px", fontWeight: 600, cursor: "pointer", marginTop: "8px" }}>
              {editando ? "Atualizar Trilha" : "Criar Trilha"}
            </button>
          </form>
        </div>

        {/* Lista */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {trilhas.map(t => (
            <div key={t.id} style={{ backgroundColor: "var(--color-background-secondary)", padding: "16px", borderRadius: "8px", border: "1px solid var(--color-border-default)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h4 style={{ margin: "0 0 4px 0", color: "var(--color-text-default)" }}>{t.titulo}</h4>
                <p style={{ margin: 0, fontSize: "13px", color: "var(--color-text-subtle)" }}>{t.cursos?.length || 0} cursos inclusos</p>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={() => loadForm(t)} style={{ background: "none", border: "none", color: "var(--color-interactive-accent)", cursor: "pointer", padding: "4px" }}><span className="material-symbols-outlined">edit</span></button>
                <button onClick={() => handleExcluir(t.id)} style={{ background: "none", border: "none", color: "#EF4444", cursor: "pointer", padding: "4px" }}><span className="material-symbols-outlined">delete</span></button>
              </div>
            </div>
          ))}
          {trilhas.length === 0 && <p style={{ color: "var(--color-text-subtle)", textAlign: "center", marginTop: "40px" }}>Nenhuma trilha cadastrada.</p>}
        </div>
      </div>
    </div>
  );
}
