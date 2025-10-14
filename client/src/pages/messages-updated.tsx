import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MessageCircle, Search, Users, User, Heart, ArrowLeft, Filter, MoreHorizontal, Circle } from 'lucide-react';
import { BottomNavigation } from '@/components/BottomNavigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatTimeAgo } from '@/lib/utils';
import type { User as UserType, Profile, Match, Message } from '@shared/schema';

interface ConversationData {
  match: Match;
  profile: Profile;
  user: UserType;
  lastMessage?: Message;
  unreadCount: number;
}

// Mock data for demonstration
const mockConversations: ConversationData[] = [
  {
    match: { id: 1, userId: 1, targetId: 2, isMatch: true, createdAt: new Date() },
    profile: { 
      id: 2, 
      name: "Maria Silva", 
      age: 28, 
      bio: "Adoro viajar e conhecer pessoas novas! 🌍", 
      photos: ["/api/placeholder/150/150"], 
      location: "São Paulo, SP" 
    },
    user: { id: 2, email: "maria@example.com", name: "Maria Silva" },
    lastMessage: { 
      id: 1, 
      matchId: 1, 
      senderId: 2, 
      content: "Oi! Tudo bem? Adorei seu perfil! 😊", 
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000) 
    },
    unreadCount: 2
  },
  {
    match: { id: 2, userId: 1, targetId: 3, isMatch: true, createdAt: new Date() },
    profile: { 
      id: 3, 
      name: "Ana Costa", 
      age: 25, 
      bio: "Professora apaixonada por livros 📚", 
      photos: ["/api/placeholder/150/150"], 
      location: "Rio de Janeiro, RJ" 
    },
    user: { id: 3, email: "ana@example.com", name: "Ana Costa" },
    lastMessage: { 
      id: 2, 
      matchId: 2, 
      senderId: 3, 
      content: "Que legal! Também adoro esse lugar!", 
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000) 
    },
    unreadCount: 0
  },
  {
    match: { id: 3, userId: 1, targetId: 4, isMatch: true, createdAt: new Date() },
    profile: { 
      id: 4, 
      name: "Carlos Oliveira", 
      age: 30, 
      bio: "Engenheiro e aventureiro 🚀", 
      photos: ["/api/placeholder/150/150"], 
      location: "Belo Horizonte, MG" 
    },
    user: { id: 4, email: "carlos@example.com", name: "Carlos Oliveira" },
    lastMessage: { 
      id: 3, 
      matchId: 3, 
      senderId: 4, 
      content: "Vamos marcar um café? ☕", 
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000) 
    },
    unreadCount: 1
  },
  {
    match: { id: 4, userId: 1, targetId: 5, isMatch: true, createdAt: new Date() },
    profile: { 
      id: 5, 
      name: "Bruno Santos", 
      age: 27, 
      bio: "Designer gráfico criativo 🎨", 
      photos: ["/api/placeholder/150/150"], 
      location: "Salvador, BA" 
    },
    user: { id: 5, email: "bruno@example.com", name: "Bruno Santos" },
    unreadCount: 0
  }
];

export default function MessagesUpdated() {
  const [selectedConversation, setSelectedConversation] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Use mock data for now
  const conversations = mockConversations;
  const isLoading = false;

  const openConversation = (matchId: number) => {
    setSelectedConversation(matchId);
    // TODO: Navigate to conversation detail page
  };

  const filteredConversations = conversations.filter(conversation =>
    conversation.profile.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const newMatches = conversations.filter(conv => !conv.lastMessage);
  const activeConversations = conversations.filter(conv => conv.lastMessage);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 flex items-center justify-center">
        <div className="text-white text-xl">Carregando mensagens...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 text-white">
      {/* Header */}
      <header className="bg-white/5 backdrop-blur-md border-b border-white/10 sticky top-0 z-10">
        <div className="flex items-center justify-between px-4 py-4">
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <span className="text-purple-600 font-bold text-sm">MIX</span>
            </div>
          </div>
          
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
            <MoreHorizontal className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Content */}
      <main className="px-4 pb-20">
        {/* Title */}
        <div className="text-center mb-6 mt-4">
          <h1 className="text-3xl font-bold text-white mb-2">Mensagens</h1>
          <p className="text-white/70">{conversations.length} conversas ativas</p>
        </div>

        {conversations.length === 0 ? (
          <div className="text-center py-16">
            <MessageCircle className="w-16 h-16 text-white/40 mx-auto mb-4" />
            <p className="text-white/60 text-lg">Nenhuma mensagem ainda</p>
            <p className="text-white/40">Comece a conversar com seus matches!</p>
          </div>
        ) : (
          <div className="max-w-md mx-auto space-y-6">
            {/* New Matches Section */}
            {newMatches.length > 0 && (
              <div>
                <h3 className="text-white text-lg font-semibold mb-4 flex items-center">
                  <Heart className="w-5 h-5 mr-2 text-pink-400" />
                  Deu MIX!
                </h3>
                <div className="flex space-x-4 overflow-x-auto pb-2">
                  {newMatches.map((conversation) => (
                    <div 
                      key={conversation.match.id}
                      className="flex-shrink-0 text-center cursor-pointer group"
                      onClick={() => openConversation(conversation.match.id)}
                    >
                      <div className="relative">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 p-1">
                          <div className="w-full h-full rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
                            <span className="text-white font-bold text-xl">
                              {conversation.profile.name[0]}
                            </span>
                          </div>
                        </div>
                        <div className="absolute -top-1 -right-1 w-6 h-6 bg-pink-500 rounded-full border-2 border-white flex items-center justify-center">
                          <Heart className="w-3 h-3 text-white" />
                        </div>
                      </div>
                      <p className="text-xs mt-2 text-white/80 truncate w-20 group-hover:text-white transition-colors">
                        {conversation.profile.name}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Active Conversations */}
            {activeConversations.length > 0 && (
              <div>
                <h3 className="text-white text-lg font-semibold mb-4 flex items-center">
                  <MessageCircle className="w-5 h-5 mr-2 text-blue-400" />
                  Suas mensagens:
                </h3>
                
                <div className="space-y-3">
                  {activeConversations.map((conversation) => (
                    <div 
                      key={conversation.match.id}
                      className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 cursor-pointer hover:bg-white/10 transition-all duration-200 group"
                      onClick={() => openConversation(conversation.match.id)}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="relative">
                          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 p-1">
                            <div className="w-full h-full rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
                              <span className="text-white font-bold text-lg">
                                {conversation.profile.name[0]}
                              </span>
                            </div>
                          </div>
                          {conversation.unreadCount > 0 && (
                            <div className="absolute -top-1 -right-1 w-6 h-6 bg-pink-500 rounded-full border-2 border-white flex items-center justify-center">
                              <span className="text-white text-xs font-bold">
                                {conversation.unreadCount}
                              </span>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="font-semibold text-white truncate group-hover:text-white/90 transition-colors">
                              {conversation.profile.name}
                            </h4>
                            <span className="text-xs text-white/60">
                              {conversation.lastMessage && formatTimeAgo(new Date(conversation.lastMessage.createdAt))}
                            </span>
                          </div>
                          <p className="text-white/60 text-sm truncate group-hover:text-white/70 transition-colors">
                            {conversation.lastMessage?.content || "Diga olá!"}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <BottomNavigation />
    </div>
  );
}