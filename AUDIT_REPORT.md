# Relatório de Auditoria — Lúmina Lab Platform

**Data:** 10 de Junho de 2026  
**Auditor:** Antigravity (Claude Opus 4.6 Thinking)  
**Escopo:** Auditoria completa — código-fonte React/Next.js 16 + Firebase  

---

## Sumário Executivo

A Lúmina Lab é uma plataforma de aprendizado acadêmico construída com **Next.js 16, React 19, Firebase (Firestore + Auth) e Tailwind CSS 4**, deployada como site estático (`output: "export"`). Após análise exaustiva de **~60 arquivos fonte**, os achados mais críticos são:

1. **🔴 Credenciais Firebase hardcoded** no código-fonte sem uso de variáveis de ambiente — embora seja o padrão para Firebase Client SDK, a API Key está exposta diretamente no repositório Git.
2. **🔴 18 blocos `catch {}` vazios** engolindo erros silenciosamente em fluxos críticos (dashboard, cursos, progresso), tornando debugging impossível.
3. **🔴 Busca global faz download COMPLETO** de todas as coleções (cursos, projetos, podcasts) para filtrar no client-side — inviável com escala.
4. **🔴 100% dos componentes são Client Components** (`"use client"`) — a plataforma não utiliza nenhum Server Component do Next.js, enviando todo o JavaScript ao navegador.
5. **🔴 Zero testes automatizados**, zero sitemap, zero robots.txt, zero structured data — a plataforma é invisível para mecanismos de busca.

Estado geral: a plataforma tem uma **fundação visual sólida e design system coerente**, mas apresenta **deficiências estruturais graves em segurança, performance, SEO e qualidade de código** que precisam ser endereçadas antes de qualquer escala.

---

## Score por Dimensão

| Dimensão | Score | Itens Críticos | Itens de Melhoria | Itens de Oportunidade |
|---|---|---|---|---|
| 🐛 Bugs & Erros | 4/10 | 3 | 4 | 1 |
| 🔐 Segurança | 4/10 | 4 | 3 | 1 |
| ⚡ Performance | 3/10 | 4 | 3 | 2 |
| 📱 Mobile | 6/10 | 1 | 3 | 1 |
| 🎨 Design & Consistência | 7/10 | 0 | 4 | 1 |
| 🌊 Animações | 5/10 | 1 | 2 | 2 |
| 🗺️ Fluxo de Usuário & UX | 5/10 | 2 | 4 | 2 |
| ♿ Acessibilidade | 3/10 | 3 | 3 | 1 |
| 🤖 IA | N/A | — | — | 5 |
| 🚀 Features de Mercado | N/A | — | — | 6 |
| 🧪 Testes & Qualidade | 2/10 | 3 | 3 | 1 |
| 🏗️ Arquitetura | 4/10 | 3 | 3 | 1 |
| 🔍 SEO | 2/10 | 4 | 2 | 1 |

---

## 1. 🐛 Bugs & Erros Ativos

### Achados

#### 🔴 Crítico — 18 blocos `catch {}` vazios engolindo erros silenciosamente

**Arquivo(s):** Múltiplos — `dashboard/page.js` (L62, L79), `cursos/page.js` (L219), `admin/page.js` (L44), `eventos/page.js` (L22), `mentoria/page.js` (L23), `perfil/page.js` (L114), `podcast/page.js` (L19), `projetos/page.js` (L32), `projetos/detalhes/page.js` (L99), `AuthContext.jsx` (L26), `FormCurso.jsx` (L93), `FormEpisodio.jsx` (L78), `FormMentor.jsx` (L64), `FormProjeto.jsx` (L102), entre outros.

**Problema:** Blocos `catch {}` sem nenhum tratamento — nem log, nem feedback ao usuário. Erros de rede, permissão ou dados corrompidos são completamente invisíveis.

**Impacto:** Usuários veem dados incompletos ou vazios sem saber por quê. Debugging em produção é impossível. Formulários admin podem falhar sem feedback.

**Solução:**
```javascript
// ANTES (dashboard/page.js L62):
} catch {
}

// DEPOIS:
} catch (err) {
  console.error("Erro ao carregar progresso do curso:", err);
  // Opcional: mostrar toast de erro ao usuário
  setErroProgresso("Não foi possível carregar seu progresso. Tente novamente.");
}
```

**Esforço:** 4 horas (adicionar tratamento adequado em todos os 18 blocos)

---

#### 🔴 Crítico — Busca global carrega TODAS as coleções do Firestore no client-side

**Arquivo(s):** `src/app/app/busca/page.js` (L30-46)

**Problema:** A busca global faz `getDocs()` em 3 coleções inteiras (cursos, projetos, podcasts) e filtra por `.includes()` no navegador. Não há nenhum filtro server-side.

```javascript
const [snapsCursos, snapsProjetos, snapsPodcasts] = await Promise.all([
  getDocs(collection(db, "cursos")),      // Todas os cursos
  getDocs(collection(db, "projetos")),     // Todos os projetos
  getDocs(collection(db, "podcasts"))      // Todos os podcasts
]);
```

**Impacto:** Com 100+ documentos em cada coleção, cada busca transfere centenas de KB desnecessariamente. Custo de leituras Firestore cresce linearmente. Latência alta em conexões lentas.

**Solução:** Implementar busca server-side usando Algolia, Typesense ou Firebase Extensions (Algolia). Para MVP, usar queries Firestore com campos indexados.

**Esforço:** 2-3 dias (integração Algolia/Typesense) ou 1 dia (campo de busca indexado no Firestore)

---

#### 🔴 Crítico — Race condition em `carregarProgresso` do Dashboard

**Arquivo(s):** `src/app/app/dashboard/page.js` (L25-69)

**Problema:** O `useEffect` que carrega progresso depende de `[user]`, mas não verifica se o componente ainda está montado quando as promises resolvem. Se o usuário navegar rápido entre páginas, pode causar state updates em componente desmontado.

```javascript
useEffect(() => {
  if (!user) return;
  async function carregarProgresso() {
    // ... async calls sem cleanup
    setCursosEmProgresso(emProgresso.slice(0, 2)); // pode ser chamado após unmount
  }
  carregarProgresso();
}, [user]);
```

**Impacto:** Warning "Can't perform a React state update on an unmounted component" e potenciais memory leaks.

**Solução:**
```javascript
useEffect(() => {
  if (!user) return;
  let cancelled = false;
  async function carregarProgresso() {
    try {
      // ... mesma lógica
      if (!cancelled) {
        setCursosEmProgresso(emProgresso.slice(0, 2));
      }
    } catch (err) {
      if (!cancelled) console.error(err);
    } finally {
      if (!cancelled) setCarregandoProgresso(false);
    }
  }
  carregarProgresso();
  return () => { cancelled = true; };
}, [user]);
```

**Esforço:** 4 horas (aplicar padrão em todos os useEffects com fetching)

---

#### 🟡 Melhoria — "Última aula: Modulo de Introdução" hardcoded

**Arquivo(s):** `src/app/app/dashboard/page.js` (L171)

**Problema:** O texto da última aula assistida está hardcoded em vez de ser derivado dos dados reais.

```javascript
<p>Última aula: Modulo de Introdução</p>
```

**Impacto:** Informação enganosa — o usuário pode estar em qualquer aula mas sempre vê "Modulo de Introdução".

**Solução:** Calcular a última aula assistida a partir de `progressoSnap.data().aulasAssistidas`.

**Esforço:** 1 hora

---

#### 🟡 Melhoria — Trending Topics hardcoded na comunidade

**Arquivo(s):** `src/app/app/comunidade/page.js` (L34-39)

**Problema:** Os trending topics são dados estáticos fictos, não refletem atividade real da comunidade.

