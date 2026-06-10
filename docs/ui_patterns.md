# Padrões de Interface (UI Patterns) - Lúmina Premium Learning

Este documento é vivo e registrará todas as decisões de design arquitetural e estética tomadas ao longo do projeto. Seu propósito é garantir consistência (orgânica e premium) para todas as futuras alterações e componentes criados.

## 1. Layout Base (Estrutura Principal)

- **Sidebar Lateral (Padrão Global)**: 
  - A plataforma adota uma barra de navegação lateral (`SidebarPlatform`) à esquerda, fixa no desktop.
  - O antigo Top Navbar (`GlobalNav`) foi descontinuado para telas internas da aplicação, sendo substituído por um modelo expansivo e "immersive".
  - **Mobile**: A sidebar recolhe para uma "gaveta" oculta e uma Header simples é mostrada no topo (com o Logo e um botão de menu *Hambúrguer* minimalista).

- **Largura 100% Expansiva**:
  - Diferente do layout legado que enjaulava o conteúdo em max-widths arbitrárias (ex: `maxWidth: 1200px`), os contêineres principais de páginas (Cursos, Dashboard, etc.) devem herdar o espaço disponível integralmente (100% de largura e `flex: 1`).
  - O `padding` deve garantir respiro ao redor do conteúdo, mas o contêiner mãe deve ser full-width para aproveitar telas ultra-wide.

## 2. Padrões Visuais (Premium Feel)

- **Cartões com Efeito "Netflix" (Bento Grids & Hover)**:
  - Todas as listas de conteúdo interagível (Cursos, Trilhas, Aulas) utilizam o conceito de cartões modulares.
  - Para evitar saltos (Layout Shift), os cartões adotam o padrão de **Base Estática + Gaveta Suspensa**:
    - **Delay no hover**: A expansão exige repouso intencional (`0.4s` de delay) para não ativar acidentalmente se o usuário só passar o mouse de relance.
    - **Scale**: O card inteiro sofre `transform: scale(1.08)` para criar saliência 3D.
    - **Z-Index Dinâmico**: Durante a animação, o `z-index` sobe para o card ficar acima dos vizinhos.
    - **Posicionamento Absoluto na Gaveta**: A informação extra revelada é posicionada via `position: absolute` na base do card, para não empurrar os demais cartões ao crescer.

- **Estilos Visuais**:
  - **Bordas mais secas**: Utiliza-se borderRadius enxuto (ex: `6px` a `8px`) ao invés de bordas super-arredondadas. Traz maturidade corporativa.
  - **Glassmorphism e Sombras Pesadas**: Elementos sobrepostos (Gavetas expandidas) aplicam sombras ricas (`0 20px 40px rgba(0,0,0,0.6)`) sobre fundos opacos profundos (`var(--color-background-secondary)`).
  - **Dark Mode Orgânico**: As cores de fundo tendem para roxos/azuis quase pretos (`#15121b`), evitando o cinza/preto absoluto, resultando em mais profundidade.

## 3. Comportamentos de UI

- **Botões Dinâmicos**: Botões de `Play` e CTAs (`Acessar Curso`) dentro dos cartões reagem paralelamente ao hover do contêiner pai, expandindo ligeiramente (scale) para convidar ao clique.
- **Micro-animações**: Utilizar curvas de bezier fluídas (ex: `cubic-bezier(0.25, 1, 0.5, 1)`) nas transições para simular aceleração física realista.

---
*(Nota: Sempre consulte e atualize este documento antes de criar ou refatorar layouts complexos na plataforma)*
