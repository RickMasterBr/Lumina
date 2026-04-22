"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import GlobalNav from "@/components/plataforma/organisms/GlobalNav";
import useMobile from "@/hooks/useMobile";

function AppLayoutInner({ children }) {
  const isMobile = useMobile();
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--color-background-primary)", color: "var(--color-text-default)" }}>
      <GlobalNav />
      <main style={{
        width: "100%",
        padding: isMobile ? "16px" : "32px 40px",
        boxSizing: "border-box",
        maxWidth: "100%",
        overflowX: "hidden",
      }}>
        {children}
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
