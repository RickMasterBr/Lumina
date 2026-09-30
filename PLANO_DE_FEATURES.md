# 📋 Plano de Features Pendentes — Lúmina Platform

**Data de Atualização:** 30 de Setembro de 2026  
**Status do Projeto:** Pós-Auditoria & Refatoração Mobile  
**Repositório:** Lúmina Platform (Next.js 16 + React 19 + Firebase)

---

## 🎯 1. Visão Geral

Este documento consolida o **plano de implementação de todas as features e melhorias pendentes** identificadas após a série de commits recentes (reestruturação do catálogo, nova área administrativa, responsividade mobile em landing e plataforma) e com base no relatório completo de auditoria do sistema (`AUDIT_REPORT.md`).

Várias funcionalidades foram implementadas visualmente ou em formato de protótipo/mock nos últimos commits, porém necessitam de finalização técnica, integração completa com o Firebase/APIs externas ou refinamento de regras de negócio.

---

## 🧭 2. Diagnóstico das Features por Módulo

### 2.1. 📚 Cursos & Aprendizado Contínuo (`/app/cursos`, `/app/assistir`, `/app/progresso`)

| Feature | Estado Atual | O Que Falta Fazer | Prioridade | Esforço Est. |
| :--- | :--- | :--- | :---: | :---: |
| **Paginação no Catálogo** | Botão "Carregar mais cursos" estático sem handler (`cursos/page.js` L339-357) | Implementar paginação incremental via Firestore utilizando `startAfter()` e `limit(12)`. | 🔴 Alta | 4h |
| **Histórico Real no Dashboard** | "Última aula: Modulo de Introdução" hardcoded (`dashboard/page.js` L171) | Buscar no documento de progresso a aula com timestamp de última visualização (`aulasAssistidas[aulaId].updatedAt`). | 🔴 Alta | 2h |
| **Simulador de Código Interativo** | Textarea estático e botão "Executar Código" sem ação (`assistir/page.js` L198-211) | Integrar sandbox JavaScript em tempo real (via iframe isolado ou WebContainers/Judge0 API) com terminal de saída de logs. | 🟡 Média | 2-3 dias |
| **Anotações da Aula** | Aba "Anotações" com textarea sem persistência | Criar subcoleção no Firestore `usuarios/{uid}/anotacoes/{aulaId}` com auto-save em tempo real e debounce de 1s. | 🟡 Média | 1 dia |
| **Player de Vídeo Sincronizado** | Iframe básico do YouTube sem eventos de conclusão | Integrar YouTube Iframe Player API para salvar o segundo exato do vídeo (`currentTime`) e marcar aula concluída aos 90%. | 🔴 Alta | 1-2 dias |
| **Feedback de Matrícula** | Clique no botão "Matricular-se" ocorre sem retorno visual | Adicionar modal/toast de confirmação de matrícula com redirecionamento fluido direto para a Aula 1. | 🟡 Média | 2h |

---

### 2.2. 🚀 Projetos Práticos & Gestão de Equipes (`/app/projetos`, `/app/projetos/gerenciar`)

| Feature | Estado Atual | O Que Falta Fazer | Prioridade | Esforço Est. |
| :--- | :--- | :--- | :---: | :---: |
| **Fluxo Completo de Candidatura** | Botão existe, mas regras e aprovações são rudimentares | Criar ciclo de vida da candidatura: `Pendente` → `Aprovado` / `Recusado`. Notificar dono do projeto e candidato. | 🔴 Alta | 2 dias |
| **Segurança no Firestore Rules** | Qualquer autenticado pode alterar `tarefas` e `candidaturas` de qualquer projeto | Restringir escrita em `firestore.rules` permitindo modificações apenas para o autor do projeto (`criadoPor`) e membros aceitos. | 🔴 Alta | 4h |
| **Quadro Kanban Integrado** | Estado local em `gerenciar/page.js` | Persistência de arrastar-e-soltar (drag-and-drop) atualizando o status (`todo`, `inProgress`, `done`) em tempo real no Firestore. | 🟡 Média | 2 dias |
| **Chat Interno da Equipe** | Mock visual em abas do projeto | Integrar subcoleção `projetos/{id}/mensagens` com `onSnapshot` e suporte a menções simples de membros. | 🟡 Média | 2 dias |

