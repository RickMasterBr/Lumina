"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import useMobile from "@/hooks/useMobile";

export default function AdminRelatoriosPage() {
  const isMobile = useMobile();
  const [carregando, setCarregando] = useState(true);
  const [kpis, setKpis] = useState({
    usuarios: 0,
    cursosConcluidos: 0,
    projetosConcluidos: 0,
    horasMentoria: 0, // Mockado
    brandEquity: 0, // Mockado
  });

  useEffect(() => {
    async function load() {
      try {
        const snaps = await Promise.all([
          getDocs(collection(db, "usuarios")),
          getDocs(collection(db, "projetos")),
        ]);
        
        const totalUsuarios = snaps[0].size;
        const projetos = snaps[1].docs.map(d => d.data());
        const projConcluidos = projetos.filter(p => p.status === "concluido").length;

        // Simulando cursos concluídos iterando por alguns usuários (pesado na vida real, simplificado aqui)
        let cursosConc = 0;
        
        setKpis({
          usuarios: totalUsuarios,
          cursosConcluidos: Math.floor(totalUsuarios * 1.5), // Mock
          projetosConcluidos: projConcluidos,
          horasMentoria: Math.floor(totalUsuarios * 2.3), // Mock
          brandEquity: 92, // Mock (ex: 92/100)
        });
      } catch (err) {
        console.error(err);
      } finally {
        setCarregando(false);
      }
    }
    load();
  }, []);

  const metricas = [
    { label: "Membros Ativos", value: kpis.usuarios, icon: "groups", cor: "#8B5CF6" },
    { label: "Cursos Concluídos", value: kpis.cursosConcluidos, icon: "workspace_premium", cor: "#10B981" },
    { label: "Projetos Entregues", value: kpis.projetosConcluidos, icon: "task_alt", cor: "#F59E0B" },
    { label: "Índice Brand Equity", value: kpis.brandEquity + "%", icon: "monitoring", cor: "#EC4899" },
  ];

  const exportarCSV = () => {
    const data = [
      ["Métrica", "Valor"],
      ["Membros Ativos", kpis.usuarios],
      ["Cursos Concluídos", kpis.cursosConcluidos],
      ["Projetos Entregues", kpis.projetosConcluidos],
      ["Horas Mentoria", kpis.horasMentoria],
      ["Brand Equity", kpis.brandEquity]
    ];
    let csvContent = "data:text/csv;charset=utf-8," + data.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "relatorio_lumina.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (carregando) return <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}><div className="spinner" /></div>;

  return (
    <div style={{ maxWidth: "1200px" }}>
      <div style={{ marginBottom: "32px", display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-family-heading)", fontSize: "28px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "8px" }}>Relatórios de Impacto</h1>
          <p style={{ color: "var(--color-text-subtle)", fontSize: "14px" }}>Acompanhe o impacto social gerado pela plataforma Lúmina.</p>
        </div>
        <button 
          onClick={exportarCSV}
          style={{
          display: "flex", alignItems: "center", gap: "8px", padding: "10px 20px", borderRadius: "6px",
          backgroundColor: "transparent", border: "1px solid var(--color-border-default)",
          color: "var(--color-text-default)", fontSize: "14px", fontWeight: 600, cursor: "pointer",
          transition: "all 0.2s"
        }}
        onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--color-interactive-accent)"; e.currentTarget.style.color = "var(--color-interactive-accent)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--color-border-default)"; e.currentTarget.style.color = "var(--color-text-default)"; }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>download</span>
          Exportar Relatório CSV
        </button>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: isMobile ? "1fr" : "repeat(4, 1fr)",
        gap: "24px", marginBottom: "32px"
      }}>
        {metricas.map(m => (
          <div key={m.label} style={{
            backgroundColor: "var(--color-background-secondary)", border: "1px solid var(--color-border-default)",
            borderRadius: "8px", padding: "24px", display: "flex", flexDirection: "column"
          }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "50%", backgroundColor: m.cor + "1A", color: m.cor, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "16px" }}>
              <span className="material-symbols-outlined" style={{ fontSize: "24px", fontVariationSettings: "'FILL' 1" }}>{m.icon}</span>
            </div>
            <span style={{ fontSize: "32px", fontWeight: 700, fontFamily: "var(--font-family-heading)", color: "var(--color-text-default)", marginBottom: "4px" }}>{m.value}</span>
            <span style={{ fontSize: "14px", color: "var(--color-text-subtle)" }}>{m.label}</span>
          </div>
        ))}
      </div>

      {/* Gráficos Mockados */}
      <div style={{
        display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "24px"
      }}>
        <div style={{ backgroundColor: "var(--color-background-secondary)", border: "1px solid var(--color-border-default)", borderRadius: "8px", padding: "24px", height: "300px", display: "flex", flexDirection: "column" }}>
          <h3 style={{ fontSize: "16px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "24px" }}>Crescimento de Membros</h3>
          <div style={{ flex: 1, borderBottom: "1px solid var(--color-border-default)", borderLeft: "1px solid var(--color-border-default)", position: "relative", display: "flex", alignItems: "flex-end", padding: "20px" }}>
            {/* Mock chart */}
            <svg viewBox="0 0 100 50" style={{ width: "100%", height: "100%", overflow: "visible" }} preserveAspectRatio="none">
              <path d="M0,45 L20,35 L40,40 L60,20 L80,25 L100,5" fill="none" stroke="var(--color-interactive-accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        <div style={{ backgroundColor: "var(--color-background-secondary)", border: "1px solid var(--color-border-default)", borderRadius: "8px", padding: "24px", height: "300px", display: "flex", flexDirection: "column" }}>
          <h3 style={{ fontSize: "16px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "24px" }}>Distribuição por Interesse</h3>
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "32px" }}>
            <div style={{ position: "relative", width: "160px", height: "160px" }}>
               {/* Mock pie chart simple */}
               <svg viewBox="0 0 32 32" style={{ width: "100%", height: "100%", transform: "rotate(-90deg)", borderRadius: "50%" }}>
                  <circle r="16" cx="16" cy="16" fill="#F59E0B" strokeDasharray="100 0" />
                  <circle r="16" cx="16" cy="16" fill="#3B82F6" strokeDasharray="75 100" />
                  <circle r="16" cx="16" cy="16" fill="#10B981" strokeDasharray="40 100" />
                  <circle r="16" cx="16" cy="16" fill="#8B5CF6" strokeDasharray="15 100" />
               </svg>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><div style={{ width: "12px", height: "12px", borderRadius: "50%", backgroundColor: "#F59E0B" }}></div><span style={{ fontSize: "13px", color: "var(--color-text-subtle)" }}>UI/UX Design</span></div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><div style={{ width: "12px", height: "12px", borderRadius: "50%", backgroundColor: "#3B82F6" }}></div><span style={{ fontSize: "13px", color: "var(--color-text-subtle)" }}>Marketing</span></div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><div style={{ width: "12px", height: "12px", borderRadius: "50%", backgroundColor: "#10B981" }}></div><span style={{ fontSize: "13px", color: "var(--color-text-subtle)" }}>Empreendedorismo</span></div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><div style={{ width: "12px", height: "12px", borderRadius: "50%", backgroundColor: "#8B5CF6" }}></div><span style={{ fontSize: "13px", color: "var(--color-text-subtle)" }}>Tecnologia</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
