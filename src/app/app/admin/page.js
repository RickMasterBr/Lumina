"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

function Widget({ titulo, valor, alerta = false }) {
  return (
    <div style={{
      backgroundColor: "var(--color-background-secondary)",
      border: `1px solid ${alerta ? "var(--color-feedback-error)" : "var(--color-border-default)"}`,
      borderRadius: "var(--border-radius-large)",
      padding: "24px",
    }}>
      <span style={{ color: "var(--color-text-subtle)", fontSize: "13px", display: "block", marginBottom: "8px" }}>
        {titulo}
      </span>
      <strong style={{
        fontSize: "32px", fontWeight: 700,
        color: alerta ? "var(--color-feedback-error)" : "var(--color-interactive-accent)",
      }}>
        {valor}
      </strong>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({ usuarios: 0, cursos: 0, publicados: 0 });

  useEffect(() => {
    async function carregar() {
      try {
        const [usersSnap, cursosSnap, pubSnap] = await Promise.all([
          getDocs(collection(db, "usuarios")),
          getDocs(collection(db, "cursos")),
          getDocs(query(collection(db, "cursos"), where("publicado", "==", true))),
        ]);
        setStats({
          usuarios: usersSnap.size,
          cursos: cursosSnap.size,
          publicados: pubSnap.size,
        });
      } catch {
        // silencioso
      }
    }
    carregar();
  }, []);

  return (
    <div>
      <header style={{ marginBottom: "32px" }}>
        <h1 className="heading-2" style={{ color: "var(--color-text-default)" }}>Dashboard</h1>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "20px" }}>
        <Widget titulo="Total de Usuários" valor={stats.usuarios} />
        <Widget titulo="Total de Cursos" valor={stats.cursos} />
        <Widget titulo="Cursos Publicados" valor={stats.publicados} />
        <Widget titulo="Rascunhos" valor={stats.cursos - stats.publicados} alerta={stats.cursos - stats.publicados > 0} />
      </div>
    </div>
  );
}
