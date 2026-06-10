import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  setDoc,
  serverTimestamp,
  Timestamp 
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBXENTNVJb3sixD2rPOGaARvmexPyVLfWg",
  authDomain: "lumina-platform-edfe1.firebaseapp.com",
  projectId: "lumina-platform-edfe1",
  storageBucket: "lumina-platform-edfe1.firebasestorage.app",
  messagingSenderId: "820080224191",
  appId: "1:820080224191:web:38cd7578dbc2a107a6230a",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- DADOS PARA POPULAÇÃO ---

const cursos = [
  {
    titulo: "React & Next.js: Guia Completo com App Router",
    instrutor: "Tiago Lemos",
    descricao: "Domine a biblioteca mais popular do mercado. Aprenda React Hooks, Server Components, Server Actions, roteamento dinâmico e otimização completa com Next.js.",
    categoria: "Desenvolvimento",
    nivel: "Intermediário",
    thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80",
    youtubePlaylistId: "",
    publicado: true,
    aulas: [
      { id: "react_a1", titulo: "Conceitos Básicos do React 19", youtubeVideoId: "dQw4w9WgXcQ", duracao: "15m", ordem: 1 },
      { id: "react_a2", titulo: "Trabalhando com States e Effects", youtubeVideoId: "dQw4w9WgXcQ", duracao: "22m", ordem: 2 },
      { id: "react_a3", titulo: "Introdução ao Next.js e App Router", youtubeVideoId: "dQw4w9WgXcQ", duracao: "18m", ordem: 3 },
      { id: "react_a4", titulo: "React Server Components vs Client Components", youtubeVideoId: "dQw4w9WgXcQ", duracao: "25m", ordem: 4 },
      { id: "react_a5", titulo: "Server Actions na Prática", youtubeVideoId: "dQw4w9WgXcQ", duracao: "30m", ordem: 5 }
    ]
  },
  {
    titulo: "Design System Avançado no Figma",
    instrutor: "Maria Souza",
    descricao: "Crie bibliotecas escaláveis, utilize variables e tokens de design e aprenda a criar documentações que conectam o design diretamente ao desenvolvimento front-end.",
    categoria: "Design",
    nivel: "Avançado",
    thumbnail: "https://images.unsplash.com/photo-1618761714954-0b8cd0026356?w=800&q=80",
    youtubePlaylistId: "",
    publicado: true,
    aulas: [
      { id: "design_a1", titulo: "Introdução a Componentes e Variantes", youtubeVideoId: "dQw4w9WgXcQ", duracao: "20m", ordem: 1 },
      { id: "design_a2", titulo: "Tokens de Design e Variables", youtubeVideoId: "dQw4w9WgXcQ", duracao: "35m", ordem: 2 },
      { id: "design_a3", titulo: "Auto Layout Avançado", youtubeVideoId: "dQw4w9WgXcQ", duracao: "18m", ordem: 3 },
      { id: "design_a4", titulo: "Documentação e Handoff no Figma", youtubeVideoId: "dQw4w9WgXcQ", duracao: "22m", ordem: 4 }
    ]
  },
  {
    titulo: "Data Science e Analytics para Negócios",
    instrutor: "Roberto Alves",
    descricao: "Aprenda a analisar grandes volumes de dados, criar dashboards interativos e treinar modelos preditivos simples usando Python e bibliotecas populares como Pandas e Seaborn.",
    categoria: "Dados",
    nivel: "Iniciante",
    thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
    youtubePlaylistId: "",
    publicado: true,
    aulas: [
      { id: "data_a1", titulo: "Instalando o ambiente e bibliotecas", youtubeVideoId: "dQw4w9WgXcQ", duracao: "12m", ordem: 1 },
      { id: "data_a2", titulo: "Manipulação de dados com Pandas", youtubeVideoId: "dQw4w9WgXcQ", duracao: "28m", ordem: 2 },
      { id: "data_a3", titulo: "Visualização com Matplotlib e Seaborn", youtubeVideoId: "dQw4w9WgXcQ", duracao: "20m", ordem: 3 },
      { id: "data_a4", titulo: "Modelagem Preditiva Prática", youtubeVideoId: "dQw4w9WgXcQ", duracao: "30m", ordem: 4 }
    ]
  },
  {
    titulo: "Arquitetura Clean e Escalável com Node.js",
    instrutor: "Lucas Fernandes",
    descricao: "Padrões de projeto fundamentais, Clean Architecture, injeção de dependência e testes unitários. Estruture APIs Node.js que suportam milhões de acessos.",
    categoria: "Desenvolvimento",
    nivel: "Avançado",
    thumbnail: "https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=800&q=80",
    youtubePlaylistId: "",
    publicado: true,
    aulas: [
      { id: "node_a1", titulo: "Princípios SOLID aplicados", youtubeVideoId: "dQw4w9WgXcQ", duracao: "25m", ordem: 1 },
      { id: "node_a2", titulo: "Estruturando camadas da Clean Architecture", youtubeVideoId: "dQw4w9WgXcQ", duracao: "32m", ordem: 2 },
      { id: "node_a3", titulo: "Testes unitários e de integração", youtubeVideoId: "dQw4w9WgXcQ", duracao: "26m", ordem: 3 }
    ]
  },
  {
    titulo: "Tráfego Pago e Copywriting Estratégico",
    instrutor: "Camila Ribeiro",
    descricao: "Como criar campanhas de alta conversão no Meta Ads, Google Ads e estruturar copys altamente persuasivas para venda de infoprodutos e serviços.",
    categoria: "Marketing",
    nivel: "Intermediário",
    thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80",
    youtubePlaylistId: "",
    publicado: true,
    aulas: [
      { id: "mkt_a1", titulo: "Públicos e Pixel no Facebook/Meta", youtubeVideoId: "dQw4w9WgXcQ", duracao: "20m", ordem: 1 },
      { id: "mkt_a2", titulo: "Copywriting: Fórmulas de Headings", youtubeVideoId: "dQw4w9WgXcQ", duracao: "15m", ordem: 2 }
    ]
  }
];

