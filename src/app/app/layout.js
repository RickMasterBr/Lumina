"use client";

import { useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import SidebarPlatform from "@/components/plataforma/organisms/SidebarPlatform";
import useMobile from "@/hooks/useMobile";
import { useAuth } from "@/lib/AuthContext";

function AppLayoutInner({ children }) {
  const isMobile = useMobile();
  const { user } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--color-background-primary)", color: "var(--color-text-default)", display: "flex", width: "100%" }}>
      {/* Sidebar Mobile Overlay */}
      {isMobile && mobileSidebarOpen && (
        <div 
          onClick={() => setMobileSidebarOpen(false)}
          style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.5)", zIndex: 190 }}
        />
      )}

      {/* Sidebar Component */}
      {(!isMobile || mobileSidebarOpen) && (
        <SidebarPlatform user={user} mobile={isMobile} onClose={() => setMobileSidebarOpen(false)} />
      )}

      {/* Main Content Area */}
      <main style={{ flex: 1, overflowX: "hidden", display: "flex", flexDirection: "column", height: "100vh", overflowY: "auto" }}>
        {/* Barra superior mobile simplificada */}
        {isMobile && (
          <div style={{ padding: "16px", display: "flex", alignItems: "center", borderBottom: "1px solid var(--color-border-default)", backgroundColor: "var(--color-background-secondary)", position: "sticky", top: 0, zIndex: 10 }}>
            <button
              onClick={() => setMobileSidebarOpen(true)}
              style={{ background: "none", border: "none", color: "var(--color-text-default)", display: "flex", alignItems: "center", cursor: "pointer" }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: "28px" }}>menu</span>
            </button>
            <div style={{ marginLeft: "16px", fontWeight: 900, fontFamily: "var(--font-family-heading)", letterSpacing: "0.12em", color: "var(--color-text-default)" }}>LÚMINA</div>
          </div>
        )}
        
        {/* Content Wrapper */}
        <div style={{ width: "100%", padding: isMobile ? "24px 16px" : "40px", boxSizing: "border-box", maxWidth: "100%" }}>
          {children}
        </div>
      </main>
    </div>
  );
}

export default function AppLayout({ children }) {
  return (
    <ProtectedRoute>
      <AppLayoutInner>{children}</AppLayoutInner>
    </ProtectedRoute>
  );
}
