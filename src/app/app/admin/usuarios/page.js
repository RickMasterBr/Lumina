"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, doc, updateDoc, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function AdminUsuariosPage() {
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState("");
  const [filtroRole, setFiltroRole] = useState("Todos");

  const roles = ["Todos", "admin", "aluno"];

  useEffect(() => {
    async function load() {
      try {
        const q = query(collection(db, "usuarios"), orderBy("criadoEm", "desc"));
        const snap = await getDocs(q);
        setUsuarios(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error(err);
      } finally {
        setCarregando(false);
      }
    }
    load();
  }, []);

  const handleMudarRole = async (userId, novaRole) => {
    try {
      await updateDoc(doc(db, "usuarios", userId), { role: novaRole });
      setUsuarios(prev => prev.map(u => u.id === userId ? { ...u, role: novaRole } : u));
    } catch (err) { console.error("Erro ao atualizar role", err); }
  };

  const usuariosFiltrados = usuarios.filter((u) => {
    const matchBusca = u.email?.toLowerCase().includes(busca.toLowerCase()) || u.nome?.toLowerCase().includes(busca.toLowerCase());
    const matchRole = filtroRole === "Todos" || u.role === filtroRole;
    return matchBusca && matchRole;
  });

  return (
    <div style={{ maxWidth: "1200px" }}>
      <div style={{ marginBottom: "32px", display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-family-heading)", fontSize: "28px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "8px" }}>Gerenciamento de Usuários</h1>
          <p style={{ color: "var(--color-text-subtle)", fontSize: "14px" }}>Gerencie acessos e papéis dos membros da plataforma.</p>
        </div>
      </div>

      <div style={{ display: "flex", gap: "16px", marginBottom: "24px", flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Buscar por nome ou email..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          style={{
            flex: 1, minWidth: "250px", padding: "10px 14px", borderRadius: "6px",
            backgroundColor: "var(--color-background-primary)", border: "1px solid var(--color-border-default)",
            color: "var(--color-text-default)", fontSize: "14px", outline: "none",
          }}
          onFocus={(e) => e.currentTarget.style.borderColor = "var(--color-interactive-accent)"}
          onBlur={(e) => e.currentTarget.style.borderColor = "var(--color-border-default)"}
        />
        <select
          value={filtroRole}
          onChange={(e) => setFiltroRole(e.target.value)}
          style={{
            padding: "10px 14px", borderRadius: "6px",
            backgroundColor: "var(--color-background-primary)", border: "1px solid var(--color-border-default)",
            color: "var(--color-text-default)", fontSize: "14px", outline: "none", cursor: "pointer"
          }}
        >
          {roles.map(r => <option key={r} value={r}>Função: {r}</option>)}
        </select>
      </div>

      {carregando ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}><div className="spinner" /></div>
      ) : (
        <div style={{ backgroundColor: "var(--color-background-secondary)", border: "1px solid var(--color-border-default)", borderRadius: "8px", overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "700px" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--color-border-default)", backgroundColor: "var(--color-background-primary)" }}>
                <th style={{ padding: "16px 24px", textAlign: "left", fontSize: "12px", color: "var(--color-text-subtle)", textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.05em" }}>Nome</th>
                <th style={{ padding: "16px 24px", textAlign: "left", fontSize: "12px", color: "var(--color-text-subtle)", textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.05em" }}>Email</th>
                <th style={{ padding: "16px 24px", textAlign: "center", fontSize: "12px", color: "var(--color-text-subtle)", textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.05em" }}>Função</th>
                <th style={{ padding: "16px 24px", textAlign: "right", fontSize: "12px", color: "var(--color-text-subtle)", textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.05em" }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {usuariosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: "40px", textAlign: "center", color: "var(--color-text-subtle)" }}>Nenhum usuário encontrado.</td>
                </tr>
              ) : (
                usuariosFiltrados.map((u) => (
                  <tr key={u.id} style={{ borderBottom: "1px solid var(--color-border-default)" }}>
                    <td style={{ padding: "16px 24px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "36px", height: "36px", borderRadius: "50%", backgroundColor: "rgba(124,58,237,0.1)", color: "var(--color-interactive-accent)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "14px" }}>
                          {u.nome ? u.nome[0].toUpperCase() : u.email[0].toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 600, color: "var(--color-text-default)", fontSize: "14px" }}>{u.nome || "Não informado"}</span>
                      </div>
                    </td>
                    <td style={{ padding: "16px 24px", color: "var(--color-text-subtle)", fontSize: "14px" }}>{u.email}</td>
                    <td style={{ padding: "16px 24px", textAlign: "center" }}>
                      <span style={{
                        padding: "4px 10px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, textTransform: "uppercase",
                        backgroundColor: u.role === "admin" ? "rgba(124,58,237,0.15)" : "rgba(255,255,255,0.08)",
                        color: u.role === "admin" ? "var(--color-interactive-accent)" : "var(--color-text-subtle)"
                      }}>
                        {u.role || "aluno"}
                      </span>
                    </td>
                    <td style={{ padding: "16px 24px", textAlign: "right" }}>
                      <select
                        value={u.role || "aluno"}
                        onChange={(e) => handleMudarRole(u.id, e.target.value)}
                        style={{
                          padding: "6px 12px", borderRadius: "6px", backgroundColor: "transparent",
                          border: "1px solid var(--color-border-default)", color: "var(--color-text-default)",
                          fontSize: "13px", outline: "none", cursor: "pointer"
                        }}
                      >
                        <option value="aluno">Tornar Aluno</option>
                        <option value="admin">Tornar Admin</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
