"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import FormCurso from "@/components/plataforma/organisms/FormCurso";

export default function EditarCursoPage() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [curso, setCurso] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    if (!id) { setCarregando(false); return; }
    getDoc(doc(db, "cursos", id)).then((snap) => {
      if (snap.exists()) setCurso({ id: snap.id, ...snap.data() });
      setCarregando(false);
    });
  }, [id]);

  if (!id) {
    return <div style={{ textAlign: "center", padding: "80px", color: "var(--color-text-subtle)" }}>ID do curso não informado.</div>;
  }
  if (carregando) {
    return <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}><div className="spinner" /></div>;
  }
  if (!curso) {
    return <div style={{ textAlign: "center", padding: "80px", color: "var(--color-text-subtle)" }}>Curso não encontrado.</div>;
  }

  return <FormCurso cursoInicial={curso} />;
}
