"use client";

import { useState, useEffect } from "react";

export default function TourContextual() {
  const [show, setShow] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    // Show tour only once per session/localstorage
    const done = localStorage.getItem("lumina_tour_done");
    if (!done) {
      // Pequeno delay para garantir que a tela carregou
      const t = setTimeout(() => setShow(true), 1000);
      return () => clearTimeout(t);
    }
  }, []);

  const steps = [
    { title: "Bem-vindo à Lúmina!", content: "Sua jornada rumo ao mercado premium começa aqui. Vamos fazer um tour rápido pelas ferramentas." },
    { title: "Dashboard", content: "Aqui você acompanha seu progresso diário e acessa rapidamente os cursos e projetos em andamento." },
    { title: "Comunidade", content: "Troque ideias, compartilhe suas vitórias e faça networking com outros membros na nova aba Comunidade." },
    { title: "Mentoria", content: "Agende conversas com especialistas do mercado que vão guiar sua carreira." }
  ];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      closeTour();
    }
  };

  const closeTour = () => {
    setShow(false);
    localStorage.setItem("lumina_tour_done", "true");
  };

  if (!show) return null;

  return (
    <>
      <div style={{
        position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: "rgba(0,0,0,0.6)", zIndex: 99998,
        backdropFilter: "blur(2px)",
      }} onClick={closeTour} />
      
      <div style={{
        position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
        backgroundColor: "var(--color-background-secondary)", border: "1px solid var(--color-interactive-accent)",
        borderRadius: "16px", padding: "32px", width: "90%", maxWidth: "400px",
        zIndex: 99999, boxShadow: "0 20px 40px rgba(0,0,0,0.5), 0 0 0 2px rgba(124,58,237,0.3)",
      }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "20px" }}>
          <div style={{ width: "48px", height: "48px", borderRadius: "12px", backgroundColor: "var(--color-interactive-accent)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
            <span className="material-symbols-outlined" style={{ fontSize: "28px", fontVariationSettings: "'FILL' 1" }}>
              {step === 0 ? "waving_hand" : step === 1 ? "dashboard" : step === 2 ? "forum" : "psychology"}
            </span>
          </div>
        </div>
        
        <h3 style={{ textAlign: "center", fontFamily: "var(--font-family-heading)", fontSize: "20px", color: "var(--color-text-default)", marginBottom: "12px" }}>
          {steps[step].title}
        </h3>
        <p style={{ textAlign: "center", color: "var(--color-text-subtle)", fontSize: "15px", lineHeight: "1.5", marginBottom: "32px", minHeight: "68px" }}>
          {steps[step].content}
        </p>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", gap: "6px" }}>
            {steps.map((_, i) => (
              <div key={i} style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: i === step ? "var(--color-interactive-accent)" : "var(--color-border-default)", transition: "background-color 0.2s" }} />
            ))}
          </div>
          <button onClick={handleNext} style={{ padding: "10px 24px", backgroundColor: "var(--color-interactive-accent)", color: "#fff", border: "none", borderRadius: "8px", fontSize: "14px", fontWeight: 600, cursor: "pointer" }}>
            {step === steps.length - 1 ? "Começar" : "Avançar"}
          </button>
        </div>
      </div>
    </>
  );
}