```javascript
const trendingTopics = [
  { label: "#UXDesign", posts: 142 },
  { label: "#CarreiraTech", posts: 89 },
  // ...
];
```

**Impacto:** Quebra a confiança do usuário — se o feed está vazio mas mostra "142 postagens", é inconsistente.

**Solução:** Calcular trending topics reais a partir de hashtags nas postagens, ou remover a seção até ter dados reais.

**Esforço:** 4 horas

---

#### 🟡 Melhoria — Botão "Carregar mais cursos" não funciona

**Arquivo(s):** `src/app/app/cursos/page.js` (L339-357)

**Problema:** O botão "Carregar mais cursos" é renderizado mas não tem nenhum handler — é puramente decorativo.

**Impacto:** Expectativa frustrada do usuário. Se há mais cursos que o carregamento inicial, eles ficam inacessíveis.

**Solução:** Implementar paginação com `startAfter()` do Firestore ou paginação baseada em cursor.

**Esforço:** 4 horas

---

#### 🟡 Melhoria — Botões de mídia no PostComposer não funcionam

**Arquivo(s):** `src/components/plataforma/organisms/PostComposer.jsx` (L72-83)

**Problema:** Os botões de "imagem" e "attachment" são renderizados mas são `type="button"` sem handler.

**Impacto:** Usuário clica e nada acontece — sem feedback, sem tooltip indicando que não está disponível.

**Solução:** Adicionar `disabled` state com tooltip "Em breve" ou implementar upload de mídia via Firebase Storage.

**Esforço:** 2 horas (tooltip) ou 2 dias (upload funcional)

---

#### 🟢 Oportunidade — Simulador Prático ("Executar Código") é placeholder

**Arquivo(s):** `src/app/app/assistir/page.js` (L198-211)

**Problema:** A aba "Simulador Prático" renderiza um textarea para código JS e um botão "Executar Código" que não faz nada.

**Solução:** Integrar um sandbox de código real (como CodeSandbox embed, StackBlitz WebContainers, ou Judge0 API).

**Esforço:** 2-3 dias

---

## 2. 🔐 Segurança

### Achados

#### 🔴 Crítico — Firebase API Key e configuração exposta diretamente no código-fonte

**Arquivo(s):** `src/lib/firebase.js` (L5-12)

**Problema:** A configuração Firebase está hardcoded diretamente no arquivo, incluindo a API Key:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyBXENTNVJb3sixD2rPOGaARvmexPyVLfWg",
  authDomain: "lumina-platform-edfe1.firebaseapp.com",
  projectId: "lumina-platform-edfe1",
  // ...
};
```

**Impacto:** Embora Firebase API Keys sejam projetadas para serem públicas no client-side, ter a key commitada no Git facilita abuso. Um atacante pode usar a key para criar contas ilimitadas, fazer flooding de leituras no Firestore, ou consumir quotas.

**Solução:**
1. Mover para variáveis de ambiente (`NEXT_PUBLIC_FIREBASE_*`)
2. Configurar App Check para limitar chamadas a origens autorizadas
3. Configurar quotas e billing alerts no Google Cloud Console
4. Adicionar restrição de referrer na API key do Google Cloud Console

```javascript
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  // ...
};
```

**Esforço:** 2 horas (env vars) + 4 horas (App Check)

---

#### 🔴 Crítico — Firestore Rules permitem escrita ampla sem validação de dados

**Arquivo(s):** `firestore.rules` (L53-63)

**Problema:** Subcoleções de projetos (tarefas, mensagens, candidaturas) permitem escrita para qualquer usuário autenticado, sem validar o conteúdo:

```
match /projetos/{projetoId} {
  match /tarefas/{tarefaId} {
    allow read, write: if signedIn();  // Qualquer autenticado pode criar/editar/deletar tarefas
  }
  match /mensagens/{mensagemId} {
    allow read, write: if signedIn();  // Qualquer autenticado pode injetar mensagens
  }
  match /candidaturas/{candidaturaId} {
    allow read, write: if signedIn();  // Qualquer autenticado pode manipular candidaturas
  }
}
```

**Impacto:** Um usuário malicioso pode deletar tarefas de qualquer projeto, injetar mensagens falsas, ou manipular candidaturas alheias.

**Solução:**
```
match /tarefas/{tarefaId} {
  allow read: if signedIn();
  allow create: if signedIn() && request.resource.data.criadoPor == request.auth.uid;
  allow update, delete: if signedIn() && (resource.data.criadoPor == request.auth.uid || isAdmin());
}
```

**Esforço:** 4 horas

---

#### 🔴 Crítico — Conteúdo de postagens e comentários sem sanitização (XSS potencial)

**Arquivo(s):** `src/components/plataforma/organisms/PostCard.jsx` (L112-113), `PostComposer.jsx` (L19-26)

**Problema:** O conteúdo de postagens e comentários é inserido diretamente no DOM via `{post.conteudo}` e `{c.conteudo}`. Embora React escape strings por padrão (protegendo contra XSS via JSX), não há nenhuma validação/sanitização no input — um usuário pode inserir URLs maliciosas, phishing links, ou conteúdo ofensivo sem filtro.

**Impacto:** Risco de phishing via links em postagens, conteúdo ofensivo sem moderação automática. O risco de XSS é mitigado pelo React, mas não há proteção contra engenharia social.

**Solução:**
1. Adicionar validação de comprimento máximo no Firestore Rules
2. Implementar filtro de URLs e conteúdo ofensivo
3. Adicionar link preview com verificação de domínio

**Esforço:** 1 dia

---

#### 🔴 Crítico — Sem security headers (CSP, HSTS, X-Frame-Options)

**Arquivo(s):** `next.config.mjs`

**Problema:** O `next.config.mjs` não configura nenhum header de segurança. Como o app usa `output: "export"`, os headers dependem do provedor de hosting (Firebase Hosting), mas o `firebase.json` também não configura headers.

```javascript
// next.config.mjs — sem headers de segurança
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};
```

**Impacto:** Vulnerável a clickjacking (sem X-Frame-Options), sem proteção CSP contra injeção de scripts, sem HSTS para forçar HTTPS.

**Solução:** Adicionar headers no `firebase.json`:
```json
{
  "hosting": {
    "headers": [
      {
        "source": "**",
        "headers": [
          { "key": "X-Frame-Options", "value": "DENY" },
          { "key": "X-Content-Type-Options", "value": "nosniff" },
          { "key": "Strict-Transport-Security", "value": "max-age=31536000; includeSubDomains" },
          { "key": "Content-Security-Policy", "value": "default-src 'self'; script-src 'self' 'unsafe-inline' https://apis.google.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com;" }
        ]
      }
    ]
  }
}
```

**Esforço:** 2 horas

---

#### 🟡 Melhoria — Sem rate limiting em fluxos críticos

**Problema:** Login, cadastro e recuperação de senha não têm rate limiting. Firebase Auth tem limites internos, mas são generosos (centenas de tentativas antes de bloquear). Não há CAPTCHA ou throttling.

**Solução:** Implementar Firebase App Check + reCAPTCHA Enterprise para proteger endpoints de autenticação.

**Esforço:** 1 dia

---

#### 🟡 Melhoria — Role do usuário verificada apenas no client-side

**Arquivo(s):** `src/components/ProtectedRoute.jsx`, `src/lib/AuthContext.jsx`

**Problema:** A verificação de admin é feita via leitura de documento Firestore no client-side. Um usuário poderia manipular o JavaScript para bypassar a verificação visual, embora as Firestore Rules ainda protejam as escritas.

**Solução:** Usar Firebase Custom Claims para definir roles no token JWT, verificável tanto no client quanto nas rules.

**Esforço:** 1 dia

---

#### 🟡 Melhoria — Email do autor salvo em postagens públicas

**Arquivo(s):** `src/components/plataforma/organisms/PostComposer.jsx` (L22)

**Problema:** O campo `autorEmail` é salvo no documento da postagem, expondo o email a todos os usuários que acessem a coleção `postagens`.

```javascript
autorEmail: user.email,
```

**Impacto:** Exposição desnecessária de dados pessoais (PII) — viola princípio de minimização de dados.

**Solução:** Remover `autorEmail` do documento de postagem. Se necessário, buscar via `autorId`.

**Esforço:** 30 minutos

---

#### 🟢 Oportunidade — Implementar autenticação social (Google, GitHub)

**Problema:** Apenas email/senha é suportado. Autenticação social reduz fricção significativamente.

**Solução:** Firebase Auth suporta Google/GitHub/Microsoft providers nativamente.

**Esforço:** 4 horas por provider

---

## 3. ⚡ Performance & Core Web Vitals

### Achados

#### 🔴 Crítico — 100% Client Components — zero Server Components

**Arquivo(s):** Todos os 50+ arquivos de página e componente (exceto `src/app/layout.js` e `src/app/page.js`)

**Problema:** Todas as ~50 páginas da plataforma usam `"use client"` na primeira linha. A landing page (`page.js`) é o único Server Component, mas como o app usa `output: "export"`, tudo é gerado estaticamente de qualquer forma. O maior problema é que **todo o JavaScript é enviado ao browser** — incluindo Firebase SDK completo, toda a lógica de state management, e cada componente.

**Impacto:** Bundle JavaScript excessivo, TTI (Time to Interactive) alto, especialmente em dispositivos móveis de baixo custo.

**Solução:** Migrar gradualmente para modelo híbrido — embora `output: "export"` force static generation, os Client Components poderiam ser melhor code-split usando `dynamic()` com lazy loading.

**Esforço:** 2-3 semanas (refatoração gradual)

---

#### 🔴 Crítico — Imagens não otimizadas (unoptimized: true)

**Arquivo(s):** `next.config.mjs` (L5)

**Problema:** A otimização de imagens do Next.js está desativada:

```javascript
images: { unoptimized: true }
```

Todas as imagens são servidas como enviadas (provavelmente PNG/JPEG grande), sem conversão WebP/AVIF, sem lazy loading automático, sem responsive sizing.

**Impacto:** LCP (Largest Contentful Paint) potencialmente alto, consumo de dados desnecessário em mobile, scores ruins em PageSpeed Insights.

**Solução:** Como o app usa `output: "export"`, a otimização built-in não funciona. Opções:
1. Migrar para deploy com servidor Next.js (Vercel, Cloud Run) e remover `output: "export"`
2. Usar um serviço de CDN com otimização (Cloudinary, imgix)
3. Pre-processar imagens no build com `sharp`

**Esforço:** 1-2 dias

---

#### 🔴 Crítico — Google Material Symbols carregado via CSS externo bloqueante

**Arquivo(s):** `src/app/layout.js` (L32-35)

**Problema:** A fonte Material Symbols Outlined é carregada via `<link rel="stylesheet">` direto no `<head>`, bloqueando a renderização:

```jsx
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined..."
/>
```

**Impacto:** Bloqueia renderização até o CSS do Google Fonts ser baixado e parseado (~100-300ms adicionais no FCP). FOIT (Flash of Invisible Text) durante carregamento.

**Solução:**
```jsx
<link
  rel="preload"
  as="style"
  href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined..."
  onLoad="this.onload=null;this.rel='stylesheet'"
