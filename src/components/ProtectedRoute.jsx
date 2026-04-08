"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, role, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace("/login");
      } else if (requireAdmin && role !== "admin") {
        router.replace("/app/dashboard");
      }
    }
  }, [user, role, loading, requireAdmin, router]);

  if (loading) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#1a1a1a",
        color: "#f5f5f5",
      }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!user) return null;
  if (requireAdmin && role !== "admin") return null;

  return children;
}
