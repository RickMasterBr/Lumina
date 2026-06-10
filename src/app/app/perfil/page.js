"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, getDoc, updateDoc, collectionGroup, query, where, getDocs } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { db, auth } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import useMobile from "@/hooks/useMobile";

const CAND_STATUS = {
  pendente: { label: "Pendente", bg: "rgba(255,193,7,0.15)", color: "var(--color-feedback-warning)" },
  aceito: { label: "Aceito", bg: "rgba(0,191,165,0.15)", color: "var(--color-feedback-success)" },
  rejeitado: { label: "Rejeitado", bg: "rgba(255,255,255,0.08)", color: "var(--color-text-subtle)" },
};

export default function PerfilPage() {
  const { user } = useAuth();
  const router = useRouter();
  const isMobile = useMobile();

  const [perfil, setPerfil] = useState(null);
  const [editando, setEditando] = useState(false);
  const [salvando, setSalvando] = useState(false);

  // Edit states
  const [nome, setNome] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState([]);
  const [novaSkill, setNovaSkill] = useState("");

  // Data states
  const [cursosProgresso, setCursosProgresso] = useState([]);
  const [carregandoCursos, setCarregandoCursos] = useState(true);
  
  const [candidaturas, setCandidaturas] = useState([]);
  const [projetos, setProjetos] = useState({});
  const [carregandoCandidaturas, setCarregandoCandidaturas] = useState(true);

  const initial = perfil?.nome?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "U";

  // Carregar Perfil & Cursos (com Progresso)
  useEffect(() => {
    if (!user) return;
    async function carregarPerfilECursos() {
      try {
        const snap = await getDoc(doc(db, "usuarios", user.uid));
        if (!snap.exists()) { setCarregandoCursos(false); return; }
        
        const d = snap.data();
        setPerfil(d);
        setNome(d.nome || "");
        setBio(d.bio || "");
        setSkills(d.skills || []);

        const ids = d.cursosMatriculados || [];
        if (!ids.length) { setCarregandoCursos(false); return; }

        const [cursosSnaps, progressoSnaps] = await Promise.all([
          Promise.all(ids.map((id) => getDoc(doc(db, "cursos", id)))),
          Promise.all(ids.map((id) => getDoc(doc(db, "usuarios", user.uid, "progresso", id)))),
        ]);

        const emProgresso = [];
        cursosSnaps.forEach((cursoSnap, i) => {
          if (!cursoSnap.exists()) return;
          const curso = { id: cursoSnap.id, ...cursoSnap.data() };
          const totalAulas = (curso.aulas || []).length;
          
          const progressoSnap = progressoSnaps[i];
          const aulasAssistidas = progressoSnap.exists()
            ? (progressoSnap.data().aulasAssistidas || []).length
            : 0;

          const pct = totalAulas > 0 ? Math.round((aulasAssistidas / totalAulas) * 100) : 0;
          emProgresso.push({ ...curso, aulasAssistidas, totalAulas, pct });
        });

        // Ordena para mostrar os mais avançados ou recém assistidos
        emProgresso.sort((a, b) => b.pct - a.pct);
        setCursosProgresso(emProgresso);
      } catch (err) {
        console.error(err);
      } finally {
        setCarregandoCursos(false);
      }
    }
    carregarPerfilECursos();
  }, [user]);

  // Carregar Candidaturas
  useEffect(() => {
    if (!user) return;
    async function carregarCandidaturas() {
      try {
        const q = query(collectionGroup(db, "candidaturas"), where("userId", "==", user.uid));
        const snap = await getDocs(q);
        const cands = snap.docs.map((d) => ({
          id: d.id,
          projetoId: d.ref.parent.parent.id,
          ...d.data(),
        }));
        setCandidaturas(cands);

        const idsUnicos = [...new Set(cands.map((c) => c.projetoId))];
        const projetosMap = {};
        await Promise.all(
          idsUnicos.map(async (pid) => {
            const pSnap = await getDoc(doc(db, "projetos", pid));
            if (pSnap.exists()) projetosMap[pid] = pSnap.data().titulo || pid;
          })
        );
        setProjetos(projetosMap);
      } catch {
        setCandidaturas([]);
      } finally {
        setCarregandoCandidaturas(false);
      }
    }
    carregarCandidaturas();
  }, [user]);

  const handleSalvar = async () => {
    if (!user) return;
    setSalvando(true);
    await updateDoc(doc(db, "usuarios", user.uid), { nome, bio, skills });
    setPerfil((p) => ({ ...p, nome, bio, skills }));
    setEditando(false);
    setSalvando(false);
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    const val = novaSkill.trim();
    if (val && !skills.includes(val)) {
      setSkills([...skills, val]);
    }
    setNovaSkill("");
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const totalAulasAssistidas = cursosProgresso.reduce((acc, c) => acc + c.aulasAssistidas, 0);
  const cursosCompletados = cursosProgresso.filter(c => c.pct === 100).length;

  return (
    <div style={{ width: "100%", paddingBottom: "64px" }}>
      
      {/* 1. Header Section (Bento Box) */}
      <section style={{
        display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "center" : "flex-start",
        gap: "32px", backgroundColor: "var(--color-background-secondary)", padding: "32px",
        borderRadius: "6px", border: "1px solid var(--color-border-default)", marginBottom: "32px",
        position: "relative",
      }}>
        {/* Avatar */}
        <div style={{
          width: "128px", height: "128px", borderRadius: "50%", flexShrink: 0,
          border: "4px solid var(--color-background-primary)", backgroundColor: "var(--color-interactive-accent)",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: "48px", fontWeight: 700, color: "#fff",
          boxShadow: "0 10px 25px rgba(0,0,0,0.5)", position: "relative", overflow: "hidden"
        }}>
          {initial}
          <div style={{ position: "absolute", inset: 0, border: "1px solid rgba(255,255,255,0.1)", borderRadius: "50%" }} />
        </div>

        {/* Info */}
        <div style={{ flex: 1, textAlign: isMobile ? "center" : "left", width: "100%" }}>
          {editando ? (
            <input 
              value={nome} onChange={(e) => setNome(e.target.value)}
              placeholder="Seu nome completo"
              style={{
                width: "100%", maxWidth: "400px", padding: "10px 16px", marginBottom: "12px", backgroundColor: "var(--color-background-primary)",
                border: "1px solid var(--color-interactive-accent)", borderRadius: "8px", color: "var(--color-text-default)",
                fontSize: "24px", fontWeight: 700, outline: "none", fontFamily: "var(--font-family-heading)"
              }}
            />
          ) : (
            <h1 style={{ fontFamily: "var(--font-family-heading)", fontSize: "32px", fontWeight: 700, color: "var(--color-text-default)", lineHeight: 1.2, letterSpacing: "-0.01em", marginBottom: "8px" }}>
              {perfil?.nome || "Usuário"}
            </h1>
          )}
          
          {editando ? (
            <textarea
              value={bio} onChange={(e) => setBio(e.target.value)}
              placeholder="Escreva uma breve bio (ex: UX Designer apaixonado por interfaces...)" rows={3}
              style={{
                width: "100%", maxWidth: "600px", padding: "12px 16px", marginBottom: "16px", backgroundColor: "var(--color-background-primary)",
                border: "1px solid var(--color-interactive-accent)", borderRadius: "8px", color: "var(--color-text-default)",
                fontSize: "16px", outline: "none", resize: "vertical"
              }}
            />
          ) : (
            <p style={{ fontSize: "16px", lineHeight: 1.6, color: "var(--color-text-subtle)", maxWidth: "600px", marginBottom: "16px" }}>
              {perfil?.bio || "Nenhuma biografia adicionada. Edite seu perfil para contar mais sobre você!"}
            </p>
          )}

          {/* Skills / Tags */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: isMobile ? "center" : "flex-start" }}>
            {skills.map((s, i) => (
              <span key={i} style={{
                padding: "4px 12px", backgroundColor: "rgba(124,58,237,0.1)", color: "var(--color-interactive-accent)",
                borderRadius: "99px", fontSize: "12px", fontWeight: 600, letterSpacing: "0.05em",
                display: "flex", alignItems: "center", gap: editando ? "6px" : "0"
              }}>
                {s}
                {editando && (
                  <span onClick={() => handleRemoveSkill(s)} className="material-symbols-outlined" style={{ fontSize: "14px", cursor: "pointer" }}>close</span>
                )}
              </span>
            ))}
            
            {editando && (
              <form onSubmit={handleAddSkill} style={{ display: "flex", gap: "6px" }}>
                <input 
                  value={novaSkill} onChange={(e) => setNovaSkill(e.target.value)} placeholder="Nova skill..."
                  style={{ padding: "4px 12px", borderRadius: "99px", border: "1px dashed var(--color-interactive-accent)", backgroundColor: "transparent", color: "var(--color-text-default)", fontSize: "12px", outline: "none", width: "120px" }}
                />
                <button type="submit" style={{ background: "none", border: "none", color: "var(--color-interactive-accent)", cursor: "pointer", display: "flex", alignItems: "center" }}>
                  <span className="material-symbols-outlined" style={{ fontSize: "20px", fontVariationSettings: "'FILL' 1" }}>add_circle</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ flexShrink: 0, display: "flex", gap: "12px", marginTop: isMobile ? "24px" : "0" }}>
          {editando ? (
            <>
              <button onClick={() => setEditando(false)} style={{ padding: "10px 20px", backgroundColor: "transparent", border: "1px solid var(--color-border-default)", color: "var(--color-text-default)", borderRadius: "8px", fontSize: "14px", fontWeight: 600, cursor: "pointer" }}>Cancelar</button>
              <button onClick={handleSalvar} disabled={salvando} style={{ padding: "10px 20px", backgroundColor: "var(--color-interactive-accent)", border: "none", color: "#fff", borderRadius: "8px", fontSize: "14px", fontWeight: 600, cursor: "pointer" }}>{salvando ? "Salvando..." : "Salvar Perfil"}</button>
            </>
          ) : (
            <>
              <button onClick={() => setEditando(true)} style={{ padding: "10px 20px", backgroundColor: "var(--color-interactive-accent)", border: "none", color: "#fff", borderRadius: "8px", fontSize: "14px", fontWeight: 600, cursor: "pointer", transition: "opacity 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.opacity = "0.9"} onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}>Edit Profile</button>
              <button onClick={handleLogout} style={{ padding: "10px", backgroundColor: "transparent", border: "1px solid var(--color-border-default)", color: "var(--color-feedback-error)", borderRadius: "8px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "background-color 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "rgba(239, 68, 68, 0.1)"} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"} title="Sair da conta">
                <span className="material-symbols-outlined">logout</span>
              </button>
            </>
          )}
        </div>
      </section>

      {/* 2. Statistics Grid */}
      <section style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: "24px", marginBottom: "32px" }}>
        {[
          { label: "Horas de Estudo", value: `${totalAulasAssistidas * 2}h`, icon: "schedule" },
          { label: "Cursos Completados", value: cursosCompletados, icon: "menu_book" },
          { label: "Certificados", value: cursosCompletados, icon: "workspace_premium" },
        ].map((stat, i) => (
          <div key={i} style={{ backgroundColor: "var(--color-background-secondary)", padding: "24px", borderRadius: "6px", border: "1px solid var(--color-border-default)", display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ width: "48px", height: "48px", backgroundColor: "rgba(124,58,237,0.1)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-interactive-accent)" }}>
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>{stat.icon}</span>
            </div>
            <div>
              <p style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-text-subtle)", fontWeight: 600, marginBottom: "4px" }}>{stat.label}</p>
              <p style={{ fontSize: "32px", fontWeight: 700, fontFamily: "var(--font-family-heading)", color: "var(--color-text-default)", lineHeight: 1.2 }}>{stat.value}</p>
            </div>
          </div>
        ))}
      </section>

      {/* 3. Progress & Achievements Grid */}
      <section style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "2fr 1fr", gap: "32px" }}>
        
        {/* Lado Esquerdo: Progresso */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div>
            <h2 style={{ fontSize: "24px", fontWeight: 700, fontFamily: "var(--font-family-heading)", color: "var(--color-text-default)", marginBottom: "16px", paddingBottom: "12px", borderBottom: "1px solid var(--color-border-default)" }}>Current Progress</h2>
            
            {carregandoCursos ? (
              <div className="spinner" style={{ margin: "20px auto" }} />
            ) : cursosProgresso.length === 0 ? (
              <p style={{ color: "var(--color-text-subtle)", marginTop: "12px" }}>Você ainda não começou nenhum curso.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {cursosProgresso.map(curso => (
                  <div key={curso.id} style={{ backgroundColor: "var(--color-background-secondary)", padding: "24px", borderRadius: "6px", border: "1px solid var(--color-border-default)", transition: "border-color 0.2s", cursor: "pointer" }} onClick={() => router.push(`/app/assistir?cursoId=${curso.id}`)} onMouseEnter={(e) => e.currentTarget.style.borderColor = "var(--color-interactive-accent)"} onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--color-border-default)"}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "16px" }}>
                      <div>
                        <h3 style={{ fontSize: "18px", fontWeight: 600, color: "var(--color-text-default)", marginBottom: "4px" }}>{curso.titulo}</h3>
                        <p style={{ fontSize: "14px", color: "var(--color-text-subtle)" }}>{curso.aulasAssistidas} de {curso.totalAulas} aulas concluídas</p>
                      </div>
                      <span style={{ fontSize: "14px", fontWeight: 600, color: "var(--color-interactive-accent)" }}>{curso.pct}%</span>
                    </div>
                    <div style={{ height: "8px", width: "100%", backgroundColor: "rgba(255,255,255,0.05)", borderRadius: "99px", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${curso.pct}%`, background: "linear-gradient(90deg, #6d3bd7 0%, #a078ff 100%)", borderRadius: "99px", transition: "width 0.5s ease" }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 style={{ fontSize: "24px", fontWeight: 700, fontFamily: "var(--font-family-heading)", color: "var(--color-text-default)", marginBottom: "16px", paddingBottom: "12px", borderBottom: "1px solid var(--color-border-default)", marginTop: "16px" }}>Minhas Candidaturas</h2>
            {carregandoCandidaturas ? (
              <div className="spinner" style={{ margin: "20px auto" }} />
            ) : candidaturas.length === 0 ? (
              <p style={{ color: "var(--color-text-subtle)", marginTop: "12px" }}>Nenhuma candidatura enviada aos projetos da Lúmina.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {candidaturas.map((cand) => {
                  const cs = CAND_STATUS[cand.status] || CAND_STATUS.pendente;
                  return (
                    <div key={cand.id} onClick={() => router.push(`/app/projetos/detalhes?id=${cand.projetoId}`)} style={{ backgroundColor: "var(--color-background-secondary)", border: "1px solid var(--color-border-default)", borderRadius: "6px", padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", cursor: "pointer", transition: "border-color 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.borderColor = "var(--color-interactive-accent)"} onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--color-border-default)"}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ color: "var(--color-text-default)", fontWeight: 600, fontSize: "15px", marginBottom: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{projetos[cand.projetoId] || "Projeto"}</p>
                        <p style={{ color: "var(--color-text-subtle)", fontSize: "13px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{cand.mensagem}</p>
                      </div>
                      <span style={{ fontSize: "12px", fontWeight: 600, padding: "4px 12px", borderRadius: "99px", backgroundColor: cs.bg, color: cs.color, whiteSpace: "nowrap" }}>{cs.label}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Lado Direito: Conquistas (Achievements) */}
        <div>
          <h2 style={{ fontSize: "24px", fontWeight: 700, fontFamily: "var(--font-family-heading)", color: "var(--color-text-default)", marginBottom: "16px", paddingBottom: "12px", borderBottom: "1px solid var(--color-border-default)" }}>Recent Achievements</h2>
          <div style={{ backgroundColor: "var(--color-background-secondary)", padding: "24px", borderRadius: "6px", border: "1px solid var(--color-border-default)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            
            {/* Ach 1 */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "16px", backgroundColor: "rgba(0,0,0,0.2)", borderRadius: "8px", textAlign: "center", gap: "12px", border: "1px solid rgba(255,255,255,0.03)" }}>
              <div style={{ width: "56px", height: "56px", backgroundColor: "rgba(245, 158, 11, 0.1)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "#fbbf24" }}>
                <span className="material-symbols-outlined" style={{ fontSize: "32px", fontVariationSettings: "'FILL' 1" }}>emoji_events</span>
              </div>
              <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--color-text-default)", lineHeight: 1.2 }}>Membro Lúmina</span>
            </div>

            {/* Ach 2 */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "16px", backgroundColor: "rgba(0,0,0,0.2)", borderRadius: "8px", textAlign: "center", gap: "12px", border: "1px solid rgba(255,255,255,0.03)", opacity: cursosCompletados > 0 ? 1 : 0.4 }}>
              <div style={{ width: "56px", height: "56px", backgroundColor: "rgba(16, 185, 129, 0.1)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "#34d399" }}>
                <span className="material-symbols-outlined" style={{ fontSize: "32px", fontVariationSettings: "'FILL' 1" }}>verified</span>
              </div>
              <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--color-text-default)", lineHeight: 1.2 }}>{cursosCompletados > 0 ? "Formado" : "Explorador"}</span>
            </div>

            {/* Ach 3 */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "16px", backgroundColor: "rgba(0,0,0,0.2)", borderRadius: "8px", textAlign: "center", gap: "12px", border: "1px solid rgba(255,255,255,0.03)", opacity: totalAulasAssistidas >= 10 ? 1 : 0.4 }}>
              <div style={{ width: "56px", height: "56px", backgroundColor: "rgba(59, 130, 246, 0.1)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "#60a5fa" }}>
                <span className="material-symbols-outlined" style={{ fontSize: "32px", fontVariationSettings: "'FILL' 1" }}>local_fire_department</span>
              </div>
              <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--color-text-default)", lineHeight: 1.2 }}>Focado (10+ Aulas)</span>
            </div>

            {/* Ach 4 */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "16px", backgroundColor: "rgba(0,0,0,0.2)", borderRadius: "8px", textAlign: "center", gap: "12px", border: "1px solid rgba(255,255,255,0.03)", opacity: skills.length > 0 ? 1 : 0.4 }}>
              <div style={{ width: "56px", height: "56px", backgroundColor: "rgba(244, 63, 94, 0.1)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "#fb7185" }}>
                <span className="material-symbols-outlined" style={{ fontSize: "32px", fontVariationSettings: "'FILL' 1" }}>palette</span>
              </div>
              <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--color-text-default)", lineHeight: 1.2 }}>Multi-skill</span>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
