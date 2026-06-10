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

const seedData = async () => {
  try {
    console.log("Iniciando o processo de seeding...");

    // Cursos
    console.log("Populando cursos...");
    await addDoc(collection(db, "cursos"), {
      titulo: "Introdução ao Marketing Digital",
      instrutor: "João Silva",
      descricao: "Aprenda os conceitos básicos do marketing digital, incluindo SEO, redes sociais e tráfego pago.",
      categoria: "Marketing",
      nivel: "Iniciante",
      thumbnail: "https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=800&q=80",
      youtubePlaylistId: "",
      publicado: true,
      criadoEm: serverTimestamp(),
      aulas: [
        { id: "aula_1", titulo: "O que é Marketing Digital?", youtubeVideoId: "dQw4w9WgXcQ", duracao: "10m", ordem: 1 },
        { id: "aula_2", titulo: "Estratégias de SEO", youtubeVideoId: "dQw4w9WgXcQ", duracao: "15m", ordem: 2 }
      ]
    });

    await addDoc(collection(db, "cursos"), {
      titulo: "Design UI/UX Avançado",
      instrutor: "Maria Souza",
      descricao: "Domine as ferramentas e processos de design de interfaces modernas.",
      categoria: "Design",
      nivel: "Avançado",
      thumbnail: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80",
      youtubePlaylistId: "",
      publicado: true,
      criadoEm: serverTimestamp(),
      aulas: [
        { id: "aula_1", titulo: "Teoria das Cores", youtubeVideoId: "dQw4w9WgXcQ", duracao: "20m", ordem: 1 }
      ]
    });

    // Projetos
    console.log("Populando projetos...");
    await addDoc(collection(db, "projetos"), {
      titulo: "Redesign de App Mobile",
      descricao: "Precisamos de um redesign completo para nosso aplicativo de finanças pessoais.",
      cliente: "Fintech Co",
      categoria: "Design",
      status: "aberto",
      vagas: 2,
      thumbnail: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&q=80",
      tags: ["Figma", "UI", "Mobile"],
      publicado: true,
      criadoEm: serverTimestamp()
    });

    await addDoc(collection(db, "projetos"), {
      titulo: "Campanha de Lançamento",
      descricao: "Buscamos especialistas em tráfego para lançamento de infoproduto.",
      cliente: "EducaTech",
      categoria: "Marketing",
      status: "em_andamento",
      vagas: 1,
      thumbnail: "https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=800&q=80",
      tags: ["Tráfego Pago", "Facebook Ads"],
      publicado: true,
      criadoEm: serverTimestamp()
    });

    // Mentores
    console.log("Populando mentores...");
    await addDoc(collection(db, "mentores"), {
      nome: "Carlos Oliveira",
      bio: "Especialista em desenvolvimento web e arquitetura de software com 10 anos de experiência.",
      especialidade: "Desenvolvimento",
      fotoUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80",
      agendaUrl: "https://calendly.com",
      disponivel: true,
      criadoEm: serverTimestamp()
    });

    await addDoc(collection(db, "mentores"), {
      nome: "Ana Costa",
      bio: "Mentora de carreira e especialista em branding pessoal.",
      especialidade: "Carreira",
      fotoUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80",
      agendaUrl: "https://calendly.com",
      disponivel: true,
      criadoEm: serverTimestamp()
    });

    // Episódios (Podcast)
    console.log("Populando episódios...");
    await addDoc(collection(db, "episodios"), {
      titulo: "Como começar na área de tecnologia",
      descricao: "Dicas valiosas para quem está dando os primeiros passos em TI.",
      embedUrl: "https://open.spotify.com/embed/episode/7makk4oTQel546B0PZlVR5",
      plataforma: "spotify",
      duracao: "45min",
      publicado: true,
      publicadoEm: serverTimestamp()
    });

    console.log("Seeding concluído com sucesso!");
    process.exit(0);
  } catch (error) {
    console.error("Erro durante o seeding:", error);
    process.exit(1);
  }
};

seedData();
