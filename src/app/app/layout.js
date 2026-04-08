import ProtectedRoute from "@/components/ProtectedRoute";
import GlobalNav from "@/components/plataforma/organisms/GlobalNav";

export default function AppLayout({ children }) {
  return (
    <ProtectedRoute>
      <div style={{ minHeight: "100vh", backgroundColor: "var(--color-background-primary)", color: "var(--color-text-default)" }}>
        <GlobalNav />
        <main style={{ width: "100%", padding: "32px 40px", boxSizing: "border-box" }}>
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
}
