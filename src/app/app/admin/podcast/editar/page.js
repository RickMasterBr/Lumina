"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import FormEpisodio from "@/components/plataforma/organisms/FormEpisodio";

export default function EditarEpisodioPage() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [episodio, setEpisodio] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    if (!id) { setCarregando(false); return; }
    getDoc(doc(db, "episodios", id)).then((snap) => {
      if (snap.exists()) setEpisodio({ id: snap.id, ...snap.data() });
      setCarregando(false);
    });
  }, [id]);

  if (!id) {
    return <div style={{ textAlign: "center", padding: "80px", color: "var(--color-text-subtle)" }}>ID do episódio não informado.</div>;
  }
  if (carregando) {
    return <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}><div className="spinner" /></div>;
  }
  if (!episodio) {
    return <div style={{ textAlign: "center", padding: "80px", color: "var(--color-text-subtle)" }}>Episódio não encontrado.</div>;
  }

  return <FormEpisodio episodioInicial={episodio} />;
}