/>
<noscript>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined..." />
</noscript>
```

Ou migrar para Material Symbols como pacote npm com tree-shaking.

**Esforço:** 2 horas

---

#### 🔴 Crítico — `useMobile` hook sem debounce causa re-renders excessivos

**Arquivo(s):** `src/hooks/useMobile.js` (L10-14)

**Problema:** O hook `useMobile` escuta `resize` sem debounce, disparando re-render a cada pixel de resize:

```javascript
useEffect(() => {
  const check = () => setIsMobile(window.innerWidth < 768);
  check();
  window.addEventListener("resize", check);
  return () => window.removeEventListener("resize", check);
}, []);
```

**Impacto:** Durante resize da janela, dezenas de re-renders por segundo em TODOS os componentes que usam este hook (praticamente toda a plataforma).

**Solução:**
```javascript
useEffect(() => {
  let timeoutId;
  const check = () => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      setIsMobile(window.innerWidth < 768);
    }, 150);
  };
  check();
  window.addEventListener("resize", check);
  return () => {
    window.removeEventListener("resize", check);
    clearTimeout(timeoutId);
  };
}, []);
```

Ou melhor ainda, usar `matchMedia`:
```javascript
useEffect(() => {
  const mql = window.matchMedia("(max-width: 767px)");
  setIsMobile(mql.matches);
  const handler = (e) => setIsMobile(e.matches);
  mql.addEventListener("change", handler);
  return () => mql.removeEventListener("change", handler);
}, []);
```

**Esforço:** 30 minutos

---

#### 🟡 Melhoria — `constants/index.jsx` com 25KB de dados estáticos no bundle principal

**Arquivo(s):** `src/constants/index.jsx` (25.677 bytes)

**Problema:** Arquivo gigante com todos os dados da landing page (textos, arrays de objetos, SVGs inline como JSX). É importado na landing page mas pode estar sendo incluído no bundle de TODAS as pages.

**Solução:** Code-split este arquivo usando dynamic import apenas na landing page. Ou dividir em arquivos menores por seção.

**Esforço:** 2 horas

---

#### 🟡 Melhoria — Firebase SDK completo importado (não tree-shakeable otimamente)

**Arquivo(s):** `package.json` — `"firebase": "^12.11.0"`

**Problema:** O Firebase JS SDK v12 é relativamente pesado. Com `getFirestore`, `getAuth`, e todos os métodos importados em vários arquivos, o bundle pode incluir mais do que o necessário.

**Solução:** Verificar se as importações modular já garantem tree-shaking adequado. Considerar usar `firebase/lite` para operações que não precisam de real-time listeners.

**Esforço:** 4 horas (análise de bundle)

---

#### 🟡 Melhoria — Sem paginação em nenhuma consulta Firestore

**Problema:** Todas as queries usam `getDocs()` sem `limit()` (exceto comunidade com `limit(50)`). Com crescimento de dados, o tempo e custo de carregamento aumenta linearmente.

**Solução:** Implementar paginação com `limit()` + `startAfter()` em cursos, projetos, eventos, podcasts.

**Esforço:** 1-2 dias

---

#### 🟢 Oportunidade — Implementar Service Worker para cache offline básico

**Solução:** Configurar Workbox via next-pwa para cache de assets estáticos e shell da aplicação.

**Esforço:** 1 dia

---

#### 🟢 Oportunidade — Pre-fetch de rotas frequentes

**Solução:** Next.js Link já faz prefetch por padrão, mas navegação via `router.push()` (usada extensivamente) não. Converter links programáticos para `<Link>`.

**Esforço:** 4 horas

---

## 4. 📱 Adaptação Mobile

### Achados

#### 🔴 Crítico — `CourseCardFeatured` não tem layout responsivo no mobile

**Arquivo(s):** `src/app/app/cursos/page.js` (L123-196)

**Problema:** O card featured usa `flexDirection: "row"` fixo e `width: "45%"` para a thumbnail. No mobile, o código verifica `isMobile` e renderiza `CourseCardStandard` em vez de `CourseCardFeatured`, mas se o breakpoint falhar (SSR → client hydration), o card featured pode renderizar em tela pequena com layout quebrado.

**Impacto:** Layout distorcido durante a transição SSR/hydration em mobile.

**Solução:** Adicionar fallback CSS com media query ao invés de depender apenas do hook JavaScript.

**Esforço:** 2 horas

---

#### 🟡 Melhoria — Sidebar mobile não tem focus trap

**Arquivo(s):** `src/app/app/layout.js` (L17-27)

**Problema:** O overlay e sidebar mobile não implementam focus trap — o foco do teclado pode escapar para elementos atrás do overlay.

**Solução:** Implementar focus trap quando `mobileSidebarOpen` é true.

**Esforço:** 2 horas

---

#### 🟡 Melhoria — Touch targets menores que 44x44px em alguns botões

**Problema:** Vários botões de ação (like, comentar, delete de post) têm `padding: "4px 8px"` resultando em áreas de toque < 44x44px.

**Solução:** Garantir `min-height: 44px; min-width: 44px` em todos os elementos interativos.

**Esforço:** 2 horas

---

#### 🟡 Melhoria — Tabs na página de assistir podem causar scroll horizontal no mobile

**Arquivo(s):** `src/app/app/assistir/page.js` (L175-187)

**Problema:** As 4 tabs ("Perguntas e Respostas", "Anotações", "Simulador Prático", "Recursos") são renderizadas em flex row sem `overflow-x: auto`, podendo ultrapassar a largura da tela em dispositivos estreitos.

**Solução:** Adicionar `overflow-x: auto` e `flex-wrap: nowrap` ao container de tabs, ou truncar labels no mobile.

**Esforço:** 1 hora

---

#### 🟢 Oportunidade — Adicionar gesto de swipe para fechar sidebar mobile

**Solução:** Implementar detecção de swipe left para fechar a sidebar, melhorando a experiência nativa mobile.

**Esforço:** 4 horas

---

## 5. 🎨 Design & Consistência Visual

### Achados

#### 🟡 Melhoria — Dois sistemas de design tokens coexistentes

**Arquivo(s):** `src/app/globals.css` (L6-45)

**Problema:** Existem dois conjuntos de variáveis CSS:
- **Landing:** `--cor-primaria-usr`, `--fundo-escuro-principal`, `--texto-principal`
- **Plataforma:** `--color-background-primary`, `--color-text-default`, `--color-interactive-accent`

Cores diferentes para conceitos similares (ex: `--fundo-escuro-principal: #0d1117` vs `--color-background-primary: #0f0f0f`).

