"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, query, orderBy, doc, updateDoc, arrayUnion } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import useMobile from "@/hooks/useMobile";

export default function EventosPage() {
  const { user } = useAuth();
  const isMobile = useMobile();
  const [eventos, setEventos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [filtro, setFiltro] = useState("proximos"); // proximos | passados

  useEffect(() => {
    async function carregar() {
      try {
        const q = query(collection(db, "eventos"), orderBy("data", "desc"));
        const snap = await getDocs(q);
        setEventos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch { setEventos([]); }
      finally { setCarregando(false); }
    }
    carregar();
  }, []);

  const agora = new Date();
  const eventosFiltrados = eventos.filter((ev) => {
    const dataEvento = ev.data?.toDate ? ev.data.toDate() : new Date(ev.data);
    return filtro === "proximos" ? dataEvento >= agora : dataEvento < agora;
  });

  const handleInscrever = async (eventoId) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, "eventos", eventoId), {
        inscritos: arrayUnion(user.uid)
      });
      setEventos((prev) =>
        prev.map((ev) => ev.id === eventoId
          ? { ...ev, inscritos: [...(ev.inscritos || []), user.uid] }
          : ev
        )
      );
    } catch (err) { console.error("Erro ao inscrever:", err); }
  };

  const formatarData = (timestamp) => {
    if (!timestamp) return "";
    const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short", year: "numeric" })
      + " • " + date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div style={{ width: "100%", paddingBottom: "64px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: isMobile ? "flex-start" : "center", marginBottom: "32px", flexDirection: isMobile ? "column" : "row", gap: "16px" }}>
        <div>
          <h1 style={{
            fontFamily: "var(--font-family-heading)", fontSize: "32px",
            fontWeight: 700, color: "var(--color-text-default)",
            letterSpacing: "-0.02em", marginBottom: "8px"
          }}>
            Eventos e Webinars
          </h1>
          <p style={{ fontSize: "16px", color: "var(--color-text-subtle)", maxWidth: "600px", lineHeight: 1.5 }}>
            Workshops, palestras e hackathons para expandir seus conhecimentos e networking.
          </p>
        </div>

        {/* Filtros */}
        <div style={{ display: "flex", gap: "8px" }}>
          {[
            { id: "proximos", label: "Próximos" },
            { id: "passados", label: "Passados" },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFiltro(f.id)}
              style={{
                padding: "8px 20px", borderRadius: "6px",
                border: `1px solid ${filtro === f.id ? "var(--color-interactive-accent)" : "var(--color-border-default)"}`,
                backgroundColor: filtro === f.id ? "var(--color-interactive-accent)" : "transparent",
                color: filtro === f.id ? "#fff" : "var(--color-text-subtle)",
                fontSize: "14px", fontWeight: 600, cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {carregando ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}>
          <div className="spinner" />
        </div>
      ) : eventosFiltrados.length === 0 ? (
        <div style={{
          backgroundColor: "var(--color-background-secondary)",
          border: "1px solid var(--color-border-default)", borderRadius: "6px",
          padding: "64px 24px", display: "flex", flexDirection: "column",
          alignItems: "center", textAlign: "center", minHeight: "300px",
          justifyContent: "center"
        }}>
          <div style={{
            width: "80px", height: "80px", borderRadius: "50%",
            backgroundColor: "rgba(124,58,237,0.1)", color: "var(--color-interactive-accent)",
            display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "24px"
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: "40px", fontVariationSettings: "'FILL' 1" }}>event</span>
          </div>
          <h2 style={{ fontSize: "24px", fontWeight: 700, fontFamily: "var(--font-family-heading)", color: "var(--color-text-default)", marginBottom: "12px" }}>
            {filtro === "proximos" ? "Nenhum evento programado" : "Nenhum evento passado"}
          </h2>
          <p style={{ fontSize: "16px", color: "var(--color-text-subtle)", maxWidth: "400px", lineHeight: 1.5 }}>
            {filtro === "proximos" ? "Fique ligado! Novos eventos e webinars serão publicados em breve." : "Eventos encerrados aparecerão aqui."}
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {eventosFiltrados.map((evento) => {
            const inscrito = (evento.inscritos || []).includes(user?.uid);
            const totalInscritos = (evento.inscritos || []).length;

            return (
              <div
                key={evento.id}
                style={{
                  backgroundColor: "var(--color-background-secondary)",
                  border: "1px solid var(--color-border-default)", borderRadius: "6px",
                  overflow: "hidden", display: "flex",
                  flexDirection: isMobile ? "column" : "row",
                  transition: "all 0.3s cubic-bezier(0.25, 1, 0.5, 1)",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--color-interactive-accent)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.3)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--color-border-default)"; e.currentTarget.style.boxShadow = "none"; }}
              >
                {/* Imagem ou placeholder */}
                <div style={{
                  width: isMobile ? "100%" : "200px", minHeight: isMobile ? "120px" : "auto",
                  background: "linear-gradient(135deg, rgba(124,58,237,0.2), rgba(59,130,246,0.15))",
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                }}>
                  {evento.imagemUrl ? (
                    <img src={evento.imagemUrl} alt={evento.titulo} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <span className="material-symbols-outlined" style={{ fontSize: "48px", color: "var(--color-interactive-accent)", fontVariationSettings: "'FILL' 1", opacity: 0.6 }}>event</span>
                  )}
                </div>

                {/* Conteúdo */}
                <div style={{ padding: "24px", flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                  <p style={{ fontSize: "12px", fontWeight: 700, color: "var(--color-interactive-accent)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "8px" }}>
                    {formatarData(evento.data)}
                  </p>
                  <h3 style={{ fontFamily: "var(--font-family-heading)", fontSize: "20px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "8px", lineHeight: 1.3 }}>
                    {evento.titulo}
                  </h3>
                  {evento.descricao && (
                    <p style={{ color: "var(--color-text-subtle)", fontSize: "14px", lineHeight: 1.5, marginBottom: "16px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {evento.descricao}
                    </p>
                  )}
                  <div style={{ display: "flex", alignItems: "center", gap: "16px", marginTop: "auto" }}>
                    <button
                      onClick={() => !inscrito && handleInscrever(evento.id)}
                      disabled={inscrito}
                      style={{
                        padding: "10px 24px", borderRadius: "6px",
                        backgroundColor: inscrito ? "rgba(0,191,165,0.15)" : "var(--color-interactive-accent)",
                        color: inscrito ? "var(--color-feedback-success)" : "#fff",
                        border: inscrito ? "1px solid var(--color-feedback-success)" : "none",
                        fontSize: "14px", fontWeight: 600,
                        cursor: inscrito ? "default" : "pointer",
                        transition: "opacity 0.2s", display: "flex", alignItems: "center", gap: "6px"
                      }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: "18px", fontVariationSettings: "'FILL' 1" }}>{inscrito ? "check_circle" : "event_available"}</span>
                      {inscrito ? "Inscrito" : "Inscrever-se"}
                    </button>
                    <span style={{ color: "var(--color-text-subtle)", fontSize: "13px" }}>
                      {totalInscritos} inscrito{totalInscritos !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
