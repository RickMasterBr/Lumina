"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import { db, auth } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import useMobile from "@/hooks/useMobile";

const TABS = [
  { id: "perfil", label: "Editar Perfil", icon: "person" },
  { id: "seguranca", label: "Segurança", icon: "lock" },
  { id: "notificacoes", label: "Notificações", icon: "notifications" },
  { id: "acessibilidade", label: "Acessibilidade", icon: "accessibility" },
];

export default function ConfiguracoesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const isMobile = useMobile();
  const [aba, setAba] = useState("perfil");
  const [perfil, setPerfil] = useState(null);
  const [carregando, setCarregando] = useState(true);

  // Editar Perfil states
  const [nome, setNome] = useState("");
  const [bio, setBio] = useState("");
  const [titulo, setTitulo] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [msgSucesso, setMsgSucesso] = useState("");

  // Segurança states
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarNovaSenha, setConfirmarNovaSenha] = useState("");
  const [erroSenha, setErroSenha] = useState("");
  const [sucessoSenha, setSucessoSenha] = useState("");

  // Notificações states
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifProjetos, setNotifProjetos] = useState(true);
  const [notifMentoria, setNotifMentoria] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function load() {
      try {
        const snap = await getDoc(doc(db, "usuarios", user.uid));
        if (snap.exists()) {
          const d = snap.data();
          setPerfil(d);
          setNome(d.nome || "");
          setBio(d.bio || "");
          setTitulo(d.titulo || "");
          setNotifEmail(d.notifEmail !== false);
          setNotifProjetos(d.notifProjetos !== false);
          setNotifMentoria(d.notifMentoria !== false);
        }
      } catch (err) { console.error(err); }
      finally { setCarregando(false); }
    }
    load();
  }, [user]);

  const handleSalvarPerfil = async () => {
    if (!user) return;
    setSalvando(true);
    setMsgSucesso("");
    try {
      await updateDoc(doc(db, "usuarios", user.uid), { nome, bio, titulo });
      setMsgSucesso("Perfil atualizado com sucesso!");
      setTimeout(() => setMsgSucesso(""), 3000);
    } catch (err) { console.error(err); }
    finally { setSalvando(false); }
  };

  const handleAlterarSenha = async () => {
    setErroSenha(""); setSucessoSenha("");
    if (novaSenha.length < 6) { setErroSenha("A nova senha deve ter pelo menos 6 caracteres."); return; }
    if (novaSenha !== confirmarNovaSenha) { setErroSenha("As senhas não coincidem."); return; }
    try {
      const credential = EmailAuthProvider.credential(user.email, senhaAtual);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updatePassword(auth.currentUser, novaSenha);
      setSucessoSenha("Senha alterada com sucesso!");
      setSenhaAtual(""); setNovaSenha(""); setConfirmarNovaSenha("");
      setTimeout(() => setSucessoSenha(""), 3000);
    } catch { setErroSenha("Senha atual incorreta ou erro de autenticação."); }
  };

  const handleSalvarNotificacoes = async () => {
    if (!user) return;
    setSalvando(true);
    try {
      await updateDoc(doc(db, "usuarios", user.uid), { notifEmail, notifProjetos, notifMentoria });
      setMsgSucesso("Preferências salvas!");
      setTimeout(() => setMsgSucesso(""), 3000);
    } catch (err) { console.error(err); }
    finally { setSalvando(false); }
  };

  const inputStyle = {
    width: "100%", padding: "12px 16px",
    backgroundColor: "var(--color-background-primary)",
    border: "1px solid var(--color-border-default)", borderRadius: "6px",
    color: "var(--color-text-default)", fontSize: "15px", outline: "none",
    boxSizing: "border-box", transition: "border-color 0.2s",
  };

  if (carregando) return <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}><div className="spinner" /></div>;

  return (
    <div style={{ width: "100%", paddingBottom: "64px" }}>
      <h1 style={{
        fontFamily: "var(--font-family-heading)", fontSize: "32px",
        fontWeight: 700, color: "var(--color-text-default)",
        letterSpacing: "-0.02em", marginBottom: "32px"
      }}>
        Configurações
      </h1>

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "220px 1fr", gap: "32px" }}>
        {/* Tabs laterais */}
        <nav style={{ display: "flex", flexDirection: isMobile ? "row" : "column", gap: "4px", overflowX: isMobile ? "auto" : "visible" }}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setAba(tab.id); setMsgSucesso(""); }}
              style={{
                display: "flex", alignItems: "center", gap: "12px",
                padding: "12px 16px", borderRadius: "6px",
                border: "none", cursor: "pointer", textAlign: "left",
                fontSize: "14px", fontWeight: aba === tab.id ? 600 : 500,
                fontFamily: "var(--font-family-base)",
                color: aba === tab.id ? "var(--color-text-default)" : "var(--color-text-subtle)",
                backgroundColor: aba === tab.id ? "var(--color-background-tertiary)" : "transparent",
                borderLeft: !isMobile ? `3px solid ${aba === tab.id ? "var(--color-interactive-accent)" : "transparent"}` : "none",
                transition: "all 0.15s", whiteSpace: "nowrap",
              }}
              onMouseEnter={(e) => { if (aba !== tab.id) { e.currentTarget.style.backgroundColor = "var(--color-background-tertiary)"; e.currentTarget.style.color = "var(--color-text-default)"; }}}
              onMouseLeave={(e) => { if (aba !== tab.id) { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = "var(--color-text-subtle)"; }}}
            >
              <span className="material-symbols-outlined" style={{ fontSize: "20px", fontVariationSettings: aba === tab.id ? "'FILL' 1" : "'FILL' 0" }}>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Conteúdo da aba */}
        <div style={{
          backgroundColor: "var(--color-background-secondary)",
          border: "1px solid var(--color-border-default)", borderRadius: "6px",
          padding: "32px"
        }}>
          {/* Mensagem de sucesso */}
          {msgSucesso && (
            <div style={{ backgroundColor: "rgba(0,191,165,0.1)", border: "1px solid var(--color-feedback-success)", borderRadius: "6px", padding: "12px 16px", marginBottom: "24px", color: "var(--color-feedback-success)", fontSize: "14px", fontWeight: 600 }}>
              ✓ {msgSucesso}
            </div>
          )}

          {/* ========= EDITAR PERFIL ========= */}
          {aba === "perfil" && (
            <>
              <h2 style={{ fontFamily: "var(--font-family-heading)", fontSize: "22px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "24px" }}>Editar Perfil</h2>

              {/* Avatar */}
              <div style={{ display: "flex", alignItems: "center", gap: "20px", marginBottom: "32px" }}>
                <div style={{
                  width: "72px", height: "72px", borderRadius: "50%",
                  backgroundColor: "var(--color-interactive-accent)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "#fff", fontWeight: 700, fontSize: "28px", flexShrink: 0,
                }}>
                  {nome?.[0]?.toUpperCase() || "U"}
                </div>
                <div>
                  <p style={{ color: "var(--color-text-default)", fontWeight: 600, fontSize: "16px" }}>{nome || "Seu Nome"}</p>
                  <p style={{ color: "var(--color-text-subtle)", fontSize: "13px" }}>{user?.email}</p>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                {[
                  { label: "Nome Completo", value: nome, onChange: setNome, placeholder: "Seu nome..." },
                  { label: "Título Profissional", value: titulo, onChange: setTitulo, placeholder: "Ex: Designer de Produto | Lúmina" },
                ].map(({ label, value, onChange, placeholder }) => (
                  <div key={label}>
                    <label style={{ display: "block", color: "var(--color-text-subtle)", fontSize: "14px", marginBottom: "6px", fontWeight: 500 }}>{label}</label>
                    <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} style={inputStyle}
                      onFocus={(e) => e.currentTarget.style.borderColor = "var(--color-interactive-accent)"}
                      onBlur={(e) => e.currentTarget.style.borderColor = "var(--color-border-default)"}
                    />
                  </div>
                ))}
                <div>
                  <label style={{ display: "block", color: "var(--color-text-subtle)", fontSize: "14px", marginBottom: "6px", fontWeight: 500 }}>Biografia</label>
                  <textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Conte sobre você..."
                    rows={4}
                    style={{ ...inputStyle, resize: "vertical", fontFamily: "var(--font-family-base)" }}
                    onFocus={(e) => e.currentTarget.style.borderColor = "var(--color-interactive-accent)"}
                    onBlur={(e) => e.currentTarget.style.borderColor = "var(--color-border-default)"}
                  />
                </div>
              </div>

              <div style={{ marginTop: "24px", display: "flex", justifyContent: "flex-end" }}>
                <button onClick={handleSalvarPerfil} disabled={salvando} style={{
                  padding: "12px 28px", backgroundColor: "var(--color-interactive-accent)",
                  color: "#fff", border: "none", borderRadius: "6px",
                  fontSize: "14px", fontWeight: 600, cursor: salvando ? "not-allowed" : "pointer",
                  opacity: salvando ? 0.7 : 1, transition: "opacity 0.2s"
                }}>
                  {salvando ? "Salvando..." : "Salvar Alterações"}
                </button>
              </div>
            </>
          )}

          {/* ========= SEGURANÇA ========= */}
          {aba === "seguranca" && (
            <>
              <h2 style={{ fontFamily: "var(--font-family-heading)", fontSize: "22px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "24px" }}>Segurança da Conta</h2>

              {erroSenha && <div style={{ backgroundColor: "rgba(244,67,54,0.15)", border: "1px solid var(--color-feedback-error)", borderRadius: "6px", padding: "12px", marginBottom: "16px", color: "var(--color-feedback-error)", fontSize: "14px" }}>{erroSenha}</div>}
              {sucessoSenha && <div style={{ backgroundColor: "rgba(0,191,165,0.1)", border: "1px solid var(--color-feedback-success)", borderRadius: "6px", padding: "12px", marginBottom: "16px", color: "var(--color-feedback-success)", fontSize: "14px", fontWeight: 600 }}>✓ {sucessoSenha}</div>}

              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                {[
                  { label: "Senha Atual", value: senhaAtual, onChange: setSenhaAtual },
                  { label: "Nova Senha", value: novaSenha, onChange: setNovaSenha },
                  { label: "Confirmar Nova Senha", value: confirmarNovaSenha, onChange: setConfirmarNovaSenha },
                ].map(({ label, value, onChange }) => (
                  <div key={label}>
                    <label style={{ display: "block", color: "var(--color-text-subtle)", fontSize: "14px", marginBottom: "6px", fontWeight: 500 }}>{label}</label>
                    <input type="password" value={value} onChange={(e) => onChange(e.target.value)} placeholder="••••••••" style={inputStyle}
                      onFocus={(e) => e.currentTarget.style.borderColor = "var(--color-interactive-accent)"}
                      onBlur={(e) => e.currentTarget.style.borderColor = "var(--color-border-default)"}
                    />
                  </div>
                ))}
              </div>

              <div style={{ marginTop: "24px", display: "flex", justifyContent: "flex-end" }}>
                <button onClick={handleAlterarSenha} style={{
                  padding: "12px 28px", backgroundColor: "var(--color-interactive-accent)",
                  color: "#fff", border: "none", borderRadius: "6px",
                  fontSize: "14px", fontWeight: 600, cursor: "pointer", transition: "opacity 0.2s"
                }}>Alterar Senha</button>
              </div>
            </>
          )}

          {/* ========= NOTIFICAÇÕES ========= */}
          {aba === "notificacoes" && (
            <>
              <h2 style={{ fontFamily: "var(--font-family-heading)", fontSize: "22px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "24px" }}>Notificações</h2>

              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {[
                  { label: "Notificações por Email", desc: "Receber atualizações e novidades por email", value: notifEmail, onChange: setNotifEmail },
                  { label: "Atualizações de Projetos", desc: "Ser notificado sobre status de candidaturas e projetos", value: notifProjetos, onChange: setNotifProjetos },
                  { label: "Sessões de Mentoria", desc: "Lembretes de sessões agendadas com mentores", value: notifMentoria, onChange: setNotifMentoria },
                ].map(({ label, desc, value, onChange }) => (
                  <div key={label} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "16px", backgroundColor: "var(--color-background-primary)",
                    borderRadius: "6px", border: "1px solid var(--color-border-default)"
                  }}>
                    <div>
                      <p style={{ color: "var(--color-text-default)", fontSize: "15px", fontWeight: 600, marginBottom: "2px" }}>{label}</p>
                      <p style={{ color: "var(--color-text-subtle)", fontSize: "13px" }}>{desc}</p>
                    </div>
                    <button onClick={() => onChange(!value)} style={{
                      width: "48px", height: "26px", borderRadius: "99px", border: "none", cursor: "pointer",
                      backgroundColor: value ? "var(--color-interactive-accent)" : "var(--color-border-default)",
                      position: "relative", transition: "background-color 0.2s", flexShrink: 0,
                    }}>
                      <div style={{
                        width: "20px", height: "20px", borderRadius: "50%", backgroundColor: "#fff",
                        position: "absolute", top: "3px",
                        left: value ? "25px" : "3px", transition: "left 0.2s",
                      }} />
                    </button>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: "24px", display: "flex", justifyContent: "flex-end" }}>
                <button onClick={handleSalvarNotificacoes} disabled={salvando} style={{
                  padding: "12px 28px", backgroundColor: "var(--color-interactive-accent)",
                  color: "#fff", border: "none", borderRadius: "6px",
                  fontSize: "14px", fontWeight: 600, cursor: salvando ? "not-allowed" : "pointer",
                  opacity: salvando ? 0.7 : 1,
                }}>{salvando ? "Salvando..." : "Salvar Preferências"}</button>
              </div>
            </>
          )}

          {/* ========= ACESSIBILIDADE ========= */}
          {aba === "acessibilidade" && (
            <>
              <h2 style={{ fontFamily: "var(--font-family-heading)", fontSize: "22px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "24px" }}>Acessibilidade</h2>
              <p style={{ color: "var(--color-text-subtle)", fontSize: "15px", lineHeight: 1.6, marginBottom: "24px" }}>
                Personalize a experiência visual da plataforma de acordo com suas necessidades.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {[
                  { label: "Modo de Alto Contraste", desc: "Aumenta o contraste entre textos e fundos", icon: "contrast" },
                  { label: "Reduzir Movimentos", desc: "Desativa animações e transições", icon: "animation" },
                  { label: "Texto Grande", desc: "Aumenta o tamanho base da fonte em 20%", icon: "text_increase" },
                ].map(({ label, desc, icon }) => (
                  <div key={label} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "16px", backgroundColor: "var(--color-background-primary)",
                    borderRadius: "6px", border: "1px solid var(--color-border-default)"
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                      <span className="material-symbols-outlined" style={{ fontSize: "22px", color: "var(--color-interactive-accent)" }}>{icon}</span>
                      <div>
                        <p style={{ color: "var(--color-text-default)", fontSize: "15px", fontWeight: 600, marginBottom: "2px" }}>{label}</p>
                        <p style={{ color: "var(--color-text-subtle)", fontSize: "13px" }}>{desc}</p>
                      </div>
                    </div>
                    <span style={{ color: "var(--color-text-subtle)", fontSize: "13px", fontStyle: "italic" }}>Em breve</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