**Impacto:** Inconsistência visual sutil entre landing e plataforma. Manutenção duplicada de tokens.

**Solução:** Unificar os tokens sob um único namespace. A landing page pode sobrescrever com classe `.landing-theme`.

**Esforço:** 4 horas

---

#### 🟡 Melhoria — Estilos inline em TODOS os componentes da plataforma

**Problema:** A plataforma inteira usa `style={{}}` inline em vez de classes CSS ou CSS Modules. Componentes como `dashboard/page.js` (254 linhas) e `configuracoes/page.js` (338 linhas) têm centenas de objetos de estilo inline.

**Impacto:** 
- Impossível usar pseudo-classes (`:hover`, `:focus-visible`) — todos os hovers são implementados com `onMouseEnter/onMouseLeave` handlers
- Impossível usar media queries — toda responsividade depende do hook `useMobile`
- Impossível aproveitar caching de CSS (cada render recria objetos de estilo)
- Código extremamente verboso e difícil de manter

**Solução:** Migrar gradualmente para Tailwind CSS (já instalado!) ou CSS Modules. O Tailwind está no projeto mas é usado APENAS na landing page — a plataforma inteira usa inline styles.

**Esforço:** 2-3 semanas (refatoração gradual)

---

#### 🟡 Melhoria — Componentes duplicados para o mesmo propósito

**Problema:** Existem DOIS componentes de Course Card:
- `src/components/plataforma/organisms/CourseCard.jsx` (5.4KB) — usado no dashboard
- `CourseCardStandard` e `CourseCardFeatured` dentro de `src/app/app/cursos/page.js` (L14-196) — definidos inline na página

**Impacto:** Duplicação de lógica, estilos inconsistentes entre as duas versões, difícil manter em sincronia.

**Solução:** Extrair um componente `CourseCard` unificado com variantes (standard/featured) como props.

**Esforço:** 4 horas

---

#### 🟡 Melhoria — Inconsistência em border-radius entre componentes

**Problema:** Tokens de border-radius definidos (`--border-radius-small: 4px`, `--border-radius-medium: 8px`, `--border-radius-large: 16px`) mas vários componentes usam valores hardcoded: `"6px"`, `"10px"`, `"12px"`, `"24px"`, `"99px"` que não correspondem a nenhum token.

**Solução:** Auditar e substituir todos os valores hardcoded por referências aos tokens CSS.

**Esforço:** 3 horas

---

#### 🟢 Oportunidade — Implementar light mode / temas

**Problema:** Atualmente apenas dark mode existe. Não há toggle de tema.

**Solução:** As variáveis CSS já estão centralizadas — criar um segundo tema com valores claros seria straightforward.

**Esforço:** 1 dia

---

## 6. 🌊 Animações & Micro-interações

### Achados

#### 🔴 Crítico — Zero suporte a `prefers-reduced-motion`

**Arquivo(s):** `src/app/globals.css` — nenhuma ocorrência em todo o projeto

**Problema:** Nenhuma animação (aurora background, scroll animations, card hovers, spinners) respeita a preferência do sistema operacional para reduzir movimentos. São 6+ animações `@keyframes` rodando indefinidamente.

**Impacto:** Pessoas com epilepsia, enxaqueca ou sensibilidade a movimento podem ter dificuldade em usar a plataforma. Violação de WCAG 2.1 critério 2.3.3.

