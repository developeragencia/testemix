import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, XCircle, AlertCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OAuthTestResult() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [testResults, setTestResults] = useState<any>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const runOAuthTest = async () => {
      try {
        console.log("🔵 Running OAuth system test...");
        
        // Test 1: Test OAuth endpoint
        const oauthTest = await fetch("/api/test-oauth", {
          credentials: "include"
        });
        
        let testResult: any = {
          oauthEndpoint: oauthTest.ok ? "✅ PASS" : "❌ FAIL",
          sessionStorage: "❌ FAIL",
          userAuthentication: "❌ FAIL",
          accountCreation: "❌ FAIL"
        };
        
        if (oauthTest.ok) {
          // Test 2: Check if session is maintained
          const userTest = await fetch("/api/auth/user", {
            credentials: "include"
          });
          
          testResult.sessionStorage = userTest.ok ? "✅ PASS" : "❌ FAIL";
          testResult.userAuthentication = userTest.ok ? "✅ PASS" : "❌ FAIL";
          
          if (userTest.ok) {
            // Test 3: Try to create account
            const accountTest = await fetch("/api/auth/create-oauth-account", {
              method: "POST",
              credentials: "include",
              headers: {
                "Content-Type": "application/json"
              }
            });
            
            testResult.accountCreation = accountTest.ok ? "✅ PASS" : "❌ FAIL";
            
            if (accountTest.ok) {
              const accountData = await accountTest.json();
              testResult.accountData = accountData;
            }
          }
        }
        
        setTestResults(testResult);
      } catch (error) {
        console.error("🔴 OAuth test error:", error);
        setTestResults({
          oauthEndpoint: "❌ FAIL",
          sessionStorage: "❌ FAIL", 
          userAuthentication: "❌ FAIL",
          accountCreation: "❌ FAIL",
          error: error.message
        });
      } finally {
        setIsLoading(false);
      }
    };

    runOAuthTest();
  }, []);

  const allTestsPassed = Object.values(testResults).every(result => 
    typeof result === 'string' && result.includes('✅')
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-500 via-purple-500 to-blue-500 flex flex-col items-center justify-center p-6">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {isLoading ? (
              <AlertCircle className="h-6 w-6 text-blue-500" />
            ) : allTestsPassed ? (
              <CheckCircle className="h-6 w-6 text-green-500" />
            ) : (
              <XCircle className="h-6 w-6 text-red-500" />
            )}
            Teste Sistema OAuth MIX
          </CardTitle>
          <CardDescription>
            Verificando funcionalidade completa do sistema OAuth
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center p-8">
              <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
              <span className="ml-3">Executando testes...</span>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium">Endpoint OAuth</span>
                  <span className="text-sm font-mono">{testResults.oauthEndpoint}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium">Armazenamento de Sessão</span>
                  <span className="text-sm font-mono">{testResults.sessionStorage}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium">Autenticação de Usuário</span>
                  <span className="text-sm font-mono">{testResults.userAuthentication}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium">Criação de Conta</span>
                  <span className="text-sm font-mono">{testResults.accountCreation}</span>
                </div>
              </div>

              {allTestsPassed && (
                <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-semibold text-green-800">Todos os testes passaram!</span>
                  </div>
                  <p className="text-green-700 text-sm">
                    O sistema OAuth está funcionando perfeitamente. Você pode testar o Google OAuth real agora.
                  </p>
                </div>
              )}

              {!allTestsPassed && (
                <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <XCircle className="h-5 w-5 text-red-600" />
                    <span className="font-semibold text-red-800">Alguns testes falharam</span>
                  </div>
                  <p className="text-red-700 text-sm">
                    Verificar logs do servidor para debugging.
                  </p>
                </div>
              )}

              <div className="flex gap-4 mt-6">
                <Button 
                  onClick={() => setLocation("/test-google-oauth.html")}
                  className="flex-1"
                  variant="outline"
                >
                  Testar Google OAuth Real
                </Button>
                <Button 
                  onClick={() => setLocation("/login")}
                  className="flex-1"
                >
                  Ir para Login
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}