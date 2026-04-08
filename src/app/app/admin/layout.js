import ProtectedRoute from "@/components/ProtectedRoute";
import AdminSidebar from "@/components/plataforma/organisms/AdminSidebar";

export default function AdminLayout({ children }) {
  return (
    <ProtectedRoute requireAdmin={true}>
      <div style={{ display: "flex", minHeight: "calc(100vh - 60px)" }}>
        <AdminSidebar />
        <main style={{ flex: 1, padding: "32px 40px", backgroundColor: "var(--color-background-primary)", overflow: "auto" }}>
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
}
