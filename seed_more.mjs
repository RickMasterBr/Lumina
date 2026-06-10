import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";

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

const novosCursos = [
  {
    titulo: "Arquitetura de Software em Node.js",
    instrutor: "Lucas Fernandes",
    descricao: "Aprenda padrões de projeto, clean architecture e como estruturar aplicações Node.js escaláveis para produção, com testes e CI/CD.",
    categoria: "Desenvolvimento",
    nivel: "Avançado",
    thumbnail: "https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=800&q=80",
    youtubePlaylistId: "",
    publicado: true,
    aulas: [ { id: "a1", titulo: "Clean Architecture", youtubeVideoId: "dQw4w9WgXcQ", duracao: "35m", ordem: 1 } ]
  },
  {
    titulo: "Liderança e Gestão de Equipes Tech",
    instrutor: "Amanda Costa",
    descricao: "Desenvolva soft skills cruciais para liderar times de tecnologia, resolver conflitos e implementar metodologias ágeis com eficiência.",
    categoria: "Negócios",
    nivel: "Intermediário",
    thumbnail: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80",
    youtubePlaylistId: "",
    publicado: true,
    aulas: [ { id: "a1", titulo: "1on1s Efetivos", youtubeVideoId: "dQw4w9WgXcQ", duracao: "20m", ordem: 1 } ]
  },
  {
    titulo: "Fundamentos de Data Science com Python",
    instrutor: "Roberto Alves",
    descricao: "Uma introdução completa à ciência de dados. Aprenda a manipular dados com Pandas, criar visualizações e treinar seu primeiro modelo de machine learning.",
    categoria: "Dados",
    nivel: "Iniciante",
    thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
    youtubePlaylistId: "",
    publicado: true,
    aulas: [ { id: "a1", titulo: "Introdução ao Pandas", youtubeVideoId: "dQw4w9WgXcQ", duracao: "40m", ordem: 1 } ]
  },
  {
    titulo: "SEO Técnico e Estratégias de Busca",
    instrutor: "Camila Ribeiro",
    descricao: "Domine os aspectos técnicos do SEO, otimização de velocidade, estruturação de dados e estratégias de conteúdo para ranquear no topo do Google.",
    categoria: "Marketing",
    nivel: "Intermediário",
    thumbnail: "https://images.unsplash.com/photo-1432888622747-4eb9a8f2c1d9?w=800&q=80",
    youtubePlaylistId: "",
    publicado: true,
    aulas: [ { id: "a1", titulo: "Core Web Vitals", youtubeVideoId: "dQw4w9WgXcQ", duracao: "25m", ordem: 1 } ]
  },
  {
    titulo: "Design Systems Escaláveis no Figma",
    instrutor: "Maria Souza",
    descricao: "Crie bibliotecas de componentes consistentes, variáveis e tokens de design no Figma que se traduzem perfeitamente para o código.",
    categoria: "Design",
    nivel: "Avançado",
    thumbnail: "https://images.unsplash.com/photo-1618761714954-0b8cd0026356?w=800&q=80",
    youtubePlaylistId: "",
    publicado: true,
    aulas: [ { id: "a1", titulo: "Tokens e Variáveis", youtubeVideoId: "dQw4w9WgXcQ", duracao: "30m", ordem: 1 } ]
  },
  {
    titulo: "React e Next.js Masterclass",
    instrutor: "Tiago Lemos",
    descricao: "Construa aplicações web ultrarrápidas utilizando as mais recentes features do React 19 e App Router do Next.js.",
    categoria: "Desenvolvimento",
    nivel: "Intermediário",
    thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80",
    youtubePlaylistId: "",
    publicado: true,
    aulas: [ { id: "a1", titulo: "Server Components", youtubeVideoId: "dQw4w9WgXcQ", duracao: "45m", ordem: 1 } ]
  },
  {
    titulo: "Finanças para Empreendedores Digitais",
    instrutor: "Fernanda Lima",
    descricao: "Entenda fluxo de caixa, precificação de produtos digitais, métricas como LTV e CAC, e como manter a saúde financeira do seu negócio online.",
    categoria: "Negócios",
    nivel: "Iniciante",
    thumbnail: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&q=80",
    youtubePlaylistId: "",
    publicado: true,
    aulas: [ { id: "a1", titulo: "CAC vs LTV", youtubeVideoId: "dQw4w9WgXcQ", duracao: "15m", ordem: 1 } ]
  },
  {
    titulo: "Engenharia de Prompts para IA",
    instrutor: "Bruno Silva",
    descricao: "Aprenda técnicas avançadas para extrair o máximo de modelos como GPT-4 e Claude. Como criar prompts sistêmicos, encadeados e com injeção de contexto.",
    categoria: "Dados",
    nivel: "Intermediário",
    thumbnail: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80",
    youtubePlaylistId: "",
    publicado: true,
    aulas: [ { id: "a1", titulo: "Chain of Thought", youtubeVideoId: "dQw4w9WgXcQ", duracao: "22m", ordem: 1 } ]
  }
];

const seedMoreData = async () => {
  try {
    console.log("Iniciando a inserção de mais 8 cursos...");

    for (const curso of novosCursos) {
      await addDoc(collection(db, "cursos"), {
        ...curso,
        criadoEm: serverTimestamp()
      });
      console.log(`- Curso "${curso.titulo}" inserido com sucesso!`);
    }

    console.log("Seeding adicional concluído!");
    process.exit(0);
  } catch (error) {
    console.error("Erro durante a inserção:", error);
    process.exit(1);
  }
};

seedMoreData();