**Solução:**
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  .fundo-aurora { display: none; }
}
```

**Esforço:** 2 horas

---

#### 🟡 Melhoria — Aurora background roda animação infinita mesmo fora de vista

**Arquivo(s):** `src/app/globals.css` (L96-134)

**Problema:** As 3 bolhas de aurora (`.item-aurora-1`, `.item-aurora-2`, `.item-aurora-3`) têm animações `infinite` com duração de 18-25s. Elas rodam continuamente mesmo quando o scroll está longe da landing page.

**Impacto:** Consumo desnecessário de GPU em mobile, drena bateria.

**Solução:** Usar `IntersectionObserver` para pausar animações quando fora da viewport, ou `animation-play-state: paused` quando não visível.

**Esforço:** 2 horas

---

#### 🟡 Melhoria — Hover effects via JavaScript em vez de CSS

**Problema:** A maioria dos hover effects usa `onMouseEnter/onMouseLeave` JavaScript handlers para alterar `style` objects:

```javascript
onMouseEnter={(e) => {
  e.currentTarget.style.borderColor = "var(--color-interactive-accent)";
  e.currentTarget.style.transform = "translateY(-2px)";
  e.currentTarget.style.boxShadow = "0 12px 24px rgba(0,0,0,0.2)";
}}
```

**Impacto:** Manipulação DOM direta, não utiliza compositor GPU para hover states, mais verbose, não funciona em keyboard navigation.

**Solução:** Migrar para CSS classes com `:hover` pseudo-class.

**Esforço:** Incluído na refatoração de estilos (seção 5)

---

#### 🟢 Oportunidade — Page transitions entre rotas

**Solução:** Implementar transições suaves entre páginas usando `framer-motion` `AnimatePresence` ou CSS View Transitions API.

**Esforço:** 1 dia

---

#### 🟢 Oportunidade — Feedback de "adicionado ao curso" com animação

**Solução:** Toast/snackbar animado quando o usuário se matricula em um curso, marca aula como concluída, ou publica uma postagem.

**Esforço:** 4 horas

---

## 7. 🗺️ Fluxo de Usuário & UX

### Achados

#### 🔴 Crítico — Onboarding não é protegido — qualquer pessoa pode acessar sem login

**Arquivo(s):** `src/app/onboarding/page.js`

**Problema:** A página de onboarding usa `useAuth()` mas NÃO está envolvida em `ProtectedRoute`. Se `user` é null, a chamada `updateDoc` falha silenciosamente e o usuário é redirecionado ao dashboard — onde também seria redirecionado ao login.

**Impacto:** Fluxo inconsistente — o onboarding pode ser acessado sem login, mostrando uma UI quebrada.

**Solução:** Envolver a página em `ProtectedRoute` ou verificar autenticação antes de renderizar.

**Esforço:** 30 minutos

---

#### 🔴 Crítico — Fluxo CTA "Entre em Contato" na landing page aponta para si mesmo

**Arquivo(s):** `src/app/page.js` (L110)

**Problema:** O botão CTA final "Entre em Contato" tem `linkCta="#contato"` que aponta para a seção `id="contato"` — que é a própria seção onde o botão está! Não há formulário de contato, email ou link externo.

**Impacto:** Dead end — o usuário que quiser entrar em contato não encontra como.

**Solução:** Adicionar um formulário de contato real, ou link para email/WhatsApp.

**Esforço:** 4 horas (formulário) ou 30 minutos (link direto)

---

#### 🟡 Melhoria — Sem confirmação visual de matrícula em curso

**Arquivo(s):** `src/app/app/curso/detalhes/page.js`

**Problema:** Ao clicar "Matricular-se" em um curso, a operação acontece silenciosamente — sem toast de sucesso, sem animação, sem redirecionamento claro para a aula.

**Solução:** Mostrar toast "Matrícula realizada!" e redirecionar para a primeira aula do curso.

**Esforço:** 2 horas

---

#### 🟡 Melhoria — Sem verificação de email após cadastro

**Arquivo(s):** `src/app/cadastro/page.js`

**Problema:** O cadastro cria a conta e redireciona imediatamente ao onboarding sem verificar o email do usuário.

**Solução:** Enviar email de verificação com `sendEmailVerification()` do Firebase Auth.

**Esforço:** 2 horas

---

#### 🟡 Melhoria — Sem indicador de força de senha no cadastro

**Arquivo(s):** `src/app/cadastro/page.js` (L26-27)

**Problema:** A única validação de senha é comprimento >= 6 caracteres. Sem indicador visual de força.

**Solução:** Adicionar barra de força com verificação de maiúsculas, números e caracteres especiais.

**Esforço:** 2 horas

---

#### 🟡 Melhoria — Configurações de Acessibilidade são placeholder ("Em breve")

**Arquivo(s):** `src/app/app/configuracoes/page.js` (L309-329)

**Problema:** A aba "Acessibilidade" mostra 3 opções (Alto Contraste, Reduzir Movimentos, Texto Grande) todas com label "Em breve" sem funcionalidade.

**Impacto:** Expectativa frustrada para usuários que precisam dessas funcionalidades.

**Solução:** Implementar ao menos "Reduzir Movimentos" (usa `prefers-reduced-motion`) e "Texto Grande" (CSS custom property para font-size).

**Esforço:** 1 dia

---

#### 🟢 Oportunidade — Implementar sistema de notificações in-app

**Solução:** Criar dropdown de notificações para alertar sobre novos cursos, respostas a postagens, status de candidaturas.

**Esforço:** 3 dias

---

#### 🟢 Oportunidade — Implementar breadcrumbs na navegação interna

**Solução:** Adicionar breadcrumbs em páginas como "Curso > Detalhes > Assistir" para orientar o usuário.

**Esforço:** 4 horas

---

## 8. ♿ Acessibilidade

### Achados

#### 🔴 Crítico — Apenas 3 `aria-label` em todo o projeto

**Problema:** Em ~60 arquivos analisados, apenas 3 elementos têm `aria-label`: o botão hambúrguer da landing, do admin e da sidebar. Dezenas de botões apenas com ícone Material Symbols não têm label acessível.

**Exemplos sem aria-label:**
- Botão delete em `PostCard.jsx` (L105) — apenas ícone `delete`
- Botão like em `PostCard.jsx` (L118-128) — apenas ícone `favorite`
- Botão send em `PostCard.jsx` (L162-166) — apenas ícone `send`
- Botões de mídia em `PostComposer.jsx` (L72-83) — apenas ícones `image` e `attachment`

**Impacto:** Leitores de tela anunciam esses botões como "button" sem contexto.

**Solução:** Adicionar `aria-label` descritivo em todo botão que contenha apenas ícone.

**Esforço:** 3 horas

---

#### 🔴 Crítico — Navegação por teclado em componentes interativos inexistente

**Problema:** 
- Cards de curso são `<div onClick>` sem `tabIndex` ou `role="button"` — não acessíveis por teclado
- A sidebar mobile não tem focus trap
- Os cards de progresso no dashboard são `<div onClick>` sem keyboard support
- A lista de aulas no player (assistir) são `<div onClick>` sem keyboard support

**Solução:** Usar `<button>` ou `<a>` para elementos clicáveis. Adicionar `tabIndex={0}` e `onKeyDown` para `<div>` interativos.

**Esforço:** 1 dia

---

#### 🔴 Crítico — Estrutura de headings inconsistente

**Problema:** Várias páginas pulam níveis de heading:
- `login/page.js`: `<h2>` seguido de `<h1>` (L47-51) — heading hierarchy invertida
- `cadastro/page.js`: mesmo padrão — `<h2>` antes de `<h1>`
- `dashboard/page.js`: `<h2>` → `<h3>` → `<h4>` (ok, mas a página deveria começar com `<h1>`)

**Solução:** Garantir hierarquia sequencial: h1 → h2 → h3 sem pulos.

**Esforço:** 2 horas

---

#### 🟡 Melhoria — Labels de formulário não conectados aos inputs via `htmlFor`/`id`

**Problema:** Todos os formulários (login, cadastro, configurações) usam `<label>` sem `htmlFor` conectado ao `<input>`. Embora o label envolva o input visualmente, a associação programática está ausente.

**Solução:** Adicionar `id` nos inputs e `htmlFor` nos labels.

**Esforço:** 2 horas

---

#### 🟡 Melhoria — Sem skip navigation link

**Problema:** Não existe link "Skip to main content" para pular a sidebar/navegação.

**Solução:** Adicionar `<a href="#main-content" className="sr-only focus:not-sr-only">Pular para conteúdo</a>`.

**Esforço:** 30 minutos

---

#### 🟡 Melhoria — `<main>` semântico ausente na landing page

**Arquivo(s):** `src/app/page.js` (L42)

**Problema:** A landing page usa `<main className="grow relative z-10">` (ok), mas a plataforma não usa `<main>` de forma consistente — o layout usa `<main>` sem `id` para skip navigation.

**Solução:** Adicionar `id="main-content"` ao `<main>` e role landmarks.

**Esforço:** 30 minutos

---

#### 🟢 Oportunidade — Implementar focus ring visível em todos os elementos interativos

**Solução:** Adicionar `outline` visível com `:focus-visible` globalmente.

**Esforço:** 1 hora

---

## 9. 🤖 Oportunidades de IA na Plataforma

#### 🟢 Oportunidade 1 — Busca Semântica de Cursos

**Viabilidade:** Alta  
**Impacto:** Alto  
**Descrição:** Substituir a busca por keyword atual (que carrega TODAS as coleções) por busca semântica. O usuário poderia buscar "como criar minha primeira campanha digital" e encontrar o curso de Marketing Digital.  
**API/Modelo:** Google Vertex AI Search, Algolia + embeddings, ou Firebase Extensions com Algolia  
**Ponto de Integração:** `src/app/app/busca/page.js` e `src/components/plataforma/molecules/GlobalSearch.jsx`  
**Complexidade:** 1 semana

#### 🟢 Oportunidade 2 — Recomendações Personalizadas de Cursos

**Viabilidade:** Alta  
**Impacto:** Alto  
**Descrição:** O onboarding já coleta `objetivo` e `interesses` do usuário mas **não usa esses dados para recomendar cursos**. A seção "Cursos Recomendados" no dashboard mostra os primeiros 6 cursos publicados sem personalização.  
**API/Modelo:** Vertex AI Recommendations ou sistema de scoring simples baseado nos `interesses` do usuário vs `categoria` dos cursos  
**Ponto de Integração:** `src/app/app/dashboard/page.js` (L71-83) — substituir query genérica por query filtrada  
**Complexidade:** 2-3 dias (scoring simples) ou 1-2 semanas (ML)

#### 🟢 Oportunidade 3 — Moderação Automática de Conteúdo da Comunidade

**Viabilidade:** Média  
**Impacto:** Médio  
**Descrição:** Detectar automaticamente conteúdo ofensivo/spam nas postagens e comentários antes de publicar.  
**API/Modelo:** Google Cloud Natural Language API (classificação de toxicidade) ou Perspective API  
**Ponto de Integração:** `src/components/plataforma/organisms/PostComposer.jsx` — validação pré-submit  
**Complexidade:** 3 dias

#### 🟢 Oportunidade 4 — Chatbot de Suporte (FAQ + Status)

**Viabilidade:** Alta  
**Impacto:** Médio  
**Descrição:** Widget de chat para responder dúvidas sobre cursos, progresso, certificados e navegação na plataforma.  
**API/Modelo:** Gemini API via Vertex AI com contexto da documentação da plataforma  
**Ponto de Integração:** Widget flutuante no layout principal `src/app/app/layout.js`  
**Complexidade:** 1 semana

#### 🟢 Oportunidade 5 — Resumo Automático de Aulas

**Viabilidade:** Média  
**Impacto:** Alto  
**Descrição:** Gerar resumos automáticos do conteúdo de vídeo das aulas (via transcrição do YouTube + sumarização).  
**API/Modelo:** YouTube Data API (legendas) + Gemini API para sumarização  
**Ponto de Integração:** `src/app/app/assistir/page.js` — nova aba "Resumo IA"  
**Complexidade:** 1-2 semanas

---

## 10. 🚀 Features de Mercado (Tendências 2024-2025)

#### 🟢 PWA — Progressive Web App
**Viabilidade:** Alta | **Impacto:** Alto | **Esforço:** 2-3 dias  
**Justificativa:** Com `output: "export"`, o app já é estático — ideal para PWA. Adicionar manifest.json, service worker (via Workbox), e ícones permitiria instalação no celular e acesso offline aos cursos em progresso.

#### 🟢 Gamificação / Badges
**Viabilidade:** Alta | **Impacto:** Alto | **Esforço:** 1 semana  
**Justificativa:** O sistema de progresso já existe. Adicionar badges por completar cursos, streak de acesso, primeira postagem na comunidade aumentaria engajamento. Coleção `badges` no Firestore com regras de conquista.

#### 🟢 Certificados Compartilháveis (Social Commerce leve)
**Viabilidade:** Alta | **Impacto:** Médio | **Esforço:** 3-5 dias  
**Justificativa:** A seção de certificados já existe (`/app/certificados`). Adicionar geração de certificado PDF/imagem com link compartilhável para LinkedIn/redes sociais.

#### 🟢 Reviews de Cursos com Mídia
**Viabilidade:** Média | **Impacto:** Médio | **Esforço:** 1 semana  
**Justificativa:** Permitir que alunos avaliem cursos com texto + fotos de projetos realizados. Aumenta prova social e engajamento.

#### 🟢 Rastreamento de Progresso em Tempo Real (Learning Analytics)
**Viabilidade:** Alta | **Impacto:** Alto | **Esforço:** 1 semana  
**Justificativa:** Dashboard expandido com: tempo total de estudo, cursos completados vs abandonados, streak de estudo, ranking entre membros.

#### 🟢 Notificações Push
**Viabilidade:** Alta | **Impacto:** Médio | **Esforço:** 2-3 dias  
**Justificativa:** Firebase Cloud Messaging (FCM) integra nativamente. Notificar sobre novos cursos, respostas a postagens, lembretes de estudo.

---

## 11. 🧪 Testes & Qualidade de Código

### Achados

#### 🔴 Crítico — Zero testes automatizados

**Problema:** Não existe nenhum arquivo de teste no projeto inteiro. Sem `*.test.js`, sem `*.spec.js`, sem diretório `__tests__/`. Sem configuração de Jest, Vitest ou qualquer test runner.

**Impacto:** Qualquer mudança pode introduzir regressões sem ser detectada. Fluxos críticos (login, matrícula, progresso) não têm cobertura.

**Solução:** 
1. Instalar Vitest + Testing Library
2. Priorizar testes para: AuthContext, ProtectedRoute, fluxo de matrícula, fluxo de postagem
3. Adicionar testes E2E com Playwright para fluxos críticos

**Esforço:** 1-2 semanas (setup + testes prioritários)

---

#### 🔴 Crítico — JavaScript puro sem TypeScript

**Arquivo(s):** `jsconfig.json` (vs `tsconfig.json`)

**Problema:** O projeto usa JavaScript puro. Sem tipos em nenhum lugar — props de componentes, retornos de API, dados do Firestore são todos untyped.

**Impacto:** Bugs de tipo silenciosos, autocompletar limitado, refatorações arriscadas.

**Solução:** Migrar incrementalmente para TypeScript. Começar com `@ts-check` em arquivos críticos, depois converter `.js` → `.tsx`.

**Esforço:** 2-3 semanas (migração gradual)

---

#### 🔴 Crítico — Múltiplos componentes com 200-360 linhas

**Problema:** Vários arquivos ultrapassam 300 linhas com lógica mista:
- `cursos/page.js` — 362 linhas (inclui 2 componentes de card inline + página)
- `configuracoes/page.js` — 338 linhas (4 abas em um componente)
- `dashboard/page.js` — 254 linhas
- `assistir/page.js` — 226 linhas
- `onboarding/page.js` — 247 linhas

**Solução:** Extrair componentes internos para arquivos separados. Extrair lógica de data fetching para custom hooks.

**Esforço:** 2-3 dias

---

#### 🟡 Melhoria — Linting mínimo — sem Prettier, sem regras custom

**Arquivo(s):** `eslint.config.mjs`

**Problema:** A configuração ESLint usa apenas `eslint-config-next/core-web-vitals` sem nenhuma regra adicional. Sem Prettier configurado. Sem regras para imports, unused variables, ou consistência de código.

**Solução:** Adicionar Prettier + eslint-plugin-import + regras para no-unused-vars, no-console.

**Esforço:** 2 horas

---

#### 🟡 Melhoria — Padrão de data fetching inconsistente

**Problema:** Cada página implementa seu próprio padrão de carregamento:
- Algumas usam `onSnapshot` (real-time): comunidade, comentários
- Outras usam `getDocs` (one-shot): cursos, projetos, dashboard
- Sem abstração compartilhada, sem cache, sem retry

**Solução:** Criar hook customizado `useFirestoreQuery` que encapsula loading/error/data states.

**Esforço:** 1-2 dias

---

#### 🟡 Melhoria — Inline styles duplicados extensivamente

**Problema:** O mesmo padrão de estilo é repetido dezenas de vezes:
```javascript
// Este padrão aparece em ~15 lugares diferentes:
style={{
  backgroundColor: "var(--color-background-secondary)",
  border: "1px solid var(--color-border-default)",
  borderRadius: "6px",
  padding: "24px",
}}
```

**Solução:** Extrair para classes CSS ou componentes wrapper reutilizáveis.

**Esforço:** Incluído na refatoração de estilos

---

#### 🟢 Oportunidade — Adicionar Husky + lint-staged para validação pré-commit

**Solução:** Garantir que código non-linted ou non-formatted não seja commitado.

**Esforço:** 1 hora

---

## 12. 🏗️ Arquitetura & Escalabilidade

### Achados

#### 🔴 Crítico — `output: "export"` elimina capacidades fundamentais do Next.js

**Arquivo(s):** `next.config.mjs` (L3)

**Problema:** A configuração `output: "export"` gera um site 100% estático. Isso desabilita:
- Server Components (rendering no servidor)
- API Routes / Route Handlers
- Server Actions
- ISR / SSR dinâmico
- Image Optimization
- Middleware
- Headers/redirects dinâmicos

Efetivamente, o Next.js está sendo usado como um React SPA com file-based routing.

**Impacto:** Impossível implementar: autenticação server-side, API própria, SSR para SEO, image optimization, rate limiting, cache no servidor.

**Solução:** Avaliar se `output: "export"` é realmente necessário. Se o deploy é no Firebase Hosting, migrar para Cloud Run com Next.js server ou usar Firebase App Hosting (suporta Next.js nativo). Isso desbloquearia Server Components, API routes e image optimization.

**Esforço:** 2-3 dias (migração de hosting) + 1-2 semanas (refatoração para usar capabilities)

---

#### 🔴 Crítico — Toda lógica de negócio misturada com UI nos componentes de página

**Problema:** Cada `page.js` contém: declaração de state, data fetching, event handlers, formatação de dados, e renderização — tudo em um único componente monolítico. Zero separação de responsabilidades.

**Exemplo em `dashboard/page.js`:**
- State declarations (L18-20)
- Data fetching useEffect #1 com lógica de negócio complexa (L25-69)
- Data fetching useEffect #2 (L72-83)
- 170 linhas de JSX com estilos inline

**Solução:** Implementar padrão container/presentational:
1. Custom hooks para data fetching (`useDashboardData`, `useCursos`)
2. Componentes de UI puros que recebem dados via props
3. Containers que conectam hooks e UI

**Esforço:** 2-3 semanas

---

#### 🔴 Crítico — Sem estratégia de cache — cada navegação refaz todas as queries

**Problema:** Nenhum mecanismo de cache:
- Sem React Query / SWR / TanStack Query
- Sem Next.js cache (desabilitado pelo `output: "export"`)
- Cada vez que o usuário navega para `/app/cursos`, TODOS os cursos são buscados novamente
- Voltar ao dashboard refaz todas as queries de progresso

**Impacto:** Latência desnecessária, custos de leitura Firestore dobrados/triplicados, experiência de navegação lenta.

**Solução:** Implementar TanStack Query (React Query) com cache policy adequada:
```javascript
// useQuery com staleTime de 5 minutos
const { data: cursos } = useQuery({
  queryKey: ['cursos', 'publicados'],
  queryFn: () => fetchCursosPublicados(),
  staleTime: 5 * 60 * 1000,
});
```

**Esforço:** 2-3 dias (setup + migração das queries principais)

---

#### 🟡 Melhoria — Estrutura de pastas mistura conceitos

**Problema:** A pasta `src/app/app/` é confusa — `app` dentro de `app`. Isso ocorre porque Next.js usa `src/app/` como root, e a plataforma autenticada vive em `/app/*`. O resultado é `src/app/app/dashboard/page.js`.

**Solução:** Renomear a rota autenticada para `/platform/` ou `/p/` para evitar confusão com a pasta App Router.

**Esforço:** 2 horas (mas requer atualizar todos os links e redirects)

---

#### 🟡 Melhoria — AuthContext é o único gerenciamento de estado global

**Problema:** `AuthContext` fornece apenas `user`, `role` e `loading`. Não há gerenciamento de estado para cache de dados, preferências, ou estado de UI global (sidebar open/close). Cada página gerencia tudo localmente.

**Solução:** Avaliar adição de React Query para server state e Zustand para client state.

**Esforço:** 2-3 dias

---

#### 🟡 Melhoria — Firestore queries sem indexes compostos

**Problema:** Queries como `where("publicado", "==", true)` combinadas com `orderBy` podem falhar sem indexes compostos configurados no Firestore Console.

**Solução:** Verificar e criar indexes compostos necessários. Exportar configuração em `firestore.indexes.json`.

**Esforço:** 2 horas

---

#### 🟢 Oportunidade — Implementar padrão Repository para abstração do Firestore

**Solução:** Criar camada de abstração (`src/repositories/`) que encapsula todas as operações Firestore, facilitando migração futura e testabilidade.

**Esforço:** 1 semana

---

## 13. 🔍 SEO & Descoberta

### Achados

#### 🔴 Crítico — Metadata estática e genérica para TODAS as páginas

**Arquivo(s):** `src/app/layout.js` (L23-26)

**Problema:** Existe apenas um metadata object para toda a aplicação:

```javascript
export const metadata = {
  title: "Lúmina Platform",
  description: "Plataforma de aprendizado Lúmina Lab",
};
```

Nenhuma página individual exporta metadata dinâmico. Nenhuma página de curso, projeto ou episódio tem title/description específico.

**Impacto:** Todas as páginas compartilham o mesmo título e descrição nos resultados de busca — SEO terrível.

**Solução:** Adicionar `generateMetadata()` em cada `page.js` com dados dinâmicos. **PORÉM**: como o app usa `output: "export"`, metadados dinâmicos que dependem de dados async (como título do curso) **não funcionam** em static export para rotas dinâmicas.

**Esforço:** 4 horas (metadados estáticos por seção) — completo requer remoção de `output: "export"`

---

#### 🔴 Crítico — Zero sitemap e zero robots.txt

**Problema:** Nenhum arquivo `sitemap.xml`, `sitemap.js`, ou `robots.txt` existe no projeto. Mecanismos de busca não têm mapa do site para crawling.

**Impacto:** Indexação lenta e incompleta. Páginas podem nunca ser descobertas pelo Google.

**Solução:**
```javascript
// src/app/sitemap.js
export default function sitemap() {
  return [
    { url: 'https://lumina-lab.com', lastModified: new Date() },
    { url: 'https://lumina-lab.com/login', lastModified: new Date() },
    { url: 'https://lumina-lab.com/cadastro', lastModified: new Date() },
    // ...
  ];
}
```
```
// public/robots.txt
User-agent: *
Allow: /
Sitemap: https://lumina-lab.com/sitemap.xml
```

**Esforço:** 2 horas

---

#### 🔴 Crítico — Zero structured data (JSON-LD)

**Problema:** Nenhuma página implementa structured data. Cursos poderiam usar `Course` schema, eventos `Event`, podcasts `PodcastEpisode`.

**Impacto:** Sem rich snippets nos resultados de busca. Oportunidade perdida de aparecer como "Course" com rating, duração etc.

**Solução:** Adicionar JSON-LD via `<script type="application/ld+json">` em páginas de curso, evento e podcast.

**Esforço:** 1 dia

---

#### 🔴 Crítico — Todo o conteúdo da plataforma é invisível para crawlers

**Problema:** Como 100% das páginas da plataforma (`/app/*`) estão protegidas por `ProtectedRoute` (requer autenticação), e todos os dados são carregados via Firebase client-side — NENHUM conteúdo de cursos, projetos ou comunidade é visível para mecanismos de busca.

**Impacto:** A plataforma é efetivamente invisível para SEO. Apenas a landing page e páginas de login/cadastro são indexáveis.

**Solução:**
1. Criar páginas públicas para catálogo de cursos (`/cursos/[slug]`) com SSG
2. Gerar páginas estáticas com dados de cursos no build time
3. Isso requer remoção de `output: "export"` e migração para SSR/ISR

**Esforço:** 1-2 semanas

---

#### 🟡 Melhoria — URLs de cursos usam query parameters em vez de slugs

**Problema:** URLs de cursos são `/app/curso/detalhes?id=abc123` em vez de `/cursos/marketing-digital`. Assistir é `/app/assistir?cursoId=abc123&aulaId=xyz`.

**Impacto:** URLs não são amigáveis, não legíveis, não compartilháveis, e ruins para SEO.

**Solução:** Migrar para rotas dinâmicas com slugs: `/cursos/[slug]` e `/cursos/[slug]/aula/[aulaSlug]`.

**Esforço:** 2-3 dias

---

#### 🟡 Melhoria — Sem Open Graph tags para compartilhamento social

**Problema:** Sem OG tags customizadas por página. Compartilhar um link de curso no WhatsApp/LinkedIn mostra apenas "Lúmina Platform".

**Solução:** Adicionar OG tags dinâmicas com título, descrição e thumbnail do curso.

**Esforço:** 4 horas (em conjunto com metadata fix)

---

#### 🟢 Oportunidade — Blog / Conteúdo aberto para atrair tráfego orgânico

**Solução:** Criar seção de blog público com artigos relacionados aos cursos para atrair tráfego orgânico.

**Esforço:** 1-2 semanas

---

## Roadmap de Implementação

### Sprint 1 — Críticos de Segurança & Estabilidade (Semana 1-2)

- [ ] Mover Firebase config para variáveis de ambiente
- [ ] Corrigir 18 blocos `catch {}` vazios com tratamento adequado
- [ ] Corrigir Firestore Rules para subcoleções de projetos
- [ ] Adicionar security headers no `firebase.json`
- [ ] Remover `autorEmail` de postagens
- [ ] Corrigir race conditions com cleanup em useEffects
- [ ] Adicionar `prefers-reduced-motion` suporte global
- [ ] Corrigir hierarquia de headings (h1/h2) nas páginas de login/cadastro

### Sprint 2 — Performance & Qualidade (Semana 3-4)

- [ ] Migrar `useMobile` para `matchMedia` com debounce
- [ ] Converter Google Fonts de blocking para async loading
- [ ] Implementar paginação em queries Firestore
- [ ] Instalar e configurar TanStack Query para cache
- [ ] Adicionar `aria-label` em todos os botões com ícone-only
- [ ] Corrigir botões não-funcionais (carregar mais, mídia no composer)
- [ ] Instalar Vitest + criar testes para AuthContext e ProtectedRoute
- [ ] Configurar Prettier + regras ESLint adicionais

### Sprint 3 — SEO & Arquitetura (Mês 2)

- [ ] Criar `sitemap.xml` e `robots.txt`
- [ ] Avaliar migração de `output: "export"` para SSR
- [ ] Adicionar metadata dinâmico por seção
- [ ] Implementar JSON-LD para cursos e eventos
- [ ] Migrar URLs de query params para slugs dinâmicos
- [ ] Iniciar migração de inline styles para Tailwind CSS
- [ ] Extrair componentes grandes (>300 linhas) em componentes menores
- [ ] Criar custom hooks para data fetching (`useCursos`, `useDashboard`)

### Sprint 4 — UX & Features (Mês 2-3)

- [ ] Implementar sistema de notificações toast
- [ ] Adicionar verificação de email pós-cadastro
- [ ] Implementar busca com índice (Algolia/Typesense)
- [ ] Corrigir formulário de contato na landing page
- [ ] Implementar recomendações baseadas em interesses do onboarding
- [ ] Adicionar configurações de acessibilidade funcionais
- [ ] Proteger página de onboarding com ProtectedRoute

### Sprint 5 — IA & Escala (Mês 3+)

- [ ] Implementar busca semântica
- [ ] Adicionar PWA (manifest, service worker, offline)
- [ ] Implementar gamificação / badges
- [ ] Criar certificados compartilháveis
- [ ] Chatbot de suporte com IA
- [ ] Iniciar migração para TypeScript

---

## Apêndice

### Arquivos Analisados (60+)

**Configuração:** `package.json`, `next.config.mjs`, `firestore.rules`, `eslint.config.mjs`, `firebase.json`, `jsconfig.json`, `postcss.config.mjs`

**Core:** `src/app/layout.js`, `src/app/page.js`, `src/app/globals.css`, `src/app/not-found.js`

**Auth & Routing:** `src/lib/firebase.js`, `src/lib/AuthContext.jsx`, `src/components/ProtectedRoute.jsx`, `src/app/login/page.js`, `src/app/cadastro/page.js`, `src/app/recuperar-senha/page.js`, `src/app/onboarding/page.js`

**Platform Pages:** `src/app/app/layout.js`, `src/app/app/loading.js`, `src/app/app/dashboard/page.js`, `src/app/app/cursos/page.js`, `src/app/app/comunidade/page.js`, `src/app/app/assistir/page.js`, `src/app/app/busca/page.js`, `src/app/app/configuracoes/page.js`, `src/app/app/admin/page.js`, `src/app/app/admin/layout.js`

**Components:** `src/components/plataforma/organisms/SidebarPlatform.jsx`, `PostCard.jsx`, `PostComposer.jsx`, `CourseCard.jsx`, `AdminSidebar.jsx`, `src/components/plataforma/molecules/GlobalSearch.jsx`, `TourContextual.jsx`

**Hooks:** `src/hooks/useMobile.js`, `src/hooks/useObservadorDeIntersecao.js`

**Constants:** `src/constants/index.jsx` (25KB)

### Decisões de Arquitetura Observadas

| Decisão | Status | Comentário |
|---|---|---|
| Next.js App Router | ✅ Parcial | Correto file-based routing, mas `output: "export"` anula maioria dos benefícios |
| Firebase Client-side only | ⚠️ Funcional | Sem backend próprio, toda lógica no client — escalabilidade limitada |
| Tailwind CSS 4 | ⚠️ Subutilizado | Instalado mas usado apenas na landing page — plataforma inteira usa inline styles |
| Atomic Design (atoms/molecules/organisms) | ⚠️ Parcial | Estrutura existe mas `atoms/` está vazia, poucos `molecules`, maioria em `organisms` |
| Sem TypeScript | ❌ Risco | JavaScript puro sem tipos em projeto com 60+ arquivos |
| Sem testes | ❌ Crítico | Zero cobertura de testes |
| Sem CI/CD visível | ❌ Risco | Sem GitHub Actions, sem pipeline de deploy automatizado |

### Stack Técnica Completa

- **Framework:** Next.js 16.2.2 (App Router, Static Export)
- **UI:** React 19.2.4
- **Styling:** Tailwind CSS 4 (landing) + Inline Styles (plataforma)
- **Backend:** Firebase (Auth + Firestore) — client-side only
- **Fonts:** Montserrat, Plus Jakarta Sans, Inter (next/font/google) + Material Symbols (CDN)
- **Deploy:** Firebase Hosting (static export)
- **TypeScript:** Não
- **Testes:** Nenhum
- **Linting:** ESLint (core-web-vitals only)
