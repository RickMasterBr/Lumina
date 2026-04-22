"use client";

import { useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminSidebar from "@/components/plataforma/organisms/AdminSidebar";
import useMobile from "@/hooks/useMobile";

function AdminLayoutInner({ children }) {
  const isMobile = useMobile();
  const [sidebarAberta, setSidebarAberta] = useState(false);

  return (
    <div style={{ display: "flex", minHeight: "calc(100vh - 60px)", position: "relative" }}>
      {/* Sidebar desktop */}
      {!isMobile && <AdminSidebar />}

      {/* Sidebar mobile — drawer lateral */}
      {isMobile && (
        <>
          {/* Overlay */}
          {sidebarAberta && (
            <div
              onClick={() => setSidebarAberta(false)}
              style={{
                position: "fixed", inset: 0,
                backgroundColor: "rgba(0,0,0,0.5)",
                zIndex: 98,
                top: "60px",
              }}
            />
          )}
          <div style={{
            position: "fixed",
            left: 0, top: "60px",
            height: "calc(100vh - 60px)",
            width: "220px",
            transform: sidebarAberta ? "translateX(0)" : "translateX(-100%)",
            transition: "transform 0.25s ease",
            zIndex: 99,
          }}>
            <AdminSidebar onLinkClick={() => setSidebarAberta(false)} />
          </div>
        </>
      )}

      <main style={{
        flex: 1,
        padding: isMobile ? "16px" : "32px 40px",
        backgroundColor: "var(--color-background-primary)",
        overflow: "auto",
        maxWidth: "100%",
        boxSizing: "border-box",
      }}>
        {/* Botão hambúrguer no topo do main admin */}
        {isMobile && (
          <button
            onClick={() => setSidebarAberta((v) => !v)}
            aria-label="Abrir menu admin"
            style={{
              display: "flex", alignItems: "center", gap: "8px",
              background: "none", border: "1px solid var(--color-border-default)",
              borderRadius: "var(--border-radius-medium)",
              color: "var(--color-text-default)",
              cursor: "pointer", padding: "8px 12px",
              fontSize: "13px", marginBottom: "20px",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
            </svg>
            Menu Admin
          </button>
        )}
        {children}
      </main>
    </div>
  );
}

export default function AdminLayout({ children }) {
  return (
    <ProtectedRoute requireAdmin={true}>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </ProtectedRoute>
  );
}