const mentores = [
  {
    nome: "Bruna Albuquerque",
    bio: "Ex-Google. Designer de Produto especialista em interfaces mobile e Design Systems. Ajuda designers a estruturar portfólios impactantes.",
    especialidade: "Design",
    fotoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80",
    agendaUrl: "https://calendly.com",
    disponivel: true
  },
  {
    nome: "Felipe Rocha",
    bio: "Ex-Netflix. Desenvolvedor de Software especialista em escalabilidade, arquitetura backend em Node.js/Go e computação em nuvem AWS.",
    especialidade: "Desenvolvimento",
    fotoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
    agendaUrl: "https://calendly.com",
    disponivel: true
  },
  {
    nome: "Gabriela Ramos",
    bio: "Product Manager Senior no Nubank. Mentora de liderança de produtos, estratégias de crescimento (Growth) e metodologias ágeis.",
    especialidade: "Carreira",
    fotoUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80",
    agendaUrl: "https://calendly.com",
    disponivel: true
  },
  {
    nome: "Juliana Dias",
    bio: "Especialista em Growth Marketing e SEO Técnico. Conduziu lançamentos digitais de grande escala e ensina aquisição de tráfego orgânico.",
    especialidade: "Marketing",
    fotoUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80",
    agendaUrl: "https://calendly.com",
    disponivel: true
  }
];

const projetos = [
  {
    titulo: "Redesign de Aplicativo Mobile de Finanças",
    descricao: "Fintech de rápido crescimento busca designers para reestruturar as telas principais do seu aplicativo mobile focado em microinvestimentos.",
    cliente: "Fintech Co.",
    categoria: "Design",
    status: "aberto",
    vagas: 2,
    thumbnail: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&q=80",
    tags: ["Figma", "UI/UX", "Mobile"],
    publicado: true
  },
  {
    titulo: "Plataforma E-commerce Open Source React",
    descricao: "Oportunidade para desenvolvedores frontend React criarem uma plataforma de e-commerce moderna com suporte a carrinho, checkout e histórico de pedidos.",
    cliente: "Lúmina Open Source",
    categoria: "Desenvolvimento",
    status: "aberto",
    vagas: 3,
    thumbnail: "https://images.unsplash.com/photo-1557821552-17105176677c?w=800&q=80",
    tags: ["React", "Next.js", "Tailwind"],
    publicado: true
  },
  {
    titulo: "Dashboard Analytics para Redes de Varejo",
    descricao: "Precisamos estruturar um pipeline de dados básico e uma tela de dashboard analítico que mostre faturamento diário, produtos mais vendidos e previsão de estoque.",
    cliente: "Mercado Lider",
    categoria: "Dados",
    status: "em_andamento",
    vagas: 2,
    thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
    tags: ["Python", "Pandas", "PowerBI"],
    publicado: true
  },
  {
    titulo: "Campanha Integrada de Marketing Digital B2B",
    descricao: "Criação de copys, estruturação de funil de vendas, e testes A/B de anúncios focados em capturar leads qualificados para uma empresa de software corporativo.",
    cliente: "SaaS Enterprise",
    categoria: "Marketing",
    status: "concluido",
    vagas: 1,
    thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80",
    tags: ["Copywriting", "Meta Ads", "SEO"],
    publicado: true
  }
];

