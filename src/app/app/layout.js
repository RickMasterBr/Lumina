import ProtectedRoute from "@/components/ProtectedRoute";
import GlobalNav from "@/components/plataforma/organisms/GlobalNav";

export default function AppLayout({ children }) {
  return (
    <ProtectedRoute>
      <div style={{ minHeight: "100vh", backgroundColor: "var(--color-background-primary)", color: "var(--color-text-default)" }}>
        <GlobalNav />
        <main style={{ maxWidth: "1200px", margin: "0 auto", padding: "32px 24px" }}>
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
}