---

### 2.3. 👥 Mentoria & Acompanhamento (`/app/mentoria`, `/app/admin/mentoria`)

| Feature | Estado Atual | O Que Falta Fazer | Prioridade | Esforço Est. |
| :--- | :--- | :--- | :---: | :---: |
| **Agendamento com Calendário Real** | Formulário envia solicitação sem verificar disponibilidade | Integrar grade de horários disponíveis dos mentores com bloqueio automático de horários ocupados. | 🔴 Alta | 3 dias |
| **Integração de Videoconferência** | Link estático ou ausente na confirmação | Gerar automaticamente link de reunião (Google Meet API / Jitsi / Zoom) e enviar por e-mail para mentor e aluno. | 🟡 Média | 2 dias |
| **Aprovação pelo Admin/Mentor** | Painel admin lista solicitações sem envio de notificações | Notificar o aluno imediatamente via e-mail e in-app quando o mentor aceitar ou reagendar a mentoria. | 🔴 Alta | 1 dia |

---

### 2.4. 💬 Comunidade & Feed Social (`/app/comunidade`)

| Feature | Estado Atual | O Que Falta Fazer | Prioridade | Esforço Est. |
| :--- | :--- | :--- | :---: | :---: |
| **Upload de Mídia no PostComposer** | Botões de imagem e anexo são inoperantes (`PostComposer.jsx` L72-83) | Implementar upload de imagens para o Firebase Storage com compressão client-side (`browser-image-compression`) e preview. | 🔴 Alta | 2 dias |
| **Privacidade do Usuário (LGPD)** | `autorEmail` é salvo publicamente no documento do post (`PostComposer.jsx` L22) | Remover salvamento de e-mail; exibir apenas `autorNome` e `autorFoto`, vinculando apenas ao `autorId`. | 🔴 Alta | 1h |
| **Trending Topics Dinâmicos** | Hashtags estáticas hardcoded (`comunidade/page.js` L165-170) | Extrair hashtags das postagens via Cloud Function ou agregação Firestore e calcular as mais frequentes das últimas 48h. | 🟡 Média | 1 dia |
| **Moderação Automática** | Sem filtro de texto, links maliciosos ou conteúdo impróprio | Implementar verificação prévia de texto via Cloud Natural Language API ou regex de termos proibidos e anti-spam. | 🟡 Média | 2 dias |

---

### 2.5. 🏆 Certificados & Conquistas (`/app/certificados`, `/app/progresso`)

| Feature | Estado Atual | O Que Falta Fazer | Prioridade | Esforço Est. |
| :--- | :--- | :--- | :---: | :---: |
| **Geração Real de Certificado PDF** | Template estático de exibição | Gerar PDF de alta resolução com `@react-pdf/renderer` ou Canvas, contendo código hash único de validação. | 🔴 Alta | 2-3 dias |
| **Página Pública de Validação** | Rota pública de conferência de autenticidade ausente | Criar rota `/validar-certificado?codigo=XYZ` acessível sem login para validação por recrutadores e instituições. | 🔴 Alta | 1 dia |
| **Compartilhamento no LinkedIn** | Botão decorativo | Integrar URL oficial de certificação do LinkedIn (`linkedin.com/profile/add?startTask=CERTIFICATION_NAME...`). | 🟢 Baixa | 3h |
| **Sistema de Gamificação / Badges** | Não implementado | Coleção `conquistas` (ex: "Primeiro Projeto", "10 aulas concluídas", "Mentor Dedicado") com feedback comemorativo na tela (confetes). | 🟡 Média | 3 dias |

---

