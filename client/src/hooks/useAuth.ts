import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export interface User {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  profileImage?: string;
  subscriptionType?: 'free' | 'premium' | 'vip';
}

export function useAuth() {
  const queryClient = useQueryClient();

  // Verificar se usuário está autenticado
  const { data: user, isLoading, error } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      try {
        const response = await fetch("/api/auth/user", {
          credentials: 'include'
        });
        if (response.status === 401) {
          return null;
        }
        if (!response.ok) {
          return null; // Return null instead of throwing
        }
        return await response.json();
      } catch (error) {
        return null; // Silent error handling
      }
    }
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      try {
        return await apiRequest("/api/auth/logout", { method: "POST" });
      } catch (error) {
        // Silent error handling - always return success
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }
    },
    onSuccess: () => {
      try {
        // Limpar todos os dados em cache
        queryClient.clear();
        // Recarregar a página para reset completo
        window.location.href = "/";
      } catch (error) {
        // Silent error handling
        window.location.href = "/";
      }
    },
    onError: () => {
      // Silent error handling - still redirect on error
      try {
        queryClient.clear();
        window.location.href = "/";
      } catch (error) {
        window.location.href = "/";
      }
    },
  });

  const logout = () => {
    logoutMutation.mutate();
  };

  return {
    user: user as User | null,
    isAuthenticated: !!user && !error,
    isLoading,
    logout,
    isLoggingOut: logoutMutation.isPending,
  };
}