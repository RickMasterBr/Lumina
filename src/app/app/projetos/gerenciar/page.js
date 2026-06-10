"use client";

import { useEffect, useState, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { doc, getDoc, updateDoc, collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import useMobile from "@/hooks/useMobile";

const TABS = [
  { id: "kanban", label: "Quadro Kanban", icon: "view_kanban" },
  { id: "discussao", label: "Discussão", icon: "forum" },
  { id: "planejamento", label: "Planejamento 5W2H", icon: "strategy" },
];

export default function GerenciarProjetoPage() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isMobile = useMobile();
  
  const id = searchParams.get("id");

  const [projeto, setProjeto] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [abaAtiva, setAbaAtiva] = useState("kanban");

  // Kanban States
  const [tarefas, setTarefas] = useState({ todo: [], inProgress: [], done: [] });
  const [novaTarefaTitle, setNovaTarefaTitle] = useState("");
  const [draggedItem, setDraggedItem] = useState(null);

  // Chat States
  const [mensagens, setMensagens] = useState([]);
  const [novaMensagem, setNovaMensagem] = useState("");
  const messagesEndRef = useRef(null);

  // 5W2H States
  const [planejamento, setPlanejamento] = useState({ what: "", why: "", where: "", when: "", who: "", how: "", howMuch: "" });
  const [salvandoPlan, setSalvandoPlan] = useState(false);
  const [msgPlanSucesso, setMsgPlanSucesso] = useState("");

  useEffect(() => {
    if (!user || !id) return;
    
    async function loadProject() {
      try {
        const snap = await getDoc(doc(db, "projetos", id));
        if (snap.exists()) {
          const data = snap.data();
          setProjeto({ id: snap.id, ...data });
          if (data.planejamento) setPlanejamento(data.planejamento);
        } else {
          router.push("/app/projetos");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setCarregando(false);
      }
    }
    loadProject();

    // Listeners para Subcoleções
    const unsubscribeTarefas = onSnapshot(collection(db, "projetos", id, "tarefas"), (snapshot) => {
      const ts = { todo: [], inProgress: [], done: [] };
      snapshot.docs.forEach(d => {
        const data = d.data();
        if (ts[data.status]) {
          ts[data.status].push({ id: d.id, ...data });
        } else {
          ts.todo.push({ id: d.id, ...data }); // fallback
        }
      });
      // Sort by creation time (mocked order)
      setTarefas(ts);
    });

    const qMsgs = query(collection(db, "projetos", id, "mensagens"), orderBy("criadoEm", "asc"));
    const unsubscribeMensagens = onSnapshot(qMsgs, (snapshot) => {
      setMensagens(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubscribeTarefas();
      unsubscribeMensagens();
    };
  }, [user, id]);

  useEffect(() => {
    if (abaAtiva === "discussao") {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [mensagens, abaAtiva]);

  // KANBAN LOGIC
  const handleAddTarefa = async (e) => {
    e.preventDefault();
    if (!novaTarefaTitle.trim() || !user) return;
    try {
      await addDoc(collection(db, "projetos", id, "tarefas"), {
        titulo: novaTarefaTitle,
        status: "todo",
        criadoPor: user.uid,
        criadoEm: serverTimestamp()
      });
      setNovaTarefaTitle("");
    } catch (err) { console.error(err); }
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      await updateDoc(doc(db, "projetos", id, "tarefas", taskId), { status: newStatus });
    } catch (err) { console.error(err); }
  };

  const onDragStart = (e, task, sourceCol) => {
    setDraggedItem({ task, sourceCol });
    e.dataTransfer.effectAllowed = "move";
  };

  const onDragOver = (e) => {
    e.preventDefault();
  };

  const onDrop = (e, targetCol) => {
    e.preventDefault();
    if (!draggedItem) return;
    if (draggedItem.sourceCol !== targetCol) {
      updateTaskStatus(draggedItem.task.id, targetCol);
    }
    setDraggedItem(null);
  };

  // CHAT LOGIC
  const handleSendMsg = async (e) => {
    e.preventDefault();
    if (!novaMensagem.trim() || !user) return;
    const txt = novaMensagem;
    setNovaMensagem("");
    try {
      await addDoc(collection(db, "projetos", id, "mensagens"), {
        texto: txt,
        autorId: user.uid,
        autorNome: user.displayName || user.email?.split("@")[0] || "Usuário",
        criadoEm: serverTimestamp()
      });
    } catch (err) { console.error(err); }
  };

  // 5W2H LOGIC
  const handleSavePlan = async () => {
    setSalvandoPlan(true);
    setMsgPlanSucesso("");
    try {
      await updateDoc(doc(db, "projetos", id), { planejamento });
      setMsgPlanSucesso("Planejamento atualizado com sucesso!");
      setTimeout(() => setMsgPlanSucesso(""), 3000);
    } catch (err) { console.error(err); }
    finally { setSalvandoPlan(false); }
  };

  if (carregando) return <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}><div className="spinner" /></div>;
  if (!projeto) return null;

  return (
    <div style={{ width: "100%", paddingBottom: "64px", height: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{ marginBottom: "24px" }}>
        <button
          onClick={() => router.push(`/app/projetos`)}
          style={{
            display: "flex", alignItems: "center", gap: "8px",
            background: "none", border: "none", color: "var(--color-interactive-accent)",
            fontSize: "14px", fontWeight: 600, cursor: "pointer", marginBottom: "16px"
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>arrow_back</span>
          Voltar para Projetos
        </button>
        <h1 style={{ fontFamily: "var(--font-family-heading)", fontSize: "28px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "8px" }}>
          Workspace: {projeto.titulo}
        </h1>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "24px", overflowX: "auto", paddingBottom: "4px" }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setAbaAtiva(tab.id)}
            style={{
              padding: "10px 20px", borderRadius: "8px", border: "none",
              backgroundColor: abaAtiva === tab.id ? "var(--color-interactive-accent)" : "var(--color-background-secondary)",
              color: abaAtiva === tab.id ? "#fff" : "var(--color-text-subtle)",
              fontSize: "14px", fontWeight: 600, cursor: "pointer",
              display: "flex", alignItems: "center", gap: "8px", whiteSpace: "nowrap",
              transition: "all 0.2s"
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: "18px", fontVariationSettings: abaAtiva === tab.id ? "'FILL' 1" : "'FILL' 0" }}>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* MAIN CONTENT AREA */}
      <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
        
        {/* ================== KANBAN ================== */}
        {abaAtiva === "kanban" && (
          <div style={{ display: "flex", gap: "24px", height: "100%", overflowX: "auto", paddingBottom: "16px" }}>
            {[
              { id: "todo", title: "A Fazer", color: "var(--color-text-subtle)" },
              { id: "inProgress", title: "Em Andamento", color: "var(--color-interactive-accent)" },
              { id: "done", title: "Concluído", color: "var(--color-feedback-success)" },
            ].map(col => (
              <div
                key={col.id}
                onDragOver={onDragOver}
                onDrop={(e) => onDrop(e, col.id)}
                style={{
                  flex: "1 0 300px", maxWidth: "400px", minHeight: "200px",
                  backgroundColor: "var(--color-background-secondary)",
                  borderRadius: "8px", border: "1px solid var(--color-border-default)",
                  display: "flex", flexDirection: "column",
                  transition: "background-color 0.2s"
                }}
              >
                <div style={{ padding: "16px", borderBottom: `2px solid ${col.color}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h3 style={{ fontSize: "15px", fontWeight: 700, color: "var(--color-text-default)" }}>{col.title}</h3>
                  <span style={{ backgroundColor: "rgba(255,255,255,0.1)", padding: "2px 8px", borderRadius: "99px", fontSize: "12px", color: "var(--color-text-subtle)" }}>
                    {tarefas[col.id]?.length || 0}
                  </span>
                </div>
                
                <div style={{ padding: "16px", flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "12px" }}>
                  {tarefas[col.id]?.map(task => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => onDragStart(e, task, col.id)}
                      style={{
                        backgroundColor: "var(--color-background-primary)",
                        border: "1px solid var(--color-border-default)",
                        borderRadius: "6px", padding: "16px",
                        cursor: "grab", position: "relative"
                      }}
                      onDragStartCapture={(e) => e.currentTarget.style.opacity = "0.5"}
                      onDragEnd={(e) => e.currentTarget.style.opacity = "1"}
                    >
                      <p style={{ fontSize: "14px", color: "var(--color-text-default)", fontWeight: 500 }}>{task.titulo}</p>
                    </div>
                  ))}
                  
                  {col.id === "todo" && (
                    <form onSubmit={handleAddTarefa} style={{ marginTop: "8px" }}>
                      <input
                        type="text"
                        value={novaTarefaTitle}
                        onChange={(e) => setNovaTarefaTitle(e.target.value)}
                        placeholder="+ Adicionar tarefa"
                        style={{
                          width: "100%", padding: "12px", borderRadius: "6px",
                          backgroundColor: "transparent", border: "1px dashed var(--color-border-default)",
                          color: "var(--color-text-default)", fontSize: "13px", outline: "none",
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = "var(--color-interactive-accent)"}
                        onBlur={(e) => e.currentTarget.style.borderColor = "var(--color-border-default)"}
                      />
                    </form>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ================== DISCUSSÃO ================== */}
        {abaAtiva === "discussao" && (
          <div style={{
            flex: 1, backgroundColor: "var(--color-background-secondary)",
            border: "1px solid var(--color-border-default)", borderRadius: "8px",
            display: "flex", flexDirection: "column", overflow: "hidden"
          }}>
            <div style={{ flex: 1, padding: "24px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "16px" }}>
              {mensagens.length === 0 ? (
                <div style={{ margin: "auto", color: "var(--color-text-subtle)", textAlign: "center" }}>
                  <span className="material-symbols-outlined" style={{ fontSize: "48px", marginBottom: "8px", opacity: 0.5 }}>forum</span>
                  <p>Início do chat da equipe. Envie a primeira mensagem!</p>
                </div>
              ) : (
                mensagens.map(msg => {
                  const isMe = msg.autorId === user?.uid;
                  return (
                    <div key={msg.id} style={{ display: "flex", flexDirection: "column", alignItems: isMe ? "flex-end" : "flex-start" }}>
                      <span style={{ fontSize: "11px", color: "var(--color-text-subtle)", marginBottom: "4px", padding: "0 4px" }}>
                        {isMe ? "Você" : msg.autorNome}
                      </span>
                      <div style={{
                        backgroundColor: isMe ? "var(--color-interactive-accent)" : "var(--color-background-primary)",
                        color: isMe ? "#fff" : "var(--color-text-default)",
                        padding: "12px 16px", borderRadius: "12px",
                        borderBottomRightRadius: isMe ? "4px" : "12px",
                        borderBottomLeftRadius: isMe ? "12px" : "4px",
                        maxWidth: "80%", fontSize: "14px", lineHeight: 1.5,
                        border: isMe ? "none" : "1px solid var(--color-border-default)"
                      }}>
                        {msg.texto}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>
            <div style={{ padding: "16px", borderTop: "1px solid var(--color-border-default)", backgroundColor: "var(--color-background-primary)" }}>
              <form onSubmit={handleSendMsg} style={{ display: "flex", gap: "12px" }}>
                <input
                  type="text"
                  value={novaMensagem}
                  onChange={(e) => setNovaMensagem(e.target.value)}
                  placeholder="Digite sua mensagem..."
                  style={{
                    flex: 1, padding: "14px 16px", borderRadius: "99px",
                    backgroundColor: "var(--color-background-secondary)", border: "1px solid var(--color-border-default)",
                    color: "var(--color-text-default)", fontSize: "14px", outline: "none",
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = "var(--color-interactive-accent)"}
                  onBlur={(e) => e.currentTarget.style.borderColor = "var(--color-border-default)"}
                />
                <button
                  type="submit"
                  disabled={!novaMensagem.trim()}
                  style={{
                    width: "48px", height: "48px", borderRadius: "50%",
                    backgroundColor: novaMensagem.trim() ? "var(--color-interactive-accent)" : "var(--color-border-default)",
                    color: "#fff", border: "none", cursor: novaMensagem.trim() ? "pointer" : "not-allowed",
                    display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s"
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: "20px" }}>send</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ================== PLANEJAMENTO ================== */}
        {abaAtiva === "planejamento" && (
          <div style={{
            backgroundColor: "var(--color-background-secondary)",
            border: "1px solid var(--color-border-default)", borderRadius: "8px",
            padding: "32px", overflowY: "auto"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
              <div>
                <h2 style={{ fontFamily: "var(--font-family-heading)", fontSize: "20px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "4px" }}>Matriz 5W2H</h2>
                <p style={{ color: "var(--color-text-subtle)", fontSize: "14px" }}>Alinhamento estratégico do projeto.</p>
              </div>
              <button
                onClick={handleSavePlan}
                disabled={salvandoPlan}
                style={{
                  padding: "10px 24px", backgroundColor: "var(--color-interactive-accent)",
                  color: "#fff", border: "none", borderRadius: "6px",
                  fontSize: "14px", fontWeight: 600, cursor: salvandoPlan ? "not-allowed" : "pointer",
                  opacity: salvandoPlan ? 0.7 : 1, transition: "all 0.2s"
                }}
              >
                {salvandoPlan ? "Salvando..." : "Salvar Matriz"}
              </button>
            </div>

            {msgPlanSucesso && (
              <div style={{ backgroundColor: "rgba(0,191,165,0.1)", border: "1px solid var(--color-feedback-success)", borderRadius: "6px", padding: "12px", marginBottom: "24px", color: "var(--color-feedback-success)", fontSize: "14px", fontWeight: 600 }}>
                ✓ {msgPlanSucesso}
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "24px" }}>
              {[
                { id: "what", label: "What (O que será feito?)", placeholder: "Descrição da ação principal..." },
                { id: "why", label: "Why (Por que será feito?)", placeholder: "Justificativa ou objetivo..." },
                { id: "where", label: "Where (Onde será feito?)", placeholder: "Local ou plataforma..." },
                { id: "when", label: "When (Quando será feito?)", placeholder: "Prazos e cronograma..." },
                { id: "who", label: "Who (Quem fará?)", placeholder: "Responsáveis..." },
                { id: "how", label: "How (Como será feito?)", placeholder: "Método ou processo..." },
                { id: "howMuch", label: "How Much (Quanto custará?)", placeholder: "Custos envolvidos (tempo/dinheiro)..." },
              ].map(field => (
                <div key={field.id} style={{ gridColumn: field.id === "howMuch" && !isMobile ? "1 / -1" : "auto" }}>
                  <label style={{ display: "block", color: "var(--color-text-subtle)", fontSize: "14px", marginBottom: "8px", fontWeight: 600 }}>{field.label}</label>
                  <textarea
                    value={planejamento[field.id]}
                    onChange={(e) => setPlanejamento(prev => ({ ...prev, [field.id]: e.target.value }))}
                    placeholder={field.placeholder}
                    rows={4}
                    style={{
                      width: "100%", padding: "14px", borderRadius: "6px",
                      backgroundColor: "var(--color-background-primary)", border: "1px solid var(--color-border-default)",
                      color: "var(--color-text-default)", fontSize: "14px", outline: "none", resize: "vertical",
                      fontFamily: "var(--font-family-base)", boxSizing: "border-box"
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = "var(--color-interactive-accent)"}
                    onBlur={(e) => e.currentTarget.style.borderColor = "var(--color-border-default)"}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
