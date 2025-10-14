import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, ArrowLeft, ExternalLink } from "lucide-react";
import { FaGoogle, FaFacebook } from "react-icons/fa";

export default function OAuthSetup() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-500 via-purple-500 to-blue-500 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-2xl space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 bg-white rounded-full flex items-center justify-center shadow-lg">
            <AlertCircle className="h-10 w-10 text-orange-500" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Configuração OAuth Necessária
          </h1>
          <p className="text-white/90 text-lg">
            Para ativar o login social, configure as credenciais OAuth
          </p>
        </div>

        {/* Google OAuth Setup */}
        <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FaGoogle className="h-6 w-6 text-red-500" />
              Google OAuth Setup
            </CardTitle>
            <CardDescription>
              Configure o login com Google para permitir que usuários se cadastrem facilmente
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">Passos para configurar:</h3>
              <ol className="list-decimal list-inside space-y-1 text-sm">
                <li>Acesse <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline inline-flex items-center gap-1">Google Cloud Console <ExternalLink className="h-3 w-3" /></a></li>
                <li>Crie um projeto ou selecione um existente</li>
                <li>Vá em "APIs & Services" → "Credentials"</li>
                <li>Crie uma "OAuth 2.0 Client ID"</li>
                <li>Configure a URL de redirecionamento: <code className="bg-gray-200 px-1 rounded">http://localhost:5000/api/auth/google/callback</code></li>
              </ol>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">Variáveis necessárias:</h4>
              <ul className="space-y-1 text-sm">
                <li><code className="bg-blue-100 px-2 py-1 rounded">GOOGLE_CLIENT_ID</code> - Chave pública do cliente</li>
                <li><code className="bg-blue-100 px-2 py-1 rounded">GOOGLE_CLIENT_SECRET</code> - Chave secreta</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Facebook OAuth Setup */}
        <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FaFacebook className="h-6 w-6 text-blue-600" />
              Facebook OAuth Setup
            </CardTitle>
            <CardDescription>
              Configure o login com Facebook para ampliar as opções de cadastro
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">Passos para configurar:</h3>
              <ol className="list-decimal list-inside space-y-1 text-sm">
                <li>Acesse <a href="https://developers.facebook.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline inline-flex items-center gap-1">Facebook Developers <ExternalLink className="h-3 w-3" /></a></li>
                <li>Crie um app ou selecione um existente</li>
                <li>Adicione o produto "Facebook Login"</li>
                <li>Configure a URL de redirecionamento: <code className="bg-gray-200 px-1 rounded">http://localhost:5000/api/auth/facebook/callback</code></li>
              </ol>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">Variáveis necessárias:</h4>
              <ul className="space-y-1 text-sm">
                <li><code className="bg-blue-100 px-2 py-1 rounded">FACEBOOK_APP_ID</code> - ID do aplicativo Facebook</li>
                <li><code className="bg-blue-100 px-2 py-1 rounded">FACEBOOK_APP_SECRET</code> - Chave secreta do app</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-4 justify-center">
          <Button
            onClick={() => setLocation("/login")}
            variant="outline"
            className="bg-white/20 text-white border-white/30 hover:bg-white/30"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar ao Login
          </Button>
        </div>
      </div>
    </div>
  );
}