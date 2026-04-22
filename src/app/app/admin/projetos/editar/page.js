"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import FormProjeto from "@/components/plataforma/organisms/FormProjeto";

export default function EditarProjetoPage() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [projeto, setProjeto] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    if (!id) { setCarregando(false); return; }
    getDoc(doc(db, "projetos", id)).then((snap) => {
      if (snap.exists()) setProjeto({ id: snap.id, ...snap.data() });
      setCarregando(false);
    });
  }, [id]);

  if (!id) {
    return <div style={{ textAlign: "center", padding: "80px", color: "var(--color-text-subtle)" }}>ID do projeto não informado.</div>;
  }
  if (carregando) {
    return <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}><div className="spinner" /></div>;
  }
  if (!projeto) {
    return <div style={{ textAlign: "center", padding: "80px", color: "var(--color-text-subtle)" }}>Projeto não encontrado.</div>;
  }

  return <FormProjeto projetoInicial={projeto} />;
}
