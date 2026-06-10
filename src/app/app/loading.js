"use client";

import { useEffect, useState } from "react";

export default function AppLoading() {
  const [show, setShow] = useState(false);

  // Evita flash da tela de loading para transições muito rápidas (< 300ms)
  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 300);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  return (
    <div style={{
      position: "fixed",
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: "var(--color-background-primary)",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      zIndex: 9999,
    }}>
      <div style={{
        width: "64px", height: "64px", borderRadius: "16px",
        backgroundColor: "rgba(124,58,237,0.1)",
        border: "1px solid rgba(124,58,237,0.3)",
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: "24px",
        animation: "pulseLogo 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      }}>
        <span className="material-symbols-outlined" style={{ color: "var(--color-interactive-accent)", fontSize: "36px", fontVariationSettings: "'FILL' 1" }}>bubble_chart</span>
      </div>
      
      <div style={{ width: "200px", height: "4px", backgroundColor: "var(--color-background-secondary)", borderRadius: "4px", overflow: "hidden" }}>
        <div style={{
          width: "30%", height: "100%",
          backgroundColor: "var(--color-interactive-accent)",
          borderRadius: "4px",
          animation: "loadingBar 1.5s ease-in-out infinite"
        }} />
      </div>

      <style jsx>{`
        @keyframes pulseLogo {
          0%, 100% { opacity: 1; transform: scale(1); box-shadow: 0 0 0 rgba(124,58,237,0); }
          50% { opacity: 0.8; transform: scale(1.05); box-shadow: 0 0 20px rgba(124,58,237,0.4); }
        }
        @keyframes loadingBar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(400%); }
        }
      `}</style>
    </div>
  );
}