### 2.6. ⚙️ Configurações & Acessibilidade (`/app/configuracoes`)

| Feature | Estado Atual | O Que Falta Fazer | Prioridade | Esforço Est. |
| :--- | :--- | :--- | :---: | :---: |
| **Opções de Acessibilidade** | As 3 opções exibem texto "Em breve" (`configuracoes/page.js` L327) | Implementar: (1) Modo Alto Contraste via classe CSS; (2) Reduzir Movimentos via CSS e estado; (3) Tamanho de Fonte dinâmico (A- / A+). | 🔴 Alta | 1 dia |
| **Alteração de Senha & Segurança** | Apenas campos visuais de formulário | Integrar `updatePassword` e `reauthenticateWithCredential` do Firebase Auth com feedback claro de erro/sucesso. | 🔴 Alta | 4h |
| **Preferências de Notificação** | Switches sem persistência no banco | Salvar preferências do usuário no Firestore (`usuarios/{uid}.preferenciasNotificacao`). | 🟡 Média | 3h |

---

### 2.7. 🛠️ Painel Administrativo (`/app/admin/*`)

| Feature | Estado Atual | O Que Falta Fazer | Prioridade | Esforço Est. |
| :--- | :--- | :--- | :---: | :---: |
| **Segurança por Custom Claims** | Role "admin" validada apenas no front-end (`AuthContext.jsx`) | Adicionar Custom Claims no Firebase Auth para que regras de segurança e APIs validem admin no nível do token JWT. | 🔴 Alta | 1 dia |
| **Relatórios e Analytics Reais** | Métricas simuladas em `/admin/relatorios` | Criar queries agregadas para: total de horas assistidas, taxa de conclusão de cursos e retenção semanal. | 🟡 Média | 2 dias |
| **Gestão de Categorias e Trilhas** | Trilhas estáticas ou parcialmente editáveis | CRUD completo de Trilhas de Conhecimento integradas aos cursos cadastrados. | 🟡 Média | 2 dias |

---

### 2.8. 🛡️ Segurança, Arquitetura & Infraestrutura (Achados Críticos)

| Item | Problema Identificado | Ação Necessária | Prioridade |
| :--- | :--- | :--- | :---: |
| **Credenciais no Código** | `apiKey` Firebase exposta em `src/lib/firebase.js` | Mover configuração para `.env.local` e `.env.production` (`NEXT_PUBLIC_FIREBASE_*`). | 🔴 Urgente |
| **18 Blocos `catch {}` Vazios** | Erros engolidos sem log nem aviso ao usuário | Adicionar tratamento adequado com `console.error` e toasts informativos em todas as 18 ocorrências. | 🔴 Urgente |
| **Busca Global Ineficiente** | Baixa todas as coleções do Firestore no client (`busca/page.js`) | Implementar queries indexadas com debounce ou integrar serviço de busca (Algolia / Typesense). | 🔴 Alta |
| **Falta de Headers de Segurança** | `next.config.mjs` e `firebase.json` sem CSP e X-Frame-Options | Adicionar headers (HSTS, X-Content-Type, X-Frame-Options, CSP) no `firebase.json`. | 🔴 Alta |
| **SEO e Indexação** | Zero sitemap, zero robots.txt e metadata genérica | Criar `public/robots.txt`, `src/app/sitemap.js` e metadados dinâmicos / Open Graph tags. | 🟡 Média |

---

## 📅 3. Cronograma de Execução em Sprints

