import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import BottomNavigation from "@/components/BottomNavigation";
import { Heart, MessageCircle, Filter, Search, Settings } from "lucide-react";
import { formatTimeAgo } from "@/lib/utils";
import type { Match, Message, Profile } from "@shared/schema";
import mixLogo from "@assets/Logo_MIX_horizontal_1752607947932.png";

type Conversation = {
  match: Match;
  lastMessage: Message | null;
  profile: Profile;
};

export default function Messages() {
  const [, setLocation] = useLocation();
  const [currentUserId] = useState(1);

  // Função para embaralhar array
  const shuffleArray = (array: any[]) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  // Expandida base de perfis brasileiros
  const allProfiles: Conversation[] = [
    {
      match: { id: 1, userId: 1, targetId: 2, isMatch: true, createdAt: new Date() },
      profile: { 
        id: 2, 
        name: "Maria Silva", 
        age: 28, 
        bio: "Advogada, amo viajar e conhecer culturas", 
        photos: ["https://images.unsplash.com/photo-1494790108755-2616b9e0e2cb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=400&q=80"], 
        location: "São Paulo, SP",
        interests: ["Viagem", "Café", "Música"],
        minAge: 25,
        maxAge: 35,
        maxDistance: 50,
        userId: 2
      },
      lastMessage: { 
        id: 1, 
        matchId: 1, 
        senderId: 2, 
        content: "Oi! Tudo bem? Adorei seu perfil! 😊", 
        createdAt: new Date(Date.now() - 30 * 60 * 1000) // 30 minutes ago
      }
    },
    {
      match: { id: 2, userId: 1, targetId: 3, isMatch: true, createdAt: new Date() },
      profile: { 
        id: 3, 
        name: "Ana Costa", 
        age: 25, 
        bio: "Designer gráfica, apaixonada por arte", 
        photos: ["https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face"], 
        location: "Rio de Janeiro, RJ",
        interests: ["Livros", "Cinema", "Arte"],
        minAge: 23,
        maxAge: 32,
        maxDistance: 30,
        userId: 3
      },
      lastMessage: { 
        id: 2, 
        matchId: 2, 
        senderId: 3, 
        content: "Que legal! Também adoro viajar. Qual foi sua última viagem?", 
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
      }
    },
    {
      match: { id: 3, userId: 1, targetId: 4, isMatch: true, createdAt: new Date() },
      profile: { 
        id: 4, 
        name: "Carlos Oliveira", 
        age: 30, 
        bio: "Engenheiro, cinéfilo e chef nas horas vagas", 
        photos: ["https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face"], 
        location: "Belo Horizonte, MG",
        interests: ["Aventura", "Tecnologia", "Esportes"],
        minAge: 25,
        maxAge: 35,
        maxDistance: 40,
        userId: 4
      },
      lastMessage: { 
        id: 3, 
        matchId: 3, 
        senderId: 1, 
        content: "Perfeito! Vamos marcar então. Que tal amanhã?", 
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day ago
      }
    },
    {
      match: { id: 4, userId: 1, targetId: 5, isMatch: true, createdAt: new Date() },
      profile: { 
        id: 5, 
        name: "Bruno Santos", 
        age: 27, 
        bio: "Médico, gosto de esportes e natureza", 
        photos: ["https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face"], 
        location: "Salvador, BA",
        interests: ["Design", "Arte", "Fotografia"],
        minAge: 24,
        maxAge: 32,
        maxDistance: 35,
        userId: 5
      },
      lastMessage: null // New match, no messages yet
    },
    {
      match: { id: 5, userId: 1, targetId: 6, isMatch: true, createdAt: new Date() },
      profile: { 
        id: 6, 
        name: "Fernanda Lima", 
        age: 26, 
        bio: "Jornalista, adoro música e festivais", 
        photos: ["https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&h=400&fit=crop&crop=face"], 
        location: "Fortaleza, CE",
        interests: ["Música", "Jornalismo", "Festivais"],
        minAge: 24,
        maxAge: 32,
        maxDistance: 35,
        userId: 6
      },
      lastMessage: null // New match, no messages yet
    },
    {
      match: { id: 6, userId: 1, targetId: 7, isMatch: true, createdAt: new Date() },
      profile: { 
        id: 7, 
        name: "Ricardo Pinto", 
        age: 29, 
        bio: "Arquiteto, apaixonado por design", 
        photos: ["https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face"], 
        location: "Curitiba, PR",
        interests: ["Arquitetura", "Design", "Arte"],
        minAge: 26,
        maxAge: 34,
        maxDistance: 40,
        userId: 7
      },
      lastMessage: null // New match, no messages yet
    },
    {
      match: { id: 7, userId: 1, targetId: 8, isMatch: true, createdAt: new Date() },
      profile: { 
        id: 8, 
        name: "Juliana Rocha", 
        age: 24, 
        bio: "Professora de yoga, ama a natureza", 
        photos: ["https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=400&h=400&fit=crop&crop=face"], 
        location: "Florianópolis, SC",
        interests: ["Yoga", "Natureza", "Meditação"],
        minAge: 22,
        maxAge: 30,
        maxDistance: 25,
        userId: 8
      },
      lastMessage: null
    },
    {
      match: { id: 8, userId: 1, targetId: 9, isMatch: true, createdAt: new Date() },
      profile: { 
        id: 9, 
        name: "Gabriel Pereira", 
        age: 31, 
        bio: "Desenvolvedor, guitarrista e gamer", 
        photos: ["https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=400&h=400&fit=crop&crop=face"], 
        location: "Porto Alegre, RS",
        interests: ["Tecnologia", "Música", "Games"],
        minAge: 25,
        maxAge: 35,
        maxDistance: 50,
        userId: 9
      },
      lastMessage: null
    },
    {
      match: { id: 9, userId: 1, targetId: 10, isMatch: true, createdAt: new Date() },
      profile: { 
        id: 10, 
        name: "Camila Ferreira", 
        age: 23, 
        bio: "Estudante de psicologia, adora dançar", 
        photos: ["https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=400&fit=crop&crop=face"], 
        location: "Recife, PE",
        interests: ["Psicologia", "Dança", "Teatro"],
        minAge: 21,
        maxAge: 28,
        maxDistance: 30,
        userId: 10
      },
      lastMessage: null
    },
    {
      match: { id: 10, userId: 1, targetId: 11, isMatch: true, createdAt: new Date() },
      profile: { 
        id: 11, 
        name: "Lucas Martins", 
        age: 32, 
        bio: "Chef de cozinha, amante da gastronomia", 
        photos: ["https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop&crop=face"], 
        location: "Brasília, DF",
        interests: ["Gastronomia", "Culinária", "Vinhos"],
        minAge: 28,
        maxAge: 38,
        maxDistance: 40,
        userId: 11
      },
      lastMessage: null
    },
    {
      match: { id: 11, userId: 1, targetId: 12, isMatch: true, createdAt: new Date() },
      profile: { 
        id: 12, 
        name: "Larissa Alves", 
        age: 25, 
        bio: "Fotógrafa freelancer, viajante", 
        photos: ["https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=400&h=400&fit=crop&crop=face"], 
        location: "Manaus, AM",
        interests: ["Fotografia", "Viagem", "Natureza"],
        minAge: 23,
        maxAge: 32,
        maxDistance: 100,
        userId: 12
      },
      lastMessage: null
    },
    {
      match: { id: 12, userId: 1, targetId: 13, isMatch: true, createdAt: new Date() },
      profile: { 
        id: 13, 
        name: "Diego Souza", 
        age: 28, 
        bio: "Personal trainer, viciado em esportes", 
        photos: ["https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop&crop=face"], 
        location: "Goiânia, GO",
        interests: ["Fitness", "Esportes", "Saúde"],
        minAge: 24,
        maxAge: 32,
        maxDistance: 45,
        userId: 13
      },
      lastMessage: null
    },
    {
      match: { id: 13, userId: 1, targetId: 14, isMatch: true, createdAt: new Date() },
      profile: { 
        id: 14, 
        name: "Beatriz Lopes", 
        age: 27, 
        bio: "Publicitária criativa, adora arte urbana", 
        photos: ["https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop&crop=face"], 
        location: "São Paulo, SP",
        interests: ["Arte", "Publicidade", "Street Art"],
        minAge: 25,
        maxAge: 33,
        maxDistance: 35,
        userId: 14
      },
      lastMessage: null
    },
    {
      match: { id: 14, userId: 1, targetId: 15, isMatch: true, createdAt: new Date() },
      profile: { 
        id: 15, 
        name: "Rafael Cardoso", 
        age: 30, 
        bio: "Veterinário, apaixonado por animais", 
        photos: ["https://images.unsplash.com/photo-1507591064344-4c6ce005b128?w=400&h=400&fit=crop&crop=face"], 
        location: "Cuiabá, MT",
        interests: ["Animais", "Veterinária", "Natureza"],
        minAge: 26,
        maxAge: 35,
        maxDistance: 60,
        userId: 15
      },
      lastMessage: null
    },
    {
      match: { id: 15, userId: 1, targetId: 16, isMatch: true, createdAt: new Date() },
      profile: { 
        id: 16, 
        name: "Isabela Moura", 
        age: 26, 
        bio: "Dentista, adora corrida e praia", 
        photos: ["https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop&crop=face"], 
        location: "Natal, RN",
        interests: ["Corrida", "Praia", "Odontologia"],
        minAge: 24,
        maxAge: 32,
        maxDistance: 40,
        userId: 16
      },
      lastMessage: null
    },
    {
      match: { id: 16, userId: 1, targetId: 17, isMatch: true, createdAt: new Date() },
      profile: { 
        id: 17, 
        name: "Thiago Mendes", 
        age: 29, 
        bio: "Músico profissional, toca violão", 
        photos: ["https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face"], 
        location: "Rio de Janeiro, RJ",
        interests: ["Música", "Violão", "Composição"],
        minAge: 25,
        maxAge: 35,
        maxDistance: 50,
        userId: 17
      },
      lastMessage: null
    },
    {
      match: { id: 17, userId: 1, targetId: 18, isMatch: true, createdAt: new Date() },
      profile: { 
        id: 18, 
        name: "Priscila Santos", 
        age: 24, 
        bio: "Engenheira ambiental, ecologista", 
        photos: ["https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=400&h=400&fit=crop&crop=face"], 
        location: "Vitória, ES",
        interests: ["Meio Ambiente", "Sustentabilidade", "Trilhas"],
        minAge: 22,
        maxAge: 30,
        maxDistance: 35,
        userId: 18
      },
      lastMessage: null
    }
  ];

  // Separar conversas com mensagens (ativas) e novos matches
  const conversationsWithMessages = allProfiles.filter(conv => conv.lastMessage !== null);
  const newMatches = allProfiles.filter(conv => conv.lastMessage === null);

  // Estados para carrossel horizontal
  const [currentOffset, setCurrentOffset] = useState(0);
  const [shuffledMatches, setShuffledMatches] = useState(() => shuffleArray(newMatches));
  const [isAnimating, setIsAnimating] = useState(false);

  // Carrossel automático com movimento lateral a cada 2.5 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true);
      
      setTimeout(() => {
        setCurrentOffset(prev => {
          // Move 1-3 posições aleatoriamente
          const randomMove = Math.floor(Math.random() * 3) + 1;
          return (prev + randomMove) % shuffledMatches.length;
        });
        
        // Re-embaralha ocasionalmente para mais variedade
        if (Math.random() < 0.3) {
          setShuffledMatches(shuffleArray(newMatches));
        }
        
        setIsAnimating(false);
      }, 150);
    }, 2500);

    return () => clearInterval(interval);
  }, [shuffledMatches.length]);

  // Criar array circular extendido para movimento suave
  const getExtendedMatches = () => {
    const extended = [];
    for (let i = 0; i < 12; i++) { // 2x mais perfis para movimento suave
      const index = (currentOffset + i) % shuffledMatches.length;
      extended.push(shuffledMatches[index]);
    }
    return extended;
  };

  const extendedMatches = getExtendedMatches();

  // Usar conversas com mensagens para exibição
  const mockConversations = conversationsWithMessages;

  const { data: conversations = mockConversations, isLoading } = useQuery<Conversation[]>({
    queryKey: [`/api/conversations/${currentUserId}`],
    initialData: mockConversations
  });

  const openConversation = (matchId: number) => {
    setLocation(`/chat/${matchId}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-white border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-white">Carregando conversas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white relative overflow-hidden">
      {/* Background decorativo */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/3 -left-10 w-32 h-32 bg-pink-500/10 rounded-full blur-2xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-24 h-24 bg-blue-400/10 rounded-full blur-xl"></div>
      </div>

      {/* Container principal */}
      <div className="relative z-10 w-full max-w-md mx-auto min-h-screen flex flex-col px-0">
        {/* Header com logo MIX horizontal */}
        <div className="flex items-center justify-between px-4 py-3 bg-black/10 backdrop-blur-sm border-b border-white/10">
          <div className="flex items-center">
            {/* Logo MIX horizontal */}
            <img 
              src={mixLogo} 
              alt="MIX Logo" 
              className="h-8 w-auto"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Button size="sm" variant="ghost" className="text-white hover:bg-white/10 h-8 w-8 p-0">
              <Search className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="ghost" className="text-white hover:bg-white/10 h-8 w-8 p-0">
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Seção "Deu MIX!" */}
        <div className="px-4 py-3 bg-black/5 backdrop-blur-sm">
          {/* Título com linha nas laterais */}
          <div className="flex items-center mb-4">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/30 to-white/30"></div>
            <div className="flex items-center space-x-2 px-4">
              <Heart className="w-5 h-5 text-pink-400" />
              <h2 className="text-lg font-semibold text-white">Deu MIX!</h2>
            </div>
            <div className="flex-1 h-px bg-gradient-to-l from-transparent via-white/30 to-white/30"></div>
          </div>
          
          {/* Carrossel horizontal de matches */}
          <div className="relative overflow-hidden max-w-xs mx-auto">
            <div 
              className={`flex transition-transform duration-500 ease-in-out ${isAnimating ? 'transform -translate-x-2' : ''}`}
              style={{
                transform: `translateX(-${(currentOffset % 3) * 33.333}%)`,
              }}
            >
              {extendedMatches.slice(0, 9).map((conversation, index) => (
                <div
                  key={`${conversation.match.id}-${currentOffset}-${index}`}
                  className="flex-none w-1/3 px-2"
                >
                  <button
                    onClick={() => openConversation(conversation.match.id)}
                    className="relative group aspect-square w-full transition-all duration-300 hover:scale-105"
                  >
                    <div className="w-full h-full rounded-2xl bg-gradient-to-br from-pink-500 to-purple-600 p-0.5 shadow-lg">
                      <div className="w-full h-full rounded-2xl overflow-hidden bg-white">
                        <img
                          src={conversation.profile.photos?.[0] || ''}
                          alt={conversation.profile.name}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = `https://ui-avatars.com/api/?name=${conversation.profile.name}&background=ec4899&color=fff&size=400`;
                          }}
                        />
                      </div>
                    </div>
                    <div className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                      <Heart className="w-3 h-3 text-white" />
                    </div>
                    <p className="text-xs mt-2 text-white/80 truncate text-center">
                      {conversation.profile.name.split(' ')[0]}
                    </p>
                  </button>
                </div>
              ))}
            </div>
            

          </div>
        </div>

        {/* Seção "Suas mensagens" */}
        <div className="flex-1 px-4 pb-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Suas mensagens</h2>
            <div className="w-6 h-6 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
              <span className="text-xs text-white font-medium">
                {conversations.filter(conv => conv.lastMessage).length}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            {conversations.filter(conv => conv.lastMessage).map((conversation) => (
              <button
                key={conversation.match.id}
                onClick={() => openConversation(conversation.match.id)}
                className="w-full p-3 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 hover:bg-white/10 transition-colors group"
              >
                <div className="flex items-center space-x-3 w-full">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 p-0.5">
                      <div className="w-full h-full rounded-full overflow-hidden bg-white">
                        <img
                          src={conversation.profile.photos?.[0] || ''}
                          alt={conversation.profile.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = `https://ui-avatars.com/api/?name=${conversation.profile.name}&background=ec4899&color=fff&size=100`;
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-medium text-white group-hover:text-purple-200 transition-colors truncate">
                        {conversation.profile.name}
                      </h3>
                      <span className="text-xs text-white/60 flex-shrink-0 ml-2">
                        {conversation.lastMessage && formatTimeAgo(new Date(conversation.lastMessage.createdAt))}
                      </span>
                    </div>
                    <p className="text-sm text-white/70 truncate max-w-full">
                      {conversation.lastMessage?.content || "Diga olá!"}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Navegação inferior */}
        <BottomNavigation />
      </div>
    </div>
  );
}