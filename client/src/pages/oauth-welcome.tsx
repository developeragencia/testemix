import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Heart, Star, Users, MessageCircle, ArrowRight } from "lucide-react";
import { FaGoogle, FaFacebook } from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";

export default function OAuthWelcome() {
  const [, setLocation] = useLocation();
  const [userInfo, setUserInfo] = useState<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Buscar informações do usuário da sessão OAuth
    const fetchUserInfo = async () => {
      try {
        console.log("🔵 OAuth-Welcome: Buscando informações do usuário OAuth...");
        const response = await fetch("/api/auth/user", {
          credentials: "include"
        });
        console.log("🔵 OAuth-Welcome: Response status:", response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log("🔵 OAuth-Welcome: User data received:", data);
          
          // Verificar se é um usuário OAuth válido
          if (data && (data.isOAuthUser || data.tempId)) {
            setUserInfo(data);
          } else {
            console.log("🔴 OAuth-Welcome: Dados inválidos de usuário OAuth");
            toast({
              title: "Erro na autenticação",
              description: "Dados de usuário inválidos. Tente novamente.",
              variant: "destructive",
            });
            setTimeout(() => {
              setLocation("/login?error=invalid_oauth_data");
            }, 2000);
          }
        } else {
          console.log("🔴 OAuth-Welcome: Failed to fetch user data:", response.status);
          
          // Obter detalhes do erro
          const errorText = await response.text();
          console.log("🔴 OAuth-Welcome: Error details:", errorText);
          
          toast({
            title: "Sessão expirada",
            description: "Sua sessão expirou. Faça login novamente.",
            variant: "destructive",
          });
          
          setTimeout(() => {
            setLocation("/login?error=session_expired");
          }, 2000);
        }
      } catch (error) {
        console.log("🔴 OAuth-Welcome: Erro de conexão:", error);
        toast({
          title: "Erro de conexão",
          description: "Verifique sua conexão com a internet",
          variant: "destructive",
        });
        setTimeout(() => {
          setLocation("/login?error=connection_error");
        }, 2000);
      }
    };

    fetchUserInfo();
  }, [setLocation, toast]);

  const handleCreateAccount = async () => {
    try {
      console.log("🔵 Criando conta OAuth...");
      const response = await fetch("/api/auth/create-oauth-account", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // Important for session cookies
      });

      console.log("🔵 Create account response status:", response.status);

      if (response.ok) {
        const data = await response.json();
        console.log("🔵 Account created successfully:", data);
        toast({
          title: "Conta criada com sucesso!",
          description: "Agora vamos criar seu perfil",
        });
        setLocation("/create-profile");
      } else {
        const data = await response.json();
        console.log("🔴 Error creating account:", data);
        toast({
          title: "Erro ao criar conta",
          description: data.message || "Tente novamente",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.log("🔴 Connection error:", error);
      toast({
        title: "Erro de conexão",
        description: "Verifique sua internet e tente novamente",
        variant: "destructive",
      });
    }
  };

  const handleLogin = () => {
    setLocation("/login");
  };

  const provider = userInfo?.provider || "social";
  const providerIcon = provider === "google" ? 
    <FaGoogle className="h-6 w-6 text-red-500" /> : 
    <FaFacebook className="h-6 w-6 text-blue-600" />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-500 via-purple-500 to-blue-500 flex flex-col items-center justify-center p-6">
      {/* Logo e título principal */}
      <div className="text-center mb-8">
        <div className="w-24 h-24 mx-auto mb-6 bg-white rounded-full flex items-center justify-center shadow-lg">
          <Heart className="h-12 w-12 text-pink-500" />
        </div>
        <h1 className="text-4xl font-bold text-white mb-2">
          Bem-vindo ao <span className="text-yellow-300">MIX</span>
        </h1>
        <p className="text-white/90 text-lg font-medium">
          Mais conexões em sua vida
        </p>
      </div>

      {/* Card principal */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8">
        {/* Informações do usuário OAuth */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            {providerIcon}
            <h2 className="text-xl font-bold text-gray-800">
              Olá, {userInfo?.firstName || userInfo?.email?.split('@')[0] || "novo usuário"}! 👋
            </h2>
          </div>
          
          <div className="bg-gradient-to-r from-pink-100 to-purple-100 rounded-xl p-4 mb-6">
            <p className="text-gray-700 font-medium mb-2">
              Você ainda não é cliente MIX
            </p>
            <p className="text-gray-600 text-sm">
              Complete seu cadastro para começar a fazer conexões incríveis!
            </p>
          </div>
        </div>

        {/* Recursos do MIX */}
        <div className="space-y-4 mb-8">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Heart className="h-4 w-4 text-pink-500" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Matches Inteligentes</h3>
              <p className="text-gray-600 text-sm">Encontre pessoas com interesses similares</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
              <MessageCircle className="h-4 w-4 text-purple-500" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Chat em Tempo Real</h3>
              <p className="text-gray-600 text-sm">Converse instantaneamente com seus matches</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Users className="h-4 w-4 text-blue-500" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Comunidade Segura</h3>
              <p className="text-gray-600 text-sm">Ambiente verificado e protegido</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Star className="h-4 w-4 text-yellow-500" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Experiência Premium</h3>
              <p className="text-gray-600 text-sm">Recursos exclusivos e prioridade</p>
            </div>
          </div>
        </div>

        {/* Botão principal */}
        <div className="space-y-4">
          <Button
            onClick={handleCreateAccount}
            className="w-full h-14 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold rounded-xl text-lg shadow-lg"
          >
            <span>CADASTRE-SE AGORA</span>
            <ArrowRight className="h-5 w-5 ml-2" />
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">ou</span>
            </div>
          </div>

          <Button
            onClick={handleLogin}
            variant="outline"
            className="w-full h-12 border-2 border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-xl"
          >
            Já tenho uma conta
          </Button>
        </div>

        {/* Estatísticas */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-pink-500">10K+</div>
              <div className="text-xs text-gray-600">Usuários ativos</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-500">5K+</div>
              <div className="text-xs text-gray-600">Matches diários</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-500">98%</div>
              <div className="text-xs text-gray-600">Satisfação</div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center">
        <p className="text-white/80 text-sm">
          🔒 Seus dados estão seguros conosco
        </p>
      </div>
    </div>
  );
}