const episodios = [
  {
    titulo: "Lúmina Lab #14 - Como estruturar um Design System do Zero",
    descricao: "Convidamos Maria Souza para desmistificar o que é e como construir um Design System eficiente no Figma e integrá-lo com React.",
    embedUrl: "https://open.spotify.com/embed/episode/7makk4oTQel546B0PZlVR5",
    plataforma: "spotify",
    duracao: "32min",
    publicado: true
  },
  {
    titulo: "Lúmina Lab #15 - O Futuro do Frontend com Next.js 16",
    descricao: "Debate técnico sobre as novidades do React 19, Server Actions e as mudanças trazidas pela nova arquitetura de frameworks web.",
    embedUrl: "https://open.spotify.com/embed/episode/7makk4oTQel546B0PZlVR5",
    plataforma: "spotify",
    duracao: "45min",
    publicado: true
  },
  {
    titulo: "Lúmina Lab #16 - Transição de Carreira para Dados",
    descricao: "Conversa com Roberto Alves contando sua trajetória de administrador de empresas a cientista de dados e dando as melhores dicas de estudos.",
    embedUrl: "https://open.spotify.com/embed/episode/7makk4oTQel546B0PZlVR5",
    plataforma: "spotify",
    duracao: "28min",
    publicado: true
  }
];

const eventos = [
  {
    titulo: "Lúmina Hackathon 2026: Inteligência Artificial",
    descricao: "Participe do nosso Hackathon de 48h focado em criar soluções inovadoras que utilizem LLMs (como GPT-4 e Claude) para educação ou produtividade. Premiações exclusivas!",
    data: Timestamp.fromDate(new Date("2026-10-15T09:00:00Z")),
    imagemUrl: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&q=80",
    inscritos: []
  },
  {
    titulo: "Workshop Prático: Figma Variables & Tokens",
    descricao: "Aprenda a aplicar as novas variáveis do Figma para cores, espaçamentos e modos claro/escuro. Ideal para designers que querem otimizar seu handoff técnico.",
    data: Timestamp.fromDate(new Date("2026-08-20T19:30:00Z")),
    imagemUrl: "https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?w=800&q=80",
    inscritos: []
  },
  {
    titulo: "Webinar: Boas Práticas em APIs com Clean Architecture",
    descricao: "Evento online gratuito detalhando o fluxo de dados em uma arquitetura limpa em Node.js com TypeScript. Entenda controladores, repositórios e entidades.",
    data: Timestamp.fromDate(new Date("2026-06-18T20:00:00Z")),
    imagemUrl: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&q=80",
    inscritos: []
  },
  {
    titulo: "Talk Presencial: Como conseguir vagas internacionais em Tech",
    descricao: "Dicas sobre formatação de currículo em inglês, otimização de perfil do LinkedIn, preparativos para entrevistas técnicas e comportamentais.",
    data: Timestamp.fromDate(new Date("2026-03-10T19:00:00Z")), // Passado
    imagemUrl: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&q=80",
    inscritos: []
  }
];

