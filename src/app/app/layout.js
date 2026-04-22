"use client";

import { usePathname } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import GlobalNav from "@/components/plataforma/organisms/GlobalNav";
import useMobile from "@/hooks/useMobile";

// Rotas que usam layout próprio (fullscreen com sidebar) nesta branch de design
const FULL_LAYOUT_ROUTES = ["/app/cursos"];

function AppLayoutInner({ children }) {
  const isMobile = useMobile();
  const pathname = usePathname();

  const isFullLayout = FULL_LAYOUT_ROUTES.some((r) => pathname?.startsWith(r));

  // Rotas com layout próprio: renderiza apenas os filhos sem nav/padding
  if (isFullLayout) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "var(--color-background-primary)", color: "var(--color-text-default)" }}>
        {children}
      </div>
    );
  }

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