```mermaid
flowchart TD
    subgraph S1["Sprint 1: Segurança, Estabilidade & Quick Wins (Semana 1-2)"]
        S1A["Variáveis de Ambiente Firebase"] --> S1B["Correção dos 18 catch vazios"]
        S1B --> S1C["Proteção no Firestore Rules"]
        S1C --> S1D["Remoção de autorEmail (LGPD)"]
        S1D --> S1E["Acessibilidade (prefers-reduced-motion)"]
    end

    subgraph S2["Sprint 2: Conclusão de Features de Cursos e Comunidade (Semana 3-4)"]
        S2A["Paginação Firestore (Catálogo)"] --> S2B["Upload de Imagem na Comunidade"]
        S2B --> S2C["Última aula real no Dashboard"]
        S2C --> S2D["Player com salvamento de progresso"]
        S2D --> S2E["Opções de Acessibilidade ativas"]
    end

    subgraph S3["Sprint 3: Projetos, Mentoria & Certificados (Semana 5-6)"]
        S3A["Kanban persistido no Firestore"] --> S3B["Candidaturas em Projetos"]
        S3B --> S3C["Agendamento Real de Mentoria"]
        S3C --> S3D["Emissão de Certificado PDF + Código"]
        S3D --> S3E["Página Pública de Validação"]
    end

    subgraph S4["Sprint 4: Otimização, SEO & Features Avançadas (Semana 7-8)"]
        S4A["Otimização da Busca Global"] --> S4B["Sitemap.xml + Robots.txt + OpenGraph"]
        S4B --> S4C["Custom Claims de Admin"]
        S4C --> S4D["Simulador de Código no Player"]
        S4D --> S4E["Gamificação / Badges"]
    end

    S1 --> S2 --> S3 --> S4
```

---

## ✅ 4. Checklist de Acompanhamento das Tarefas

### Sprint 1: Fundação & Segurança
- [ ] Criar arquivo `.env.example` e migrar `src/lib/firebase.js` para variáveis de ambiente.
- [ ] Substituir os 18 blocos `catch {}` vazios por tratamento consistente com logs e toasts.
- [ ] Atualizar `firestore.rules` com restrições rigorosas em `tarefas`, `mensagens` e `candidaturas`.
- [ ] Configurar security headers no `firebase.json` (HSTS, CSP, X-Frame-Options).
- [ ] Remover `autorEmail` no envio de posts em `src/components/plataforma/organisms/PostComposer.jsx`.
- [ ] Adicionar suporte global para `prefers-reduced-motion` no CSS.
- [ ] Envolver a página de Onboarding em `ProtectedRoute`.

### Sprint 2: Cursos, Comunidade & UX
- [ ] Implementar paginação com `startAfter` no catálogo de cursos (`cursos/page.js`).
- [ ] Ativar upload de imagens no Firebase Storage para o `PostComposer.jsx`.
- [ ] Conectar cálculo da última aula assistida real no `dashboard/page.js`.
- [ ] Integrar eventos do player de vídeo para salvar progresso automaticamente.
- [ ] Tornar funcionais as opções de Acessibilidade em `configuracoes/page.js`.
- [ ] Conectar alteração de senha no perfil de configurações.

### Sprint 3: Projetos, Mentoria & Certificação
- [ ] Conectar quadro Kanban de projetos diretamente ao Firestore com sincronização em tempo real.
- [ ] Criar fluxo de aprovação/rejeição de candidaturas em projetos práticos.
- [ ] Implementar agenda com horários e geração de link de reunião para mentorias.
- [ ] Implementar gerador de certificado PDF com hash único de verificação.
- [ ] Criar página pública para validação de certificados.
- [ ] Habilitar link de compartilhamento de certificado direto no perfil do LinkedIn.

### Sprint 4: Infraestrutura, SEO & IA
- [ ] Substituir varredura completa da busca global por índice ou queries segmentadas.
- [ ] Criar `sitemap.js`, `robots.txt` e adicionar tags Open Graph para compartilhamento de cursos.
- [ ] Configurar Firebase Custom Claims para proteção server-side da role `admin`.
- [ ] Implementar o executor do Simulador Prático em `assistir/page.js`.
- [ ] Criar sistema de badges e conquistas comemorativas do aluno.
- [ ] Integrar IA para recomendação personalizada de cursos baseada nos interesses do onboarding.

---

*Documento gerado como complemento às entregas de código e auditoria arquitetural da plataforma Lúmina.*
