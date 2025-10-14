import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ArrowRight, Heart, MapPin, Calendar, User, Camera, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import mixLogo from "@assets/Logo_MIX_horizontal_1750591494976.png";

const TOTAL_STEPS = 7;

export default function RegisterNew() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  // Form data
  const [formData, setFormData] = useState({
    phone: "",
    verificationCode: "",
    name: "",
    birthDate: "",
    gender: "",
    orientation: "",
    interestedIn: "",
    distance: 50,
    ageRange: [18, 50],
    photos: [] as string[],
    bio: "",
    interests: [] as string[],
    lookingFor: "",
    lifestyle: {} as any,
  });

  // Função para capitalizar texto (primeira letra maiúscula, resto minúscula)
  const capitalizeText = (text: string) => {
    if (!text) return text;
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  };

  // Função para capitalizar cada palavra (nomes compostos)
  const capitalizeWords = (text: string) => {
    if (!text) return text;
    return text.split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  const nextStep = () => {
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    
    try {
      // Preparar dados para registro - seguindo schema do banco
      const registrationData = {
        username: formData.name.replace(/\s+/g, '').toLowerCase() + Date.now(), // username único
        email: formData.phone + "@mix.app", // Usar telefone como base para email
        password: formData.phone, // Usar telefone como senha temporária
        firstName: formData.name.split(' ')[0] || formData.name,
        lastName: formData.name.split(' ').slice(1).join(' ') || "",
      };

      console.log("Registrando usuário:", registrationData);

      // Fazer registro via API
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registrationData),
        credentials: 'include', // Incluir cookies de sessão
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erro ao criar conta");
      }

      console.log("Usuário registrado com sucesso:", data);

      // Verificar se o login automático foi realizado
      if (data.loggedIn) {
        console.log("✅ Login automático realizado com sucesso!");
      } else if (data.loginError) {
        console.warn("⚠️ Conta criada, mas login automático falhou");
      }

      // Agora criar o perfil com os dados adicionais
      const profileData = {
        userId: data.user.id,
        name: formData.name,
        age: new Date().getFullYear() - new Date(formData.birthDate).getFullYear(),
        bio: `Olá! Sou ${formData.name} e estou procurando ${formData.lookingFor.toLowerCase()}.`,
        interests: formData.interests,
        photos: [],
        location: "São Paulo, SP", // Default
        profession: "Não informado"
      };

      const profileResponse = await fetch("/api/profiles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profileData),
      });

      if (profileResponse.ok) {
        console.log("Perfil criado com sucesso");
      }

      toast({
        title: "Bem-vindo ao MIX!",
        description: "Sua conta foi criada com sucesso!",
      });

      // Aguardar um pouco para garantir que o perfil seja criado
      setTimeout(() => {
        setLocation("/discover");
      }, 1000);
    } catch (error) {
      console.error("Erro no cadastro:", error);
      toast({
        title: "Erro no cadastro",
        description: error instanceof Error ? error.message : "Tente novamente em alguns minutos.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const interestOptions = [
    "Música", "Viagem", "Esportes", "Fotografia", "Culinária", "Leitura",
    "Cinema", "Arte", "Dança", "Academia", "Yoga", "Natureza",
    "Tecnologia", "Jogos", "Moda", "Animais", "Praia", "Balada"
  ];

  const lifestyleQuestions = [
    { key: "morning_night", question: "Você é mais:", options: ["Matutino", "Noturno"] },
    { key: "weekend", question: "Nos fins de semana você prefere:", options: ["Sair", "Ficar em casa", "Depende do humor"] },
    { key: "travel", question: "Seu tipo de viagem ideal:", options: ["Aventura", "Relaxante", "Cultural", "Festa"] },
    { key: "social", question: "Em festas você é:", options: ["Extrovertido", "Observador", "Animador", "Tímido"] }
  ];

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Seu número de celular</h2>
              <p className="text-white/70">Vamos verificar sua identidade</p>
            </div>
            
            <div className="space-y-4">
              <Input
                type="tel"
                placeholder="(11) 99999-9999"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="bg-white/10 border-white/30 text-white placeholder:text-white/50"
              />
              
              <Button 
                onClick={nextStep}
                disabled={!formData.phone}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
              >
                Continuar
              </Button>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Qual é o seu nome?</h2>
              <p className="text-white/70">Este nome aparecerá no seu perfil</p>
            </div>
            
            <div className="space-y-4">
              <Input
                type="text"
                placeholder="Seu primeiro nome"
                value={formData.name}
                onChange={(e) => {
                  const capitalizedName = capitalizeWords(e.target.value);
                  setFormData({...formData, name: capitalizedName});
                }}
                className="bg-white/10 border-white/30 text-white placeholder:text-white/50"
              />
              
              <Button 
                onClick={nextStep}
                disabled={!formData.name}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
              >
                Continuar
              </Button>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Quando você nasceu?</h2>
              <p className="text-white/70">Sua idade será exibida no perfil</p>
            </div>
            
            <div className="space-y-4">
              <Input
                type="date"
                value={formData.birthDate}
                onChange={(e) => setFormData({...formData, birthDate: e.target.value})}
                className="bg-white/10 border-white/30 text-white"
              />
              
              <Button 
                onClick={nextStep}
                disabled={!formData.birthDate}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
              >
                Continuar
              </Button>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Qual é o seu gênero?</h2>
              <p className="text-white/70">Selecione como você se identifica</p>
            </div>
            
            <div className="space-y-3">
              {["Homem", "Mulher", "Não-binário", "Prefiro não dizer"].map((gender) => (
                <Button
                  key={gender}
                  variant={formData.gender === gender ? "default" : "outline"}
                  onClick={() => setFormData({...formData, gender})}
                  className={`w-full ${
                    formData.gender === gender 
                      ? "bg-gradient-to-r from-pink-500 to-purple-600" 
                      : "bg-white/10 border-white/30 text-white hover:bg-white/20"
                  }`}
                >
                  {gender}
                </Button>
              ))}
              
              {formData.gender && (
                <Button 
                  onClick={nextStep}
                  className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 mt-4"
                >
                  Continuar
                </Button>
              )}
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Quem você quer conhecer?</h2>
              <p className="text-white/70">Defina suas preferências</p>
            </div>
            
            <div className="space-y-3">
              {["Homens", "Mulheres", "Todos"].map((preference) => (
                <Button
                  key={preference}
                  variant={formData.interestedIn === preference ? "default" : "outline"}
                  onClick={() => setFormData({...formData, interestedIn: preference})}
                  className={`w-full ${
                    formData.interestedIn === preference 
                      ? "bg-gradient-to-r from-pink-500 to-purple-600" 
                      : "bg-white/10 border-white/30 text-white hover:bg-white/20"
                  }`}
                >
                  {preference}
                </Button>
              ))}
              
              {formData.interestedIn && (
                <Button 
                  onClick={nextStep}
                  className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 mt-4"
                >
                  Continuar
                </Button>
              )}
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Seus interesses</h2>
              <p className="text-white/70">Selecione o que você gosta (até 5)</p>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              {interestOptions.map((interest) => (
                <Button
                  key={interest}
                  variant={formData.interests.includes(interest) ? "default" : "outline"}
                  onClick={() => {
                    const currentInterests = formData.interests;
                    if (currentInterests.includes(interest)) {
                      setFormData({
                        ...formData, 
                        interests: currentInterests.filter(i => i !== interest)
                      });
                    } else if (currentInterests.length < 5) {
                      setFormData({
                        ...formData, 
                        interests: [...currentInterests, interest]
                      });
                    }
                  }}
                  className={`text-sm ${
                    formData.interests.includes(interest) 
                      ? "bg-gradient-to-r from-pink-500 to-purple-600" 
                      : "bg-white/10 border-white/30 text-white hover:bg-white/20"
                  }`}
                  disabled={!formData.interests.includes(interest) && formData.interests.length >= 5}
                >
                  {interest}
                </Button>
              ))}
            </div>
            
            {formData.interests.length > 0 && (
              <Button 
                onClick={nextStep}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
              >
                Continuar ({formData.interests.length}/5)
              </Button>
            )}
          </div>
        );

      case 7:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">O que você procura?</h2>
              <p className="text-white/70">Defina suas intenções</p>
            </div>
            
            <div className="space-y-3">
              {[
                "Relacionamento sério",
                "Algo casual", 
                "Ainda descobrindo",
                "Novas amizades"
              ].map((option) => (
                <Button
                  key={option}
                  variant={formData.lookingFor === option ? "default" : "outline"}
                  onClick={() => setFormData({...formData, lookingFor: option})}
                  className={`w-full ${
                    formData.lookingFor === option 
                      ? "bg-gradient-to-r from-pink-500 to-purple-600" 
                      : "bg-white/10 border-white/30 text-white hover:bg-white/20"
                  }`}
                >
                  {option}
                </Button>
              ))}
              
              {formData.lookingFor && (
                <Button 
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black font-bold"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black"></div>
                      Criando sua conta...
                    </div>
                  ) : (
                    "Finalizar cadastro"
                  )}
                </Button>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-pink-900 p-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={currentStep === 1 ? () => setLocation("/login") : prevStep}
            className="text-white hover:bg-white/10"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          
          <img src={mixLogo} alt="MIX" className="h-8" />
          
          <div className="text-white/70 text-sm">
            {currentStep}/{TOTAL_STEPS}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-white/20 rounded-full h-2 mb-8">
          <div 
            className="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(currentStep / TOTAL_STEPS) * 100}%` }}
          ></div>
        </div>

        {/* Step Content */}
        <Card className="bg-white/10 border-white/20 backdrop-blur-lg">
          <CardContent className="p-6">
            {renderStep()}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-white/50 text-xs">
            Ao continuar, você aceita nossos{" "}
            <button 
              onClick={() => setLocation("/terms")}
              className="text-pink-300 underline"
            >
              Termos de Uso
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}