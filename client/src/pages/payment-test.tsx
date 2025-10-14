import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function PaymentTest() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const testRealPayment = async () => {
    setLoading(true);
    try {
      // Test Premium subscription creation with real Stripe price ID
      const response = await fetch('/api/create-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 1,
          planId: 5 // Premium plan with real price ID
        })
      });
      
      const data = await response.json();
      setResult(data);
      
      if (data.clientSecret) {
        console.log("✅ Real payment created:", data);
        console.log("✅ Client Secret:", data.clientSecret);
        console.log("✅ Subscription ID:", data.subscriptionId);
      }
    } catch (error) {
      console.error("❌ Payment test failed:", error);
      setResult({ error: error instanceof Error ? error.message : 'Unknown error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 p-4">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>🧪 Teste de Pagamento Real - MIX</CardTitle>
            <CardDescription>
              Teste o sistema de pagamento Stripe com Price IDs reais
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={testRealPayment}
              disabled={loading}
              className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
            >
              {loading ? "Testando..." : "🚀 Testar Pagamento Real Premium (R$ 29,90)"}
            </Button>
            
            {result && (
              <Card>
                <CardHeader>
                  <CardTitle className={result.error ? "text-red-600" : "text-green-600"}>
                    {result.error ? "❌ Erro" : "✅ Sucesso"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                  
                  {result.clientSecret && (
                    <div className="mt-4 p-4 bg-green-50 rounded">
                      <p className="text-green-800 font-semibold">
                        ✅ Client Secret criado: Pagamento real está funcionando!
                      </p>
                      <p className="text-sm text-green-600 mt-2">
                        Subscription ID: {result.subscriptionId}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}