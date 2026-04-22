"use client";

import ProtectedRoute from "@/components/ProtectedRoute";

// Este layout BYPASSA o GlobalNav propositalmente para o teste de design de sidebar.
// O GlobalNav do AppLayout pai ainda renderiza, então precisamos suprimir seu espaço.
// Fazemos isso com position: fixed + full-viewport na sidebar e no main.
export default function CursosLayout({ children }) {
  return (
    <ProtectedRoute>
      {children}
    </ProtectedRoute>
  );
}
