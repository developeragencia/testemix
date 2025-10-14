import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, AlertCircle, Eye, EyeOff } from "lucide-react";
import { FaGoogle, FaFacebook, FaPhone } from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";
import mixLogoHorizontal from "@assets/Logo_MIX_horizontal_1750591494976.png";

export default function Login() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1); // 1: Opções de login, 2: Formulário específico
  const [loginMethod, setLoginMethod] = useState(""); // phone, email, google, facebook
  const [formData, setFormData] = useState({
    phone: "",
    email: "",
    password: "",
    verificationCode: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Handle OAuth errors from URL parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const errorParam = urlParams.get('error');
    if (errorParam) {
      switch (errorParam) {
        case 'oauth_cancelled':
          setError("Login cancelado. Tente novamente.");
          break;
        case 'google_auth_failed':
          setError("Erro no login com Google. Tente novamente.");
          break;
        case 'facebook_auth_failed':
          setError("Erro no login com Facebook. Tente novamente.");
          break;
        case 'google_auth_error':
          setError("Erro de autenticação com Google. Verifique suas credenciais.");
          break;
        case 'facebook_auth_error':
          setError("Erro de autenticação com Facebook. Verifique suas credenciais.");
          break;
        case 'callback_error':
          setError("Erro no processamento do login. Tente novamente.");
          break;
        case 'auth_failed':
          setError("Falha na autenticação. Tente novamente.");
          break;
        default:
          setError("Erro no login. Tente novamente.");
      }
      // Clear the error from URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const handleMethodSelect = (method: string) => {
    setLoginMethod(method);
    if (method === 'google' || method === 'facebook') {
      handleOAuthLogin(method);
    } else {
      setCurrentStep(2);
    }
  };

  const handleOAuthLogin = (provider: string) => {
    setIsLoading(true);
    toast({
      title: "Redirecionando...",
      description: `Conectando com ${provider === 'google' ? 'Google' : 'Facebook'}`,
    });
    
    setTimeout(() => {
      if (provider === 'facebook') {
        window.location.href = '/api/auth/facebook';
      } else if (provider === 'google') {
        window.location.href = '/api/auth/google';
      }
      setIsLoading(false);
    }, 1000);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setLoginMethod("");
    } else {
      setLocation("/");
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      let loginCredential = "";
      
      if (loginMethod === "phone") {
        loginCredential = formData.phone;
      } else if (loginMethod === "email") {
        loginCredential = formData.email;
      }

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: 'include',
        body: JSON.stringify({ 
          email: loginCredential, 
          password: formData.password 
        }),
      });

      if (response.ok) {
        toast({
          title: "Login realizado!",
          description: "Redirecionando para seu perfil...",
        });
        setLocation("/profile");
      } else {
        const data = await response.json();
        setError(data.message || "Erro no login");
        toast({
          title: "Erro no login",
          description: data.message || "Credenciais inválidas",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Login error:", error);
      setError("Erro de conexão. Tente novamente.");
      toast({
        title: "Erro de conexão",
        description: "Verifique sua internet e tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Renderizar tela de escolha de método - ESTILO TINDER/MIX AZUL
  const renderMethodSelection = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex flex-col items-center justify-center p-6">
      {/* Logo MIX horizontal no topo */}
      <div className="text-center mb-12">
        <img 
          src={mixLogoHorizontal} 
          alt="MIX" 
          className="h-16 mx-auto mb-6 object-contain"
        />
      </div>

      {/* Card branco centralizado igual Tinder */}
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Como você quer fazer login?</h1>
          <p className="text-gray-600 text-sm">
            Escolha a forma mais conveniente para você
          </p>
        </div>

        <div className="space-y-4">
          {/* Botão continuar com telefone - PRIMEIRA OPÇÃO */}
          <Button
            onClick={() => handleMethodSelect('phone')}
            className="w-full h-14 bg-white border-2 border-gray-300 text-gray-700 hover:bg-gray-50 font-bold text-base rounded-full shadow-sm flex items-center justify-center space-x-3"
          >
            <span className="text-green-500 text-xl">📱</span>
            <span>Continuar com telefone</span>
          </Button>

          {/* Botão Google */}
          <Button
            onClick={() => handleMethodSelect('google')}
            disabled={isLoading}
            className="w-full h-14 bg-white border-2 border-gray-300 text-gray-700 hover:bg-gray-50 font-bold text-base rounded-full shadow-sm flex items-center justify-center space-x-3"
          >
            <FaGoogle className="text-red-500 text-lg" />
            <span>Continuar com Google</span>
          </Button>

          {/* Botão Facebook */}
          <Button
            onClick={() => handleMethodSelect('facebook')}
            disabled={isLoading}
            className="w-full h-14 bg-white border-2 border-gray-300 text-blue-600 hover:bg-gray-50 font-bold text-base rounded-full shadow-sm flex items-center justify-center space-x-3"
          >
            <FaFacebook className="text-blue-600 text-lg" />
            <span>Continuar com Facebook</span>
          </Button>

          {/* Botão Email */}
          <Button
            onClick={() => handleMethodSelect('email')}
            className="w-full h-14 bg-white border-2 border-gray-300 text-gray-700 hover:bg-gray-50 font-bold text-base rounded-full shadow-sm flex items-center justify-center space-x-3"
          >
            <span className="text-purple-500 text-xl">@</span>
            <span>Continuar com email</span>
          </Button>
        </div>

        <div className="mt-6 text-center">
          <p className="text-gray-600 text-sm">
            Não tem uma conta?{" "}
            <button
              onClick={() => setLocation("/cadastre-se-mixapp")}
              className="text-pink-600 hover:text-pink-700 font-semibold transition-colors underline"
            >
              Cadastre-se grátis
            </button>
          </p>
        </div>
      </div>

      {/* Texto de termos no bottom */}
      <p className="text-xs text-white/70 text-center leading-relaxed mt-8 px-6 max-w-sm">
        Ao tocar em "Entrar", você concorda com nossos{" "}
        <span className="underline font-medium">Termos</span>. Saiba como processamos seus dados em nossa{" "}
        <span className="underline font-medium">Política de Privacidade</span> e{" "}
        <span className="underline font-medium">Política de Cookies</span>.
      </p>
    </div>
  );

  // Renderizar formulário específico do método - MANTENDO FUNDO AZUL
  const renderLoginForm = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex flex-col items-center justify-center p-6">
      {/* Botão voltar */}
      <div className="w-full max-w-sm mb-6">
        <button 
          onClick={handleBack} 
          className="flex items-center text-white hover:text-white/80 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          <span>Voltar</span>
        </button>
      </div>

      {/* Card branco centralizado */}
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            {loginMethod === 'phone' ? 'Meu número é' : 'Meu email é'}
          </h1>
        </div>

        {error && (
          <Alert className="mb-6" variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          {loginMethod === 'phone' ? (
            <div className="bg-gray-50 rounded-2xl p-4">
              <div className="flex space-x-3">
                <div className="bg-white rounded-xl px-3 py-3 flex items-center border">
                  <span className="font-bold text-base">🇧🇷 +55</span>
                </div>
                <Input
                  type="tel"
                  placeholder="87999272064"
                  value={formData.phone}
                  onChange={(e) => {
                    let value = e.target.value.replace(/\D/g, '');
                    if (value.length <= 11) {
                      handleInputChange('phone', value);
                    }
                  }}
                  required
                  className="flex-1 h-12 text-lg border-none bg-transparent focus:ring-0 font-medium"
                />
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-2xl p-4">
              <Input
                type="email"
                placeholder="seu@email.com"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                required
                className="w-full h-12 text-lg border-none bg-transparent focus:ring-0 font-medium"
              />
            </div>
          )}

          <div className="bg-gray-50 rounded-2xl p-4">
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Digite sua senha"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                required
                className="w-full h-12 text-lg border-none bg-transparent focus:ring-0 font-medium pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isLoading || (loginMethod === 'phone' && formData.phone.length < 8) || (loginMethod === 'email' && !formData.email) || !formData.password}
            className="w-full h-14 bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600 text-white rounded-full font-bold text-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "ENTRANDO..." : "ENTRAR"}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => setLocation("/forgot-password")}
            className="text-sm text-gray-500 hover:text-gray-700 transition-colors underline"
          >
            Esqueceu sua senha?
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {currentStep === 1 ? renderMethodSelection() : renderLoginForm()}
    </>
  );
}