const postagensMembro = [
  {
    autorNome: "Bruna Albuquerque",
    autorId: "user_bruna",
    conteudo: "Gente, acabei de liberar um horário extra na minha agenda de mentoria para esta semana! Foco total em revisão de portfólios de UI/UX. Quem tiver interesse, o link está no meu perfil. Bora acelerar! 🚀✨",
    likes: ["user_mock_1", "user_mock_2"],
    comentarios: [
      { autorNome: "Felipe Rocha", autorId: "user_felipe", conteudo: "Recomendo muito a mentoria da Bruna! Me ajudou a melhorar 100% a comunicação visual dos meus projetos." }
    ]
  },
  {
    autorNome: "Felipe Rocha",
    autorId: "user_felipe",
    conteudo: "Dica rápida para desenvolvedores Node.js backend: sempre que forem lidar com logs em produção, evitem console.log direto. Ele é síncrono no Node e pode afetar a performance! Usem bibliotecas como Winston ou Pino. 💻⚙️",
    likes: ["user_mock_3"],
    comentarios: [
      { autorNome: "Tiago Lemos", autorId: "react_tiago", conteudo: "Excelente dica Felipe! O Winston salva vidas em depurações em produção." }
    ]
  },
  {
    autorNome: "Camila Ribeiro",
    autorId: "user_camila",
    conteudo: "Lúmina Hackathon 2026 confirmado para Outubro! Quem aí já começou a montar seus times? Estou pensando em focar em uma ferramenta voltada para IA generativa em e-commerce. Quem quiser se juntar, me manda DM! 💡",
    likes: ["user_mock_1", "user_mock_4", "user_mock_5"],
    comentarios: [
      { autorNome: "Felipe Rocha", autorId: "user_felipe", conteudo: "Ideia sensacional Camila! Conta comigo no backend." },
      { autorNome: "Juliana Dias", autorId: "user_juliana", conteudo: "Consigo apoiar na estruturação da proposta de valor e pitch! Vamos conversar." }
    ]
  },
  {
    autorNome: "Guilherme Santos",
    autorId: "user_mock_1",
    conteudo: "Finalizei ontem o curso de React & Next.js aqui na plataforma Lúmina! O módulo de Next Server Components do Tiago é sensacional. Acabei de receber meu certificado e já adicionei no LinkedIn. Rumo aos próximos! 🎓🎉",
    likes: ["react_tiago", "user_mock_2"],
    comentarios: []
  }
];

// --- SEED EXECUTION ---

