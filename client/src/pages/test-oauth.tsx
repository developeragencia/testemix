import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { FaGoogle, FaFacebook } from "react-icons/fa";

export default function TestOAuth() {
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [testType, setTestType] = useState<string>("");
  const { toast } = useToast();

  const testGoogleOAuth = async () => {
    setIsLoading(true);
    setTestType("google");
    try {
      const response = await fetch("/api/test-oauth", {
        method: "GET",
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        toast({
          title: "Google OAuth Test Successful",
          description: `TempId: ${data.tempId}`,
        });
        setLocation("/oauth-welcome");
      } else {
        toast({
          title: "Google OAuth Test Failed",
          description: "Erro no teste Google OAuth",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Erro Google",
        description: "Falha na conexão Google",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      setTestType("");
    }
  };

  const testFacebookOAuth = async () => {
    setIsLoading(true);
    setTestType("facebook");
    try {
      const response = await fetch("/api/test-facebook-oauth", {
        method: "GET",
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        toast({
          title: "Facebook OAuth Test Successful",
          description: `TempId: ${data.tempId}`,
        });
        setLocation("/oauth-welcome");
      } else {
        toast({
          title: "Facebook OAuth Test Failed",
          description: "Erro no teste Facebook OAuth",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Erro Facebook",
        description: "Falha na conexão Facebook",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      setTestType("");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-500 via-purple-500 to-blue-500 flex flex-col items-center justify-center p-6">
      <Card className="w-full max-w-md bg-white/95 backdrop-blur-sm border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="text-center text-2xl font-bold text-gray-800">
            Teste OAuth Completo
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-center text-gray-600">
            Teste o sistema OAuth do Google e Facebook
          </p>
          
          <Button 
            onClick={testGoogleOAuth}
            disabled={isLoading}
            className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold flex items-center justify-center gap-2"
          >
            <FaGoogle className="h-5 w-5" />
            {isLoading && testType === "google" ? "Testando Google..." : "Testar Google OAuth"}
          </Button>

          <Button 
            onClick={testFacebookOAuth}
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center justify-center gap-2"
          >
            <FaFacebook className="h-5 w-5" />
            {isLoading && testType === "facebook" ? "Testando Facebook..." : "Testar Facebook OAuth"}
          </Button>
          
          <div className="border-t pt-4">
            <Button 
              onClick={() => setLocation("/oauth-welcome")}
              variant="outline"
              className="w-full mb-2"
            >
              Ver Página OAuth Welcome
            </Button>
            <Button 
              onClick={() => setLocation("/login")}
              variant="outline"
              className="w-full"
            >
              Voltar ao Login
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}