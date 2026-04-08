import FundoAurora from "@/components/landing/efeitos/FundoAurora";
import Cabecalho from "@/components/landing/layout/Cabecalho";
import Rodape from "@/components/landing/layout/Rodape";
import InvolucroSecao from "@/components/landing/layout/InvolucroSecao";
import SecaoHeroi from "@/components/landing/secoes/SecaoHeroi";
import SecaoVitrine from "@/components/landing/secoes/SecaoVitrine";
import SecaoPropostaDeValor from "@/components/landing/secoes/SecaoPropostaDeValor";
import SecaoPilares from "@/components/landing/secoes/SecaoPilares";
import SecaoTrilhas from "@/components/landing/secoes/SecaoTrilhas";
import SecaoConectaConceitos from "@/components/landing/secoes/SecaoConectaConceitos";
import SecaoComoFunciona from "@/components/landing/secoes/SecaoComoFunciona";
import SecaoEcossistemaFerramentas from "@/components/landing/secoes/SecaoEcossistemaFerramentas";
import SecaoMontadorEstrategia from "@/components/landing/secoes/SecaoMontadorEstrategia";
import SecaoClientes from "@/components/landing/secoes/SecaoClientes";
import SecaoPodcast from "@/components/landing/secoes/SecaoPodcast";
import SecaoDemoInterativa from "@/components/landing/secoes/SecaoDemoInterativa";
import SecaoDepoimentos from "@/components/landing/secoes/SecaoDepoimentos";
import SecaoCtaFinal from "@/components/landing/secoes/SecaoCtaFinal";
import {
  DADOS_PILARES,
  TRILHAS_APRENDIZAGEM,
  PARES_CONCEITOS,
  DADOS_COMO_FUNCIONA,
  DADOS_ECOSSISTEMA_FERRAMENTAS,
  DADOS_CLIENTES,
  DADOS_PODCAST,
  DEPOIMENTOS,
  LINKS_NAVEGACAO,
} from "@/constants";

export default function Home() {
  return (
    <div
      style={{
        backgroundColor: "var(--fundo-escuro-principal)",
        color: "var(--texto-principal)",
        minHeight: "100vh",
      }}
    >
      <FundoAurora />
      <div className="min-h-screen flex flex-col">
        <Cabecalho textoLogo="Lúmina Lab" linksNavegacao={LINKS_NAVEGACAO} />
        <main className="grow relative z-10">
          <InvolucroSecao id="hero" semPreenchimento={true}>
            <SecaoHeroi
              titulo="Lúmina Lab: Inovação em Marketing Digital"
              subtitulo="Laboratório acadêmico de marketing digital e inovação, capacitando alunos e impulsionando microempreendedores através de soluções práticas e impacto social."
              textoCtaPrimario="Nossas Soluções"
              linkCtaPrimario="#aprendizagem"
              textoCtaSecundario="Conheça a Lúmina"
              linkCtaSecundario="#sobre-nos"
            />
          </InvolucroSecao>

          <InvolucroSecao id="showcase" className="pb-20 md:pb-28 pt-10 md:pt-16 section-bg-transparent-darker">
            <SecaoVitrine />
          </InvolucroSecao>

          <InvolucroSecao id="sobre-nos" className="section-bg-slate-transparent">
            <SecaoPropostaDeValor
              titulo="Conheça a Lúmina Lab"
              descricao="A Lúmina é um laboratório acadêmico de marketing digital e inovação do ecossistema Ânima Educação. Nossa missão é conectar estudantes a práticas de mercado, capacitando-os como agentes de mudança através da aplicação de conhecimentos em projetos reais que apoiam microempreendedores e geram impacto social."
              urlImagem="/images/logo-lumina.png"
              altImagem="Logo da Lúmina Lab"
            />
          </InvolucroSecao>

          <InvolucroSecao id="pilares" className="section-bg-transparent">
            <SecaoPilares titulo="Nossos Pilares em Ação" pilares={DADOS_PILARES} />
          </InvolucroSecao>

          <InvolucroSecao id="aprendizagem" className="section-bg-slate-transparent">
            <SecaoTrilhas titulo="Trilhas de Aprendizagem Lúmina" trilhas={TRILHAS_APRENDIZAGEM} />
          </InvolucroSecao>

          <InvolucroSecao id="desafio-lumina" className="section-bg-interactive">
            <SecaoConectaConceitos titulo="Desafio Lúmina: Conecte os Conceitos" pares={PARES_CONCEITOS} />
          </InvolucroSecao>

          <InvolucroSecao id="como-funciona" className="section-bg-transparent">
            <SecaoComoFunciona titulo="Nossa Metodologia de Trabalho" passos={DADOS_COMO_FUNCIONA} />
          </InvolucroSecao>

          <InvolucroSecao id="ferramentas" className="section-bg-slate-transparent">
            <SecaoEcossistemaFerramentas titulo="Ecossistema de Soluções e Ferramentas" ferramentas={DADOS_ECOSSISTEMA_FERRAMENTAS} />
          </InvolucroSecao>

          <InvolucroSecao id="estrategia-sim" className="section-bg-interactive">
            <SecaoMontadorEstrategia
              titulo="Monte Sua Estratégia Digital (Simulado)"
            />
          </InvolucroSecao>

          <InvolucroSecao id="clientes" className="section-bg-transparent">
            <SecaoClientes titulo="Projetos com Impacto Social" clientes={DADOS_CLIENTES} />
          </InvolucroSecao>

          <InvolucroSecao id="podcast" className="section-bg-transparent-darker">
            <SecaoPodcast dadosPodcast={DADOS_PODCAST} />
          </InvolucroSecao>

          <InvolucroSecao id="demo" className="section-bg-slate-transparent">
            <SecaoDemoInterativa
              titulo="Experimente a Lúmina Ao Vivo"
              descricao="Veja nossa tecnologia em ação. Este espaço simula um elemento interativo que poderia demonstrar um produto ou um recurso chave dinamicamente."
            />
          </InvolucroSecao>

          <InvolucroSecao id="depoimentos" className="section-bg-transparent">
            <SecaoDepoimentos titulo="Depoimentos que Inspiram" depoimentos={DEPOIMENTOS} />
          </InvolucroSecao>

          <InvolucroSecao id="contato" className="bg-linear-to-br from-dark-bg via-(--cor-primaria-usr)/10 to-dark-bg">
            <SecaoCtaFinal
              titulo="Pronto para Transformar Conhecimento em Impacto?"
              descricao="Junte-se à Lúmina Lab! Seja você um aluno buscando experiência prática, um microempreendedor precisando de apoio digital, ou um parceiro interessado em inovação social e educacional."
              textoCta="Entre em Contato"
              linkCta="#contato"
            />
          </InvolucroSecao>
        </main>
        <Rodape nomeEmpresa="Lúmina Lab" />
      </div>
    </div>
  );
}
