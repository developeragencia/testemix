import { useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  UserCheck, 
  CheckCircle,
  X,
  Clock,
  AlertTriangle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminVerifications() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    const adminToken = localStorage.getItem("adminToken");
    if (!adminToken) {
      setLocation("/admin");
    }
  }, [setLocation]);

  const { data: verifications, isLoading } = useQuery({
    queryKey: ['/api/admin/verifications'],
    queryFn: async () => {
      const response = await fetch('/api/admin/verifications');
      if (!response.ok) {
        throw new Error('Failed to fetch verifications');
      }
      return response.json();
    }
  });

  const approveVerificationMutation = useMutation({
    mutationFn: async (verificationId: number) => {
      const response = await fetch(`/api/admin/verifications/${verificationId}/approve`, {
        method: 'POST'
      });
      if (!response.ok) {
        throw new Error('Failed to approve verification');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/verifications'] });
      toast({
        title: "Sucesso",
        description: "Verificação aprovada com sucesso"
      });
    }
  });

  const rejectVerificationMutation = useMutation({
    mutationFn: async (verificationId: number) => {
      const response = await fetch(`/api/admin/verifications/${verificationId}/reject`, {
        method: 'POST'
      });
      if (!response.ok) {
        throw new Error('Failed to reject verification');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/verifications'] });
      toast({
        title: "Sucesso",
        description: "Verificação rejeitada"
      });
    }
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-500/20 text-yellow-300 border-yellow-500/30">Pendente</Badge>;
      case 'approved':
        return <Badge className="bg-green-500/20 text-green-300 border-green-500/30">Aprovada</Badge>;
      case 'rejected':
        return <Badge className="bg-red-500/20 text-red-300 border-red-500/30">Rejeitada</Badge>;
      default:
        return <Badge className="bg-gray-500/20 text-gray-300 border-gray-500/30">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <AdminLayout title="Verificações de Usuários">
        <div className="animate-pulse space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 bg-blue-800/50 rounded-lg"></div>
          ))}
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Verificações de Usuários">
      <div className="space-y-4 w-full">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Card className="p-3 bg-blue-800/50 backdrop-blur-sm border-blue-700/50">
            <div className="flex items-center gap-3">
              <Clock className="w-6 h-6 text-yellow-400" />
              <div>
                <p className="text-blue-200 text-sm">Pendentes</p>
                <p className="text-white text-lg font-bold">
                  {verifications?.filter((v: any) => v.status === 'pending').length || 0}
                </p>
              </div>
            </div>
          </Card>
          
          <Card className="p-3 bg-blue-800/50 backdrop-blur-sm border-blue-700/50">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-green-400" />
              <div>
                <p className="text-blue-200 text-sm">Aprovadas</p>
                <p className="text-white text-lg font-bold">
                  {verifications?.filter((v: any) => v.status === 'approved').length || 0}
                </p>
              </div>
            </div>
          </Card>
          
          <Card className="p-3 bg-blue-800/50 backdrop-blur-sm border-blue-700/50">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-red-400" />
              <div>
                <p className="text-blue-200 text-sm">Rejeitadas</p>
                <p className="text-white text-lg font-bold">
                  {verifications?.filter((v: any) => v.status === 'rejected').length || 0}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Verifications List */}
        <Card className="p-4 bg-blue-800/50 backdrop-blur-sm border-blue-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Solicitações de Verificação</h3>
          <div className="space-y-3">
            {verifications && verifications.length > 0 ? (
              verifications.map((verification: any) => (
                <div key={verification.id} className="flex items-center justify-between p-3 bg-blue-700/30 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
                      <UserCheck className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-white font-medium">{verification.userName || 'Usuário'}</p>
                      <p className="text-blue-200 text-sm">{verification.type || 'Verificação de identidade'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {getStatusBadge(verification.status || 'pending')}
                    {verification.status === 'pending' && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700"
                          onClick={() => approveVerificationMutation.mutate(verification.id)}
                          disabled={approveVerificationMutation.isPending}
                        >
                          <CheckCircle className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => rejectVerificationMutation.mutate(verification.id)}
                          disabled={rejectVerificationMutation.isPending}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <UserCheck className="w-12 h-12 text-blue-400 mx-auto mb-3" />
                <p className="text-blue-200">Nenhuma verificação encontrada</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
}