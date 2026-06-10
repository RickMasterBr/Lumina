"use client";
import React, { useState, useEffect, useRef } from "react";

// Como não estamos mais usando o componente <Botao>, podemos remover este import.
// import Botao from "@/components/landing/comum/Botao";

const SecaoHeroi = ({
  titulo,
  subtitulo,
  textoCtaPrimario,
  linkCtaPrimario,
  textoCtaSecundario,
  linkCtaSecundario,
}) => {
  const [posicaoMouse, setPosicaoMouse] = useState({ x: 0, y: 0 });
  const refHeroi = useRef(null);

  useEffect(() => {
    // ... a lógica do useEffect continua a mesma
    const lidarMovimentoMouse = (evento) => {
      if (refHeroi.current) {
        const rect = refHeroi.current.getBoundingClientRect();
        const x = ((evento.clientX - rect.left) / rect.width) * 100;
        const y = ((evento.clientY - rect.top) / rect.height) * 100;
        setPosicaoMouse({ x, y });
      }
    };
    const currentHeroRef = refHeroi.current;
    if (currentHeroRef) {
      currentHeroRef.addEventListener("mousemove", lidarMovimentoMouse);
    }
    return () => {
      if (currentHeroRef) {
        currentHeroRef.removeEventListener("mousemove", lidarMovimentoMouse);
      }
    };
  }, []);

  const estiloFundoDinamico = {
    "--mouse-x": `${posicaoMouse.x}%`,
    "--mouse-y": `${posicaoMouse.y}%`,
    backgroundImage: `
      radial-gradient(
        circle 800px at var(--mouse-x) var(--mouse-y),
        rgba(var(--cor-primaria-rgb), 0.12) 0%,
        rgba(15, 23, 42, 0.1) 35%,
        transparent 65%
      )
    `,
  };

  return (
    <section
      ref={refHeroi}
      className="relative py-16 md:py-28 bg-dark-bg overflow-hidden"
      style={estiloFundoDinamico}
    >
      <div className="absolute inset-0 opacity-10 animate-subtle-pulse z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-primary rounded-full filter blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-brand-secondary rounded-full filter blur-3xl"></div>
      </div>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <h1 className="text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-extrabold mb-8 animate-fade-in-up">
          <span style={{ color: "var(--texto-principal)" }}>
            {titulo}
          </span>
        </h1>
        <p
          className="text-base sm:text-lg md:text-xl text-medium-text max-w-3xl mx-auto mb-12 animate-fade-in-up"
          style={{ animationDelay: "0.2s" }}
        >
          {subtitulo}
        </p>
        <div
          className="flex flex-col sm:flex-row justify-center items-center gap-3 sm:gap-6 animate-fade-in-up"
          style={{ animationDelay: "0.4s" }}
        >
          {/* Botão primário "Nossas Soluções" */}
          <a
            href={linkCtaPrimario}
            className="w-full sm:w-auto bg-[var(--cor-primaria-usr)] text-white px-8 py-3.5 rounded-lg font-semibold text-lg cursor-pointer transition-colors duration-300 hover:bg-[var(--cor-interactive-accent-hover)] text-center"
          >
            {textoCtaPrimario}
          </a>

          {/* Botão secundário "Conheça a Lúmina" */}
          {textoCtaSecundario && linkCtaSecundario && (
            <a
              href={linkCtaSecundario}
              className="w-full sm:w-auto bg-[var(--fundo-escuro-principal)] text-[var(--cor-primaria-usr)] border-2 border-[var(--cor-primaria-usr)] px-8 py-3.5 rounded-lg font-semibold text-lg cursor-pointer transition-colors duration-300 hover:bg-brand-primary/10 text-center"
            >
              {textoCtaSecundario}
            </a>
          )}
        </div>
        
        {/* Link direto para entrar na plataforma em dispositivos móveis */}
        <div className="mt-6 animate-fade-in-up md:hidden" style={{ animationDelay: "0.5s" }}>
          <a
            href="/login"
            className="text-[var(--cor-primaria-usr)] hover:underline font-semibold text-base inline-flex items-center gap-2"
          >
            Já é membro? Entrar na Plataforma →
          </a>
        </div>
      </div>
    </section>
  );
};

export default SecaoHeroi;
