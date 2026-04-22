"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import FormMentor from "@/components/plataforma/organisms/FormMentor";

export default function EditarMentorPage() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [mentor, setMentor] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    if (!id) { setCarregando(false); return; }
    getDoc(doc(db, "mentores", id)).then((snap) => {
      if (snap.exists()) setMentor({ id: snap.id, ...snap.data() });
      setCarregando(false);
    });
  }, [id]);

  if (!id) {
    return <div style={{ textAlign: "center", padding: "80px", color: "var(--color-text-subtle)" }}>ID do mentor não informado.</div>;
  }
  if (carregando) {
    return <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}><div className="spinner" /></div>;
  }
  if (!mentor) {
    return <div style={{ textAlign: "center", padding: "80px", color: "var(--color-text-subtle)" }}>Mentor não encontrado.</div>;
  }

  return <FormMentor mentorInicial={mentor} />;
}