const seedFull = async () => {
  try {
    console.log("=== INICIANDO POPULAÇÃO COMPLETA DA PLATAFORMA ===");

    // 1. Encontrar o usuário logado se houver
    console.log("\nProcurando usuários existentes no banco...");
    const userSnapshot = await getDocs(collection(db, "usuarios"));
    const users = userSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    const targetUser = users.length > 0 ? users[0] : null;

    if (targetUser) {
      console.log(`> Usuário encontrado: ${targetUser.nome} (ID: ${targetUser.id}). Iremos matricular e configurar progresso para ele.`);
    } else {
      console.log("> Nenhum usuário encontrado no Firestore. Você deve criar uma conta primeiro no app para gerar dados de progresso e certificados.");
    }

    // 2. Inserir Cursos
    console.log("\nInserindo cursos...");
    const cursosCriados = [];
    for (const curso of cursos) {
      const docRef = await addDoc(collection(db, "cursos"), {
        ...curso,
        criadoEm: serverTimestamp()
      });
      console.log(`- Curso inserido: "${curso.titulo}" (ID: ${docRef.id})`);
      cursosCriados.push({ id: docRef.id, ...curso });
    }

    // 3. Inserir Mentores
    console.log("\nInserindo mentores...");
    for (const mentor of mentores) {
      const docRef = await addDoc(collection(db, "mentores"), {
        ...mentor,
        criadoEm: serverTimestamp()
      });
      console.log(`- Mentor inserido: "${mentor.nome}" (ID: ${docRef.id})`);
    }

    // 4. Inserir Projetos
    console.log("\nInserindo projetos...");
    for (const projeto of projetos) {
      const docRef = await addDoc(collection(db, "projetos"), {
        ...projeto,
        criadoEm: serverTimestamp()
      });
      console.log(`- Projeto inserido: "${projeto.titulo}" (ID: ${docRef.id})`);
    }

    // 5. Inserir Podcasts
    console.log("\nInserindo episódios de podcasts...");
    for (const ep of episodios) {
      const docRef = await addDoc(collection(db, "episodios"), {
        ...ep,
        publicadoEm: serverTimestamp()
      });
      console.log(`- Episódio inserido: "${ep.titulo}" (ID: ${docRef.id})`);
    }

    // 6. Inserir Eventos
    console.log("\nInserindo eventos...");
    for (const ev of eventos) {
      // Adiciona o usuário logado como inscrito a alguns eventos
      const inscritos = (targetUser && Math.random() > 0.4) ? [targetUser.id] : [];
      const docRef = await addDoc(collection(db, "eventos"), {
        ...ev,
        inscritos
      });
      console.log(`- Evento inserido: "${ev.titulo}" (ID: ${docRef.id})`);
    }

    // 7. Inserir Postagens da Comunidade & Comentários
    console.log("\nInserindo postagens na comunidade...");
    for (const post of postagensMembro) {
      const { comentarios, ...postData } = post;
      
      // Adiciona likes do usuário logado se aplicável
      if (targetUser && Math.random() > 0.5) {
        postData.likes.push(targetUser.id);
      }

      const postRef = await addDoc(collection(db, "postagens"), {
        ...postData,
        createdAt: serverTimestamp()
      });
      console.log(`- Post inserido por "${post.autorNome}" (ID: ${postRef.id})`);

      if (comentarios && comentarios.length > 0) {
        for (const comment of comentarios) {
          await addDoc(collection(db, "postagens", postRef.id, "comentarios"), {
            ...comment,
            createdAt: serverTimestamp()
          });
          console.log(`  └─ Comentário de "${comment.autorNome}" adicionado.`);
        }
      }
    }

    // 8. Configurar Progresso e Certificados para o usuário
    if (targetUser && cursosCriados.length >= 2) {
      console.log(`\nConfigurando progresso e certificados para o usuário ${targetUser.nome}...`);

      const cursoConcluido = cursosCriados[0]; // Curso React & Next.js
      const cursoEmAndamento = cursosCriados[1]; // Design System Figma
      const cursoNaoIniciado = cursosCriados[2]; // Data Science

      // Atualiza o documento principal do usuário matriculando-o
      const userRef = doc(db, "usuarios", targetUser.id);
      await updateDoc(userRef, {
        cursosMatriculados: [cursoConcluido.id, cursoEmAndamento.id, cursoNaoIniciado.id],
        skills: ["React", "Next.js", "Javascript", "Figma", "UI/UX", "Clean Code"],
        interesses: ["Desenvolvimento", "Design"]
      });
      console.log("- Atualizado documento de usuário com matrículas, habilidades e interesses.");

      // 8a. Criar progresso 100% (Concluído) -> Gera Certificado
      const aulasAssistidasCompletas = cursoConcluido.aulas.map(a => a.id);
      await setDoc(doc(db, "usuarios", targetUser.id, "progresso", cursoConcluido.id), {
        aulasAssistidas: aulasAssistidasCompletas,
        concluidoEm: Timestamp.fromDate(new Date())
      });
      console.log(`- Progresso do curso "${cursoConcluido.titulo}" definido como 100% concluído.`);

      // 8b. Criar progresso 50% (Em andamento)
      const aulasAssistidasParciais = cursoEmAndamento.aulas.slice(0, 2).map(a => a.id);
      await setDoc(doc(db, "usuarios", targetUser.id, "progresso", cursoEmAndamento.id), {
        aulasAssistidas: aulasAssistidasParciais
      });
      console.log(`- Progresso do curso "${cursoEmAndamento.titulo}" definido como em andamento (50%).`);

      // 8c. Criar notas mockadas no curso
      await setDoc(doc(db, "usuarios", targetUser.id, "notas", cursoConcluido.id), {
        aulas: {
          [cursoConcluido.aulas[0].id]: "Anotação da primeira aula: Entender bem os Server Components e a renderização no servidor.",
          [cursoConcluido.aulas[1].id]: "Anotação da segunda aula: Trabalhar bem com states locais para componentes dinâmicos do cliente."
        }
      });
      console.log(`- Anotações adicionadas ao curso "${cursoConcluido.titulo}".`);
    }

    console.log("\n=== SEED COMPLETO E EXTRAÇÃO DE DADOS EXECUTADAS COM SUCESSO! ===");
    process.exit(0);
  } catch (error) {
    console.error("\nErro catastrófico durante o seeding:", error);
    process.exit(1);
  }
};

seedFull();
