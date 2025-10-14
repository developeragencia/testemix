import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { 
  Settings, 
  Globe, 
  Users, 
  Shield,
  Bell,
  Save
} from "lucide-react";

export default function AdminSettingsNew() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [settings, setSettings] = useState({
    appName: "MIX Dating App",
    appDescription: "O melhor app de relacionamentos do Brasil",
    maintenanceMode: false,
    registrationEnabled: true,
    emailVerificationRequired: true,
    maxPhotosPerProfile: 6,
    maxDistance: 100,
    minAge: 18,
    maxAge: 70,
    pushNotificationsEnabled: true,
    emailNotificationsEnabled: true
  });

  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      setLocation("/admin/login");
    }
  }, [setLocation]);

  const { data: currentSettings, isLoading } = useQuery({
    queryKey: ['/api/admin/settings'],
    queryFn: async () => {
      const response = await fetch('/api/admin/settings');
      if (!response.ok) throw new Error('Failed to fetch settings');
      return response.json();
    }
  });

  useEffect(() => {
    if (currentSettings) {
      setSettings({ ...settings, ...currentSettings });
    }
  }, [currentSettings]);

  const saveSettingsMutation = useMutation({
    mutationFn: async (newSettings: typeof settings) => {
      const response = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        },
        body: JSON.stringify(newSettings)
      });
      
      if (!response.ok) throw new Error('Failed to save settings');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/settings'] });
      toast({
        title: "✅ Configurações Salvas",
        description: "Alterações aplicadas com sucesso",
      });
    },
    onError: () => {
      toast({
        title: "❌ Erro",
        description: "Falha ao salvar configurações",
        variant: "destructive"
      });
    }
  });

  if (isLoading) {
    return (
      <AdminLayout title="Configurações do Sistema">
        <div className="flex items-center justify-center h-64 w-full">
          <div className="animate-spin w-8 h-8 border-4 border-pink-500 border-t-transparent rounded-full"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Configurações do Sistema">
      <div className="space-y-3 w-full max-w-full overflow-x-hidden">
        {/* App Settings */}
        <Card className="p-3 bg-blue-800/50 backdrop-blur-sm border-blue-700/50 w-full">
          <div className="flex items-center gap-2 mb-3">
            <Globe className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-semibold text-white">Configurações da Aplicação</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
            <div className="w-full">
              <label className="block text-xs font-medium text-blue-200 mb-1">
                Nome da Aplicação
              </label>
              <Input
                value={settings.appName}
                onChange={(e) => setSettings({ ...settings, appName: e.target.value })}
                className="bg-blue-700/50 border-blue-600/50 text-white text-sm w-full"
              />
            </div>
            
            <div className="w-full">
              <label className="block text-xs font-medium text-blue-200 mb-1">
                Descrição
              </label>
              <Textarea
                value={settings.appDescription}
                onChange={(e) => setSettings({ ...settings, appDescription: e.target.value })}
                className="bg-blue-700/50 border-blue-600/50 text-white text-sm w-full h-20"
              />
            </div>
          </div>
        </Card>

        {/* User Limits */}
        <Card className="p-3 bg-blue-800/50 backdrop-blur-sm border-blue-700/50 w-full">
          <div className="flex items-center gap-2 mb-3">
            <Users className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-semibold text-white">Limites de Usuário</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-blue-200 mb-1">
                Máximo de Fotos por Perfil
              </label>
              <Input
                type="number"
                value={settings.maxPhotosPerProfile}
                onChange={(e) => setSettings({ ...settings, maxPhotosPerProfile: parseInt(e.target.value) })}
                className="bg-blue-700/50 border-blue-600/50 text-white text-sm"
              />
            </div>
            
            <div>
              <label className="block text-xs font-medium text-blue-200 mb-1">
                Distância Máxima (km)
              </label>
              <Input
                type="number"
                value={settings.maxDistance}
                onChange={(e) => setSettings({ ...settings, maxDistance: parseInt(e.target.value) })}
                className="bg-blue-700/50 border-blue-600/50 text-white text-sm"
              />
            </div>
            
            <div>
              <label className="block text-xs font-medium text-blue-200 mb-1">
                Idade Mínima
              </label>
              <Input
                type="number"
                value={settings.minAge}
                onChange={(e) => setSettings({ ...settings, minAge: parseInt(e.target.value) })}
                className="bg-blue-700/50 border-blue-600/50 text-white text-sm"
              />
            </div>
            
            <div>
              <label className="block text-xs font-medium text-blue-200 mb-1">
                Idade Máxima
              </label>
              <Input
                type="number"
                value={settings.maxAge}
                onChange={(e) => setSettings({ ...settings, maxAge: parseInt(e.target.value) })}
                className="bg-blue-700/50 border-blue-600/50 text-white text-sm"
              />
            </div>
          </div>
        </Card>

        {/* Security Settings */}
        <Card className="p-3 bg-blue-800/50 backdrop-blur-sm border-blue-700/50 w-full">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-semibold text-white">Configurações de Segurança</h3>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-white">Modo de Manutenção</label>
                <p className="text-xs text-blue-200">Desabilita o acesso de usuários</p>
              </div>
              <Switch
                checked={settings.maintenanceMode}
                onCheckedChange={(checked) => setSettings({ ...settings, maintenanceMode: checked })}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-white">Registro de Novos Usuários</label>
                <p className="text-xs text-blue-200">Permite cadastro de novos usuários</p>
              </div>
              <Switch
                checked={settings.registrationEnabled}
                onCheckedChange={(checked) => setSettings({ ...settings, registrationEnabled: checked })}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-white">Verificação de Email Obrigatória</label>
                <p className="text-xs text-blue-200">Exige verificação de email no cadastro</p>
              </div>
              <Switch
                checked={settings.emailVerificationRequired}
                onCheckedChange={(checked) => setSettings({ ...settings, emailVerificationRequired: checked })}
              />
            </div>
          </div>
        </Card>

        {/* Notification Settings */}
        <Card className="p-3 bg-blue-800/50 backdrop-blur-sm border-blue-700/50 w-full">
          <div className="flex items-center gap-2 mb-3">
            <Bell className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-semibold text-white">Configurações de Notificação</h3>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-white">Push Notifications</label>
                <p className="text-xs text-blue-200">Enviar notificações push</p>
              </div>
              <Switch
                checked={settings.pushNotificationsEnabled}
                onCheckedChange={(checked) => setSettings({ ...settings, pushNotificationsEnabled: checked })}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-white">Email Notifications</label>
                <p className="text-xs text-blue-200">Enviar notificações por email</p>
              </div>
              <Switch
                checked={settings.emailNotificationsEnabled}
                onCheckedChange={(checked) => setSettings({ ...settings, emailNotificationsEnabled: checked })}
              />
            </div>
          </div>
        </Card>

        {/* Save Button */}
        <Card className="p-3 bg-blue-800/50 backdrop-blur-sm border-blue-700/50 w-full">
          <Button
            onClick={() => saveSettingsMutation.mutate(settings)}
            disabled={saveSettingsMutation.isPending}
            className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white"
          >
            <Save className="w-4 h-4 mr-2" />
            {saveSettingsMutation.isPending ? 'Salvando...' : 'Salvar Configurações'}
          </Button>
        </Card>
      </div>
    </AdminLayout>
  );
}