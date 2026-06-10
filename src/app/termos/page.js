import Link from "next/link";
import Rodape from "@/components/landing/layout/Rodape";
import Cabecalho from "@/components/landing/layout/Cabecalho";
import { LINKS_NAVEGACAO } from "@/constants";

export default function TermosPage() {
  return (
    <>
      <Cabecalho textoLogo="Lúmina Lab" linksNavegacao={LINKS_NAVEGACAO} />
      <main style={{
        minHeight: "100vh", backgroundColor: "var(--color-background-primary)",
        padding: "120px 24px 64px"
      }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <h1 style={{ fontFamily: "var(--font-family-heading)", fontSize: "36px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "16px" }}>
            Termos de Uso
          </h1>
          <p style={{ color: "var(--color-text-subtle)", marginBottom: "40px", fontSize: "14px" }}>
            Última atualização: 23 de Abril de 2026
          </p>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "32px", color: "var(--color-text-default)", lineHeight: 1.7 }}>
            <section>
              <h2 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "12px", color: "var(--color-interactive-accent)" }}>1. Aceitação dos Termos</h2>
              <p>Ao acessar e usar a plataforma Lúmina, você concorda em cumprir e ser regido por estes Termos de Uso. Se você não concordar com qualquer parte destes termos, não deverá usar nossa plataforma.</p>
            </section>
            
            <section>
              <h2 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "12px", color: "var(--color-interactive-accent)" }}>2. Uso da Plataforma</h2>
              <p>A Lúmina concede a você uma licença limitada, não exclusiva e intransferível para acessar e usar os conteúdos educacionais e recursos de mentoria/projetos para fins estritamente pessoais e não comerciais.</p>
            </section>

            <section>
              <h2 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "12px", color: "var(--color-interactive-accent)" }}>3. Conduta do Usuário</h2>
              <p>Você concorda em não:</p>
              <ul style={{ paddingLeft: "24px", marginTop: "12px" }}>
                <li style={{ marginBottom: "8px" }}>Compartilhar sua conta ou credenciais de acesso com terceiros;</li>
                <li style={{ marginBottom: "8px" }}>Copiar, distribuir ou modificar qualquer conteúdo da plataforma;</li>
                <li style={{ marginBottom: "8px" }}>Assediar, ameaçar ou ofender outros membros nos fóruns, chats ou mentorias;</li>
                <li style={{ marginBottom: "8px" }}>Enviar candidaturas falsas para projetos ou forjar habilidades.</li>
              </ul>
            </section>
          </div>
        </div>
      </main>
      <Rodape />
    </>
  );
}
