import Link from "next/link";
import Rodape from "@/components/landing/layout/Rodape";
import Cabecalho from "@/components/landing/layout/Cabecalho";
import { LINKS_NAVEGACAO } from "@/constants";

export default function PrivacidadePage() {
  return (
    <>
      <Cabecalho textoLogo="Lúmina Lab" linksNavegacao={LINKS_NAVEGACAO} />
      <main style={{
        minHeight: "100vh", backgroundColor: "var(--color-background-primary)",
        padding: "120px 24px 64px"
      }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <h1 style={{ fontFamily: "var(--font-family-heading)", fontSize: "36px", fontWeight: 700, color: "var(--color-text-default)", marginBottom: "16px" }}>
            Política de Privacidade
          </h1>
          <p style={{ color: "var(--color-text-subtle)", marginBottom: "40px", fontSize: "14px" }}>
            Última atualização: 23 de Abril de 2026
          </p>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "32px", color: "var(--color-text-default)", lineHeight: 1.7 }}>
            <section>
              <h2 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "12px", color: "var(--color-interactive-accent)" }}>1. Coleta de Dados</h2>
              <p>Coletamos informações que você nos fornece diretamente ao criar uma conta, como nome, e-mail e áreas de interesse. Também coletamos dados de uso automaticamente para melhorar a experiência na plataforma, incluindo seu progresso em cursos e candidaturas a projetos.</p>
            </section>
            
            <section>
              <h2 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "12px", color: "var(--color-interactive-accent)" }}>2. Uso das Informações</h2>
              <p>Utilizamos seus dados para:</p>
              <ul style={{ paddingLeft: "24px", marginTop: "12px" }}>
                <li style={{ marginBottom: "8px" }}>Personalizar sua trilha de aprendizado e recomendar projetos;</li>
                <li style={{ marginBottom: "8px" }}>Comunicar atualizações, eventos e alertas da sua conta;</li>
                <li style={{ marginBottom: "8px" }}>Gerar certificados de conclusão validados;</li>
                <li style={{ marginBottom: "8px" }}>Analisar métricas de impacto para melhoria do ecossistema.</li>
              </ul>
            </section>

            <section>
              <h2 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "12px", color: "var(--color-interactive-accent)" }}>3. Proteção e Compartilhamento</h2>
              <p>Seus dados são armazenados de forma segura utilizando as melhores práticas do mercado (infraestrutura Firebase/Google Cloud). Não vendemos suas informações para terceiros. Seus dados de perfil profissional podem ser compartilhados com clientes de projetos apenas quando você aplicar explicitamente para uma vaga.</p>
            </section>
          </div>
        </div>
      </main>
      <Rodape />
    </>
  );
}
