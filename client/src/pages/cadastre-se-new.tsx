import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Phone, Mail } from "lucide-react";
import { FaGoogle, FaFacebook, FaApple } from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";
import mixLogo from "@assets/Logo_MIX_horizontal_1752607947932.png";

export default function CadastreSeNew() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState<'main' | 'phone' | 'email' | 'details'>('main');
  const [formData, setFormData] = useState({
    phone: "",
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    birthDate: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Função para capitalizar texto (primeira maiúscula, resto minúscula)
  const capitalizeText = (text: string) => {
    if (!text) return text;
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // Aplicar capitalização automática em campos de nome
    let processedValue = value;
    if (name === 'firstName' || name === 'lastName') {
      processedValue = capitalizeText(value);
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: processedValue
    }));
  };

  const handlePhoneSignup = async () => {
    if (!formData.phone) {
      toast({
        title: "Erro",
        description: "Digite seu número de telefone",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    // Simular processo de verificação por SMS
    setTimeout(() => {
      toast({
        title: "Código enviado!",
        description: "Verifique seu WhatsApp ou SMS",
      });
      setLocation("/phone-auth");
      setIsLoading(false);
    }, 1500);
  };

  const handleEmailSignup = async () => {
    if (!formData.email || !formData.password || !formData.firstName) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos obrigatórios",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const registrationData = {
        firstName: formData.firstName,
        lastName: formData.lastName || formData.firstName,
        email: formData.email,
        password: formData.password,
        username: `${formData.firstName.toLowerCase()}${Date.now()}`,
      };

      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registrationData),
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erro ao criar conta");
      }

      toast({
        title: "Bem-vindo ao MIX!",
        description: "Sua conta foi criada com sucesso!",
      });

      setTimeout(() => {
        setLocation("/discover");
      }, 1000);

    } catch (error) {
      console.error("Erro no registro:", error);
      toast({
        title: "Erro",
        description: error instanceof Error ? error.message : "Erro ao criar conta",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = (provider: 'google' | 'facebook') => {
    window.location.href = `/api/auth/${provider}`;
  };

  // Tela principal estilo Tinder
  if (currentStep === 'main') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-600 via-blue-700 to-blue-800 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/login")}
            className="text-white hover:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col items-center justify-center px-8 pb-20">
          
          {/* MIX Logo */}
          <div className="mb-12">
            <img src={mixLogo} alt="MIX" className="h-16 mx-auto mb-6" />
            <h1 className="text-white text-3xl font-bold text-center mb-2">
              Calma que tem mais!
            </h1>
            <p className="text-white/80 text-center text-lg">
              Libere mais MIX em:
            </p>
          </div>

          {/* Signup Options */}
          <div className="w-full max-w-sm space-y-4">
            
            {/* Phone Signup - Principal */}
            <Button
              onClick={() => setCurrentStep('phone')}
              className="w-full bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-semibold py-4 text-lg rounded-full shadow-lg"
            >
              <Phone className="w-5 h-5 mr-2" />
              USAR MEU NÚMERO
            </Button>

            {/* Google Login */}
            <Button
              onClick={() => handleSocialLogin('google')}
              className="w-full bg-white hover:bg-gray-100 text-gray-900 font-semibold py-4 text-lg rounded-full shadow-lg"
            >
              <FaGoogle className="w-5 h-5 mr-2 text-red-500" />
              CONTINUAR COM GOOGLE
            </Button>

            {/* Facebook Login */}
            <Button
              onClick={() => handleSocialLogin('facebook')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 text-lg rounded-full shadow-lg"
            >
              <FaFacebook className="w-5 h-5 mr-2" />
              CONTINUAR COM FACEBOOK
            </Button>

            {/* Email Option */}
            <Button
              onClick={() => setCurrentStep('email')}
              variant="outline"
              className="w-full border-2 border-white text-white hover:bg-white hover:text-blue-800 font-semibold py-4 text-lg rounded-full"
            >
              <Mail className="w-5 h-5 mr-2" />
              USAR MEU EMAIL
            </Button>
          </div>

          {/* Terms */}
          <div className="mt-8 text-center">
            <p className="text-white/60 text-sm">
              Ao continuar, você concorda com nossos{" "}
              <button className="text-white underline">Termos</button> e{" "}
              <button className="text-white underline">Política de Privacidade</button>
            </p>
          </div>

          {/* Login Link */}
          <div className="mt-6">
            <p className="text-white/70 text-center">
              Já tem uma conta?{" "}
              <Button
                variant="link"
                onClick={() => setLocation("/login")}
                className="text-yellow-400 hover:text-yellow-300 p-0 h-auto font-semibold underline"
              >
                ENTRAR
              </Button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Tela de telefone estilo Tinder
  if (currentStep === 'phone') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-600 via-blue-700 to-blue-800 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentStep('main')}
            className="text-white hover:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold text-white">Meu número</h1>
          <div className="w-10"></div>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col px-6 pt-12">
          
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">
              Qual é o seu número de telefone?
            </h2>
            <p className="text-white/70 text-base">
              Enviaremos um código de verificação para o seu número.
            </p>
          </div>

          {/* Phone Input */}
          <div className="mb-8">
            <div className="flex items-center border-b-2 border-white/30 pb-3 focus-within:border-pink-500">
              <span className="text-white text-lg mr-3">🇧🇷 +55</span>
              <Input
                type="tel"
                name="phone"
                placeholder="(11) 99999-9999"
                value={formData.phone}
                onChange={handleInputChange}
                className="bg-transparent border-0 text-white text-lg placeholder-white/50 focus:ring-0 p-0 flex-1"
                autoFocus
              />
            </div>
          </div>

          {/* Continue Button */}
          <Button
            onClick={handlePhoneSignup}
            disabled={isLoading || !formData.phone}
            className="w-full bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600 text-white font-semibold py-4 text-lg rounded-full shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "ENVIANDO..." : "CONTINUAR"}
          </Button>

          {/* Info Text */}
          <div className="mt-6">
            <p className="text-white/60 text-sm text-center leading-relaxed">
              Quando você tocar em "Continuar", o MIX enviará um SMS com o código de verificação. Podem ser aplicadas taxas de mensagem e dados.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Tela de email (Problemas para entrar)
  if (currentStep === 'email') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-600 via-blue-700 to-blue-800 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentStep('main')}
            className="text-white hover:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold text-white">Criar conta</h1>
          <div className="w-10"></div>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col px-6 pt-12">
          
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">
              Qual é o seu email?
            </h2>
            <p className="text-white/70 text-base">
              Não compartilharemos isso com ninguém.
            </p>
          </div>

          {/* Form Fields */}
          <div className="space-y-6 mb-8">
            <div>
              <Input
                type="text"
                name="firstName"
                placeholder="Primeiro nome"
                value={formData.firstName}
                onChange={handleInputChange}
                className="bg-white/10 border-white/30 text-white text-lg placeholder-white/50 rounded-lg py-4"
                required
              />
            </div>

            <div>
              <Input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleInputChange}
                className="bg-white/10 border-white/30 text-white text-lg placeholder-white/50 rounded-lg py-4"
                required
              />
            </div>

            <div>
              <Input
                type="password"
                name="password"
                placeholder="Senha (mín. 6 caracteres)"
                value={formData.password}
                onChange={handleInputChange}
                className="bg-white/10 border-white/30 text-white text-lg placeholder-white/50 rounded-lg py-4"
                required
              />
            </div>
          </div>

          {/* Continue Button */}
          <Button
            onClick={handleEmailSignup}
            disabled={isLoading || !formData.email || !formData.password || !formData.firstName}
            className="w-full bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600 text-white font-semibold py-4 text-lg rounded-full shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "CRIANDO CONTA..." : "CONTINUAR"}
          </Button>

          {/* Terms */}
          <div className="mt-6">
            <p className="text-white/60 text-sm text-center leading-relaxed">
              Ao criar uma conta, você concorda com nossos{" "}
              <button className="text-white underline">Termos de Serviço</button> e{" "}
              <button className="text-white underline">Política de Privacidade</button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}