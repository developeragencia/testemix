import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Heart, X } from "lucide-react";
import BottomNavigation from "@/components/BottomNavigation";
import mixLogo from "@assets/Logo_MIX_horizontal_1750591494976.png";

interface Profile {
  id: number;
  name: string;
  age: number;
  bio: string;
  photos: string[];
  location: string;
  distance: number;
  verified: boolean;
  isOnline: boolean;
}

export default function MatchesGrid() {
  const [, setLocation] = useLocation();
  const [isUserPremium] = useState(false); // Simular usuário grátis
  
  const { data: profiles = [], isLoading } = useQuery<Profile[]>({
    queryKey: ["/api/discover"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-200 mx-auto mb-4"></div>
          <p className="text-blue-100">Carregando perfis...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 relative">
      {/* Header */}
      <div className="flex items-center justify-between p-4 relative z-10">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation("/discover")}
          className="text-white hover:bg-white/20"
        >
          <ArrowLeft className="w-6 h-6" />
        </Button>
        
        <img 
          src={mixLogo} 
          alt="MIX" 
          className="h-8 object-contain"
        />
        
        <div className="w-10"></div>
      </div>

      {/* Title */}
      <div className="text-center mb-6 px-4">
        <h1 className="text-2xl font-bold text-white mb-2">
          Galera por perto
        </h1>
        {!isUserPremium && (
          <p className="text-pink-300 text-sm">
            Assine Premium para ver perfis em alta qualidade
          </p>
        )}
      </div>

      {/* Grid of Profiles */}
      <div className="px-4 pb-24">
        <div className="grid grid-cols-2 gap-4">
          {profiles.map((profile, index) => (
            <div
              key={profile.id}
              className={`relative aspect-[3/4] rounded-lg overflow-hidden ${
                !isUserPremium ? 'blur-sm' : ''
              }`}
              onClick={() => {
                if (isUserPremium) {
                  setLocation(`/profile-detail/${profile.id}`);
                } else {
                  setLocation("/seu-mix");
                }
              }}
            >
              {/* Profile Image */}
              <img
                src={profile.photos?.[0] || `https://images.unsplash.com/photo-${1494790108755 + index}?w=300&h=400&fit=crop&face`}
                alt={profile.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const img = e.target as HTMLImageElement;
                  const fallbackImages = [
                    "https://images.unsplash.com/photo-1494790108755-2616b9e85c2c?w=300&h=400&fit=crop&face",
                    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=400&fit=crop&face",
                    "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&h=400&fit=crop&face",
                    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&h=400&fit=crop&face"
                  ];
                  const randomIndex = Math.floor(Math.random() * fallbackImages.length);
                  img.src = fallbackImages[randomIndex];
                }}
              />
              
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
              
              {/* Profile Info */}
              <div className="absolute bottom-2 left-2 text-white">
                <div className="flex items-center gap-1 mb-1">
                  <h3 className="font-semibold text-sm">{profile.name}</h3>
                  {/* Online Status */}
                  <div className={`w-2 h-2 rounded-full ${
                    (profile as any).isOnline ? 'bg-green-500' : 'bg-gray-500'
                  } ${(profile as any).isOnline ? 'animate-pulse' : ''}`}></div>
                </div>
                <p className="text-xs opacity-90">{profile.age} anos</p>
              </div>

              {/* Premium Lock Overlay */}
              {!isUserPremium && (
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <div className="bg-white/20 backdrop-blur-sm rounded-full p-3">
                    <Heart className="w-6 h-6 text-pink-400" />
                  </div>
                </div>
              )}

              {/* Quick Action Buttons (only for premium users) */}
              {isUserPremium && (
                <div className="absolute top-2 right-2 flex gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      // Handle like action
                    }}
                    className="w-8 h-8 bg-pink-500/80 rounded-full flex items-center justify-center hover:bg-pink-600/80 transition-colors"
                  >
                    <Heart className="w-4 h-4 text-white" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      // Handle pass action
                    }}
                    className="w-8 h-8 bg-gray-500/80 rounded-full flex items-center justify-center hover:bg-gray-600/80 transition-colors"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Premium CTA */}
        {!isUserPremium && (
          <div className="mt-8 text-center">
            <Button
              onClick={() => setLocation("/premium")}
              className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold py-3 px-8 rounded-full"
            >
              Desbloquear perfis Premium
            </Button>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation />
    </div>
  );
}