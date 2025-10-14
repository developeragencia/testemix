import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { 
  MapPin, 
  QrCode, 
  Store, 
  Loader2, 
  Crown,
  X,
  Users,
  Star
} from "lucide-react";
import QrScanner from "qr-scanner";
import QRCode from "qrcode";
import mixLogoHorizontal from "@assets/Logo_MIX_horizontal_1750591494976.png";
import BottomNavigation from "@/components/BottomNavigation";

// Bares e estabelecimentos reais de São Paulo
const estabelecimentos = [
  { id: 1, nome: "Boteco do Valentim", tipo: "Bar", bairro: "Vila Madalena", distancia: "1.2 km", premium: true },
  { id: 2, nome: "Astor", tipo: "Bar/Restaurante", bairro: "Vila Madalena", distancia: "1.5 km", premium: true },
  { id: 3, nome: "Posto 6", tipo: "Bar", bairro: "Vila Madalena", distancia: "1.3 km", premium: true },
  { id: 4, nome: "Bar Secreto", tipo: "Speakeasy", bairro: "Rua Augusta", distancia: "2.1 km", premium: true },
  { id: 5, nome: "Skye Bar", tipo: "Rooftop Bar", bairro: "Jardins", distancia: "3.1 km", premium: true },
  { id: 6, nome: "Mocotó", tipo: "Bar/Restaurante", bairro: "Itaim Bibi", distancia: "4.1 km", premium: true },
  { id: 7, nome: "Bar da Dona Onça", tipo: "Bar/Restaurante", bairro: "Pinheiros", distancia: "2.8 km", premium: true },
  { id: 8, nome: "Bar Brahma", tipo: "Bar Tradicional", bairro: "Centro", distancia: "5.2 km", premium: true }
];

// Pessoas próximas para descobrir
const pessoasProximas = [
  {
    id: 1,
    nome: "Ana",
    idade: 28,
    foto: "https://randomuser.me/api/portraits/women/44.jpg",
    distancia: "500m",
    online: true,
    verificado: true,
    superLike: false,
    interesses: ["Arte", "Café", "Viagem"]
  },
  {
    id: 2,
    nome: "Carlos", 
    idade: 32,
    foto: "https://randomuser.me/api/portraits/men/45.jpg",
    distancia: "800m",
    online: false,
    verificado: true,
    superLike: true,
    interesses: ["Música", "Cinema"]
  },
  {
    id: 3,
    nome: "Fernanda",
    idade: 26,
    foto: "https://randomuser.me/api/portraits/women/55.jpg", 
    distancia: "1.2km",
    online: true,
    verificado: false,
    superLike: false,
    interesses: ["Dança", "Fitness"]
  },
  {
    id: 4,
    nome: "Rafael",
    idade: 29,
    foto: "https://randomuser.me/api/portraits/men/67.jpg",
    distancia: "1.5km", 
    online: true,
    verificado: true,
    superLike: false,
    interesses: ["Tecnologia", "Games"]
  }
];

export default function Localizacao() {
  const [, setLocation] = useLocation();
  const [selectedOption, setSelectedOption] = useState<string>("");
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [qrResult, setQrResult] = useState<string>("");
  const [showEstabelecimentos, setShowEstabelecimentos] = useState(false);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [selectedEstabelecimento, setSelectedEstabelecimento] = useState<any>(null);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showPessoas, setShowPessoas] = useState(false);
  const [showQRGenerated, setShowQRGenerated] = useState(false);
  const [generatedQRCode, setGeneratedQRCode] = useState<string>("");
  
  const qrScannerRef = useRef<QrScanner | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Animações
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  // Inicia o scanner de QR Code
  const startQRScanner = async () => {
    if (!videoRef.current) {
      console.error("Video element not available");
      setIsLoading(null);
      setShowQRScanner(false);
      return;
    }
    
    try {
      // Verifica se o dispositivo tem câmera
      const hasCamera = await QrScanner.hasCamera();
      if (!hasCamera) {
        console.warn("No camera detected on device");
        alert("🚫 Nenhuma câmera detectada.\n\nUse o botão 'Simular Check-in' para testar a funcionalidade.");
        setIsLoading(null);
        return;
      }

      // Configurações otimizadas do scanner
      const qrScanner = new QrScanner(
        videoRef.current,
        (result) => {
          console.log("QR Code detected:", result.data);
          onQrCodeScanned(result.data);
        },
        {
          highlightScanRegion: true,
          highlightCodeOutline: true,
          preferredCamera: 'environment', // Câmera traseira
          maxScansPerSecond: 3, // Reduzido para melhor performance
          returnDetailedScanResult: true,
          calculateScanRegion: (video) => {
            // Define região de scan no centro
            const smallestDimension = Math.min(video.videoWidth, video.videoHeight);
            const scanRegionSize = Math.round(0.6 * smallestDimension);
            const x = Math.round((video.videoWidth - scanRegionSize) / 2);
            const y = Math.round((video.videoHeight - scanRegionSize) / 2);
            return {
              x,
              y,
              width: scanRegionSize,
              height: scanRegionSize,
            };
          }
        }
      );
      
      qrScannerRef.current = qrScanner;
      
      // Inicia o scanner
      await qrScanner.start();
      console.log("QR Scanner started successfully");
      setIsLoading(null);
      
    } catch (error: any) {
      console.error("Error starting QR scanner:", error);
      let errorMessage = "❌ Erro ao acessar a câmera.";
      
      if (error?.name === 'NotAllowedError') {
        errorMessage = "🚫 Permissão de câmera negada.\n\nPor favor, permita o acesso à câmera e tente novamente.";
      } else if (error?.name === 'NotFoundError') {
        errorMessage = "📷 Nenhuma câmera encontrada.\n\nVerifique se seu dispositivo possui câmera.";
      } else if (error?.name === 'NotSupportedError') {
        errorMessage = "⚠️ Câmera não suportada neste navegador.\n\nTente usar Chrome ou Safari.";
      } else if (error?.name === 'NotReadableError') {
        errorMessage = "🔒 Câmera em uso por outro aplicativo.\n\nFeche outros apps que usam câmera.";
      }
      
      alert(errorMessage + "\n\nUse o botão 'Simular Check-in' para testar.");
      setIsLoading(null);
      setShowQRScanner(false);
    }
  };

  // Processa o resultado do QR Code
  const onQrCodeScanned = (data: string) => {
    console.log("Processing QR code data:", data);
    setQrResult(data);
    setSelectedOption("qr");
    stopQRScanner();
    
    try {
      // Tenta parsear como JSON primeiro
      const locationData = JSON.parse(data);
      
      if (locationData.local && locationData.cidade) {
        // QR Code com dados estruturados
        const checkInData = {
          timestamp: new Date().toISOString(),
          local: locationData.local,
          cidade: locationData.cidade,
          endereco: locationData.endereco || "Não informado",
          tipo: locationData.tipo || "Estabelecimento"
        };
        
        // Salva no localStorage
        localStorage.setItem("lastCheckIn", JSON.stringify(checkInData));
        localStorage.setItem("isCheckedIn", "true");
        localStorage.setItem("checkedInLocation", locationData.local);
        
        alert(`🎉 Check-in realizado com sucesso!
        
📍 Local: ${locationData.local}
🏙️ Cidade: ${locationData.cidade}
📅 Horário: ${new Date().toLocaleTimeString('pt-BR')}

✨ Agora você só verá pessoas deste local!
💫 Suas chances de match aumentaram!`);
        
      } else if (locationData.establishment || locationData.venue) {
        // Formato alternativo de QR Code
        const local = locationData.establishment || locationData.venue;
        const checkInData = {
          timestamp: new Date().toISOString(),
          local: local,
          cidade: locationData.city || "São Paulo",
          endereco: locationData.address || "Não informado",
          tipo: locationData.type || "Estabelecimento"
        };
        
        localStorage.setItem("lastCheckIn", JSON.stringify(checkInData));
        localStorage.setItem("isCheckedIn", "true");
        localStorage.setItem("checkedInLocation", local);
        
        alert(`🎉 Check-in realizado!
        
📍 ${local}
🏙️ ${checkInData.cidade}
⏰ ${new Date().toLocaleTimeString('pt-BR')}

🔥 Agora você está conectado ao local!`);
        
      } else {
        // JSON sem estrutura esperada
        throw new Error("Invalid JSON structure");
      }
      
    } catch (error) {
      // Não é JSON válido ou estrutura incorreta
      console.log("QR code is not valid JSON, treating as plain text");
      
      // Tenta extrair informações do texto
      const text = data.toLowerCase();
      let localName = "Local desconhecido";
      
      // Procura por padrões comuns
      if (text.includes("bar")) localName = "Bar";
      else if (text.includes("restaurante")) localName = "Restaurante"; 
      else if (text.includes("cafe") || text.includes("café")) localName = "Café";
      else if (text.includes("club")) localName = "Club";
      else if (text.includes("pub")) localName = "Pub";
      else if (data.length > 5 && data.length < 50) localName = data;
      
      const checkInData = {
        timestamp: new Date().toISOString(),
        local: localName,
        cidade: "São Paulo",
        endereco: "Via QR Code",
        tipo: "Check-in Manual",
        rawData: data
      };
      
      localStorage.setItem("lastCheckIn", JSON.stringify(checkInData));
      localStorage.setItem("isCheckedIn", "true");
      localStorage.setItem("checkedInLocation", localName);
      
      alert(`✅ Check-in realizado!
      
📍 Local: ${localName}
🏙️ São Paulo
⏰ ${new Date().toLocaleTimeString('pt-BR')}
📱 QR Code: ${data.substring(0, 30)}${data.length > 30 ? '...' : ''}

🎯 Você está conectado ao local!`);
    }
    
    // Vibração para feedback (se disponível)
    if (navigator.vibrate) {
      navigator.vibrate([100, 50, 100]);
    }
  };

  // Para o scanner de QR Code
  const stopQRScanner = () => {
    try {
      if (qrScannerRef.current) {
        console.log("Stopping QR scanner");
        qrScannerRef.current.stop();
        qrScannerRef.current.destroy();
        qrScannerRef.current = null;
      }
    } catch (error) {
      console.error("Error stopping QR scanner:", error);
    } finally {
      setIsLoading(null);
      setShowQRScanner(false);
    }
  };

  // Manipula clique em estabelecimento
  const handleEstablishment = () => {
    setSelectedOption("estabelecimento");
    setShowEstabelecimentos(true);
  };

  // Manipula escaneamento de QR Code
  const handleQRScan = async () => {
    setIsLoading("qr");
    setShowQRScanner(true);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    await startQRScanner();
  };

  // Gera QR Code real para estabelecimento
  const generateLocationQRCode = async (locationData: any) => {
    try {
      const qrData = JSON.stringify(locationData);
      const qrCodeDataUrl = await QRCode.toDataURL(qrData, {
        width: 200,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        errorCorrectionLevel: 'M'
      });
      return qrCodeDataUrl;
    } catch (error) {
      console.error('Erro ao gerar QR code:', error);
      return null;
    }
  };

  // Simula QR Codes para teste
  const handleTestQRCode = async () => {
    const testLocations = [
      {
        local: "Boteco do Valentim",
        cidade: "São Paulo",
        endereco: "Rua Harmonia, 110 - Vila Madalena",
        tipo: "Bar"
      },
      {
        local: "Astor Bar",
        cidade: "São Paulo", 
        endereco: "Rua Delfina, 163 - Vila Madalena",
        tipo: "Bar/Restaurante"
      },
      {
        local: "Skye Bar",
        cidade: "São Paulo",
        endereco: "Av. Europa, 1148 - Jardins",
        tipo: "Rooftop Bar"
      },
      {
        local: "Bar Secreto",
        cidade: "São Paulo",
        endereco: "Rua Augusta, 331 - Consolação",
        tipo: "Speakeasy"
      }
    ];
    
    // Seleciona um local aleatório
    const randomLocation = testLocations[Math.floor(Math.random() * testLocations.length)];
    const testData = JSON.stringify(randomLocation);
    
    console.log("Simulating QR code scan with data:", testData);
    onQrCodeScanned(testData);
  };

  // Mostra QR Code gerado para um estabelecimento
  const handleShowQRCode = async (estabelecimento: any) => {
    const locationData = {
      local: estabelecimento.nome,
      cidade: "São Paulo",
      endereco: `${estabelecimento.bairro}, São Paulo`,
      tipo: estabelecimento.tipo,
      distancia: estabelecimento.distancia
    };
    
    const qrCodeImage = await generateLocationQRCode(locationData);
    if (qrCodeImage) {
      setGeneratedQRCode(qrCodeImage);
      setSelectedEstabelecimento(estabelecimento);
      setShowQRGenerated(true);
    }
  };

  // Manipula seleção de estabelecimento
  const handleEstabelecimentoClick = (estabelecimento: any) => {
    if (estabelecimento.premium) {
      setShowPlanModal(true);
      setSelectedEstabelecimento(estabelecimento);
    }
  };

  // Continua para próxima página
  const handleContinue = () => {
    if (selectedOption) {
      const locationData = {
        method: selectedOption,
        qrData: qrResult,
        estabelecimento: selectedEstabelecimento
      };
      localStorage.setItem("userLocation", JSON.stringify(locationData));
      setLocation("/discover");
    }
  };

  // Manipula assinatura Premium
  const handleSubscribe = () => {
    const userData = localStorage.getItem("userData");
    
    if (userData) {
      setLocation("/checkout");
    } else {
      localStorage.setItem("pendingSubscription", "true");
      setLocation("/login");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-pink-900 text-white flex flex-col">
      <div className="flex-1 flex flex-col px-4 py-6">
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="w-full max-w-sm mx-auto flex-1 flex flex-col"
        >
          {/* Header com logo e botão premium */}
          <motion.div variants={itemVariants} className="flex items-center justify-between mb-6">
            <div className="flex-shrink-0">
              <img src={mixLogoHorizontal} alt="Mix Logo" className="h-6 object-contain" />
            </div>
            
            <Button 
              onClick={() => setShowPlanModal(true)}
              className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black font-bold py-2 px-3 rounded-xl shadow-lg text-xs"
            >
              <Crown className="h-4 w-4 mr-1" />
              PREMIUM
            </Button>
          </motion.div>

        {/* Título e descrição */}
        <motion.div variants={itemVariants} className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-3">
            <MapPin className="h-6 w-6 text-pink-400" />
            <h1 className="text-2xl font-bold">Descobrir</h1>
          </div>
          <p className="text-blue-200 text-sm">
            Encontre pessoas incríveis perto de você
          </p>
        </motion.div>
        
        {/* Mapa estilo Google Maps */}
        <motion.div variants={itemVariants} className="mb-4">
          <div className="bg-white rounded-lg overflow-hidden shadow-lg border border-gray-200">
            <div className="bg-white px-3 py-2 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-blue-500 rounded flex items-center justify-center">
                  <MapPin className="h-3 w-3 text-white" />
                </div>
                <span className="text-gray-700 font-medium text-xs">São Paulo, SP</span>
              </div>
              <div className="text-xs text-gray-500">Maps</div>
            </div>
            
            <div className="aspect-video bg-gray-100 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-blue-100">
                <div className="absolute top-0 left-1/4 w-px h-full bg-gray-300"></div>
                <div className="absolute top-0 left-2/4 w-px h-full bg-gray-300"></div>
                <div className="absolute top-0 left-3/4 w-px h-full bg-gray-300"></div>
                <div className="absolute top-1/4 left-0 w-full h-px bg-gray-300"></div>
                <div className="absolute top-2/4 left-0 w-full h-px bg-gray-300"></div>
                <div className="absolute top-3/4 left-0 w-full h-px bg-gray-300"></div>
                
                <div className="absolute top-4 left-8 w-3 h-3 bg-pink-500 rounded-full shadow-md animate-pulse"></div>
                <div className="absolute top-12 right-12 w-3 h-3 bg-purple-500 rounded-full shadow-md animate-pulse delay-500"></div>
                <div className="absolute bottom-8 left-16 w-3 h-3 bg-green-500 rounded-full shadow-md animate-pulse delay-1000"></div>
                <div className="absolute bottom-4 right-8 w-3 h-3 bg-orange-500 rounded-full shadow-md animate-pulse delay-1500"></div>
                
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <div className="w-6 h-6 bg-blue-600 rounded-full shadow-lg border-2 border-white flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                </div>
              </div>
              
              <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 shadow-lg">
                <div className="text-xs text-gray-700 font-medium">São Paulo Centro</div>
                <div className="text-xs text-gray-500">8 pessoas online</div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Opções de localização */}
        <motion.div variants={itemVariants} className="space-y-3 mb-6">
          <motion.div variants={itemVariants} className="text-center mb-4">
            <h3 className="text-lg font-semibold text-blue-100 mb-2">
              Como você quer descobrir pessoas?
            </h3>
            <div className="bg-gradient-to-r from-pink-500/20 to-purple-500/20 rounded-lg p-3 border border-pink-300/30">
              <div className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-green-300 font-medium">127 pessoas online</span>
                </div>
                <div className="text-blue-200">
                  São Paulo • 2.5km
                </div>
              </div>
            </div>
          </motion.div>

          {/* Opção 1: Estabelecimento */}
          <motion.div variants={itemVariants}>
            <Button 
              onClick={handleEstablishment}
              className={`w-full flex items-center justify-between gap-3 p-3 h-auto ${
                selectedOption === "estabelecimento" 
                  ? "bg-pink-600 hover:bg-pink-700" 
                  : "bg-white/10 hover:bg-white/20"
              } border border-white/20 text-white transition-all duration-200 rounded-xl`}
            >
              <div className="flex items-center gap-3">
                <Store className="h-5 w-5 text-pink-400 flex-shrink-0" />
                <div className="text-left">
                  <div className="font-medium text-sm">Ver estabelecimentos próximos</div>
                  <div className="text-xs text-blue-200">
                    35 locais • Bares e restaurantes
                  </div>
                </div>
              </div>
              <div className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full font-medium flex-shrink-0">
                POPULAR
              </div>
            </Button>
          </motion.div>

          {/* Opção 2: Descobrir Pessoas */}
          <motion.div variants={itemVariants}>
            <Button 
              onClick={() => {
                setSelectedOption("pessoas");
                setShowPessoas(true);
              }}
              className={`w-full flex items-center justify-between gap-3 p-3 h-auto ${
                selectedOption === "pessoas" 
                  ? "bg-pink-600 hover:bg-pink-700" 
                  : "bg-white/10 hover:bg-white/20"
              } border border-white/20 text-white transition-all duration-200 rounded-xl`}
            >
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-pink-400 flex-shrink-0" />
                <div className="text-left">
                  <div className="font-medium text-sm">Descobrir pessoas próximas</div>
                  <div className="text-xs text-blue-200">
                    127 online • 6 super likes disponíveis
                  </div>
                </div>
              </div>
              <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs px-2 py-1 rounded-full font-bold animate-pulse flex-shrink-0">
                HOT
              </div>
            </Button>
          </motion.div>

          {/* Opção 3: QR Code */}
          <motion.div variants={itemVariants}>
            <Button 
              onClick={handleQRScan}
              disabled={isLoading === "qr"}
              className={`w-full flex items-center justify-between gap-3 p-3 h-auto ${
                selectedOption === "qr" 
                  ? "bg-pink-600 hover:bg-pink-700" 
                  : "bg-white/10 hover:bg-white/20"
              } border border-white/20 text-white transition-all duration-200 disabled:opacity-50 rounded-xl`}
            >
              <div className="flex items-center gap-3">
                {isLoading === "qr" ? (
                  <Loader2 className="h-5 w-5 text-pink-400 animate-spin flex-shrink-0" />
                ) : (
                  <QrCode className="h-5 w-5 text-pink-400 flex-shrink-0" />
                )}
                <div className="text-left">
                  <div className="font-medium text-sm">
                    {isLoading === "qr" ? "Iniciando câmera..." : "Fazer check-in com QR Code"}
                  </div>
                  <div className="text-xs text-blue-200">
                    {qrResult ? `Último scan: ${qrResult.substring(0, 25)}...` : "Escaneie o QR Code do local"}
                  </div>
                </div>
              </div>
              <div className="bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium flex-shrink-0">
                GRÁTIS
              </div>
            </Button>
          </motion.div>
        </motion.div>

          {/* Botão Continuar */}
          {selectedOption && (
            <motion.div 
              variants={itemVariants}
              className="mt-6"
            >
              <Button 
                onClick={handleContinue}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white py-3 rounded-xl font-semibold text-base shadow-lg"
              >
                Continuar
              </Button>
            </motion.div>
          )}

          {/* Opção de Pular */}
          <motion.div 
            variants={itemVariants}
            className="mt-4 mb-6"
          >
            <Button 
              onClick={() => setLocation("/discover")}
              variant="ghost"
              className="w-full text-blue-200 hover:text-white hover:bg-white/10 py-2 rounded-xl font-medium text-sm"
            >
              Pular por agora
            </Button>
            <p className="text-xs text-blue-300 text-center mt-2">
              Você pode configurar sua localização depois nas configurações
            </p>
          </motion.div>
      </motion.div>

      {/* Modal Scanner QR Code */}
      {showQRScanner && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 w-full max-w-md"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800">Scanner QR Code</h3>
              <Button 
                onClick={stopQRScanner}
                variant="ghost" 
                size="sm"
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            
            <div className="aspect-square bg-gray-900 rounded-lg overflow-hidden mb-4 relative">
              <video 
                ref={videoRef}
                className="w-full h-full object-cover"
                playsInline
                autoPlay
                muted
              />
              
              {/* Overlay de scanning */}
              <div className="absolute inset-0 pointer-events-none">
                {/* Frame de scanning */}
                <div className="absolute inset-4 border-2 border-white/50 rounded-lg">
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-green-400 rounded-tl-lg"></div>
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-green-400 rounded-tr-lg"></div>
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-green-400 rounded-bl-lg"></div>
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-green-400 rounded-br-lg"></div>
                </div>
                
                {/* Linha de scanning animada */}
                <div className="absolute inset-4 overflow-hidden rounded-lg">
                  <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-green-400 to-transparent animate-pulse"></div>
                  <div className="absolute top-8 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-green-400 to-transparent animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                  <div className="absolute top-16 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-green-400 to-transparent animate-pulse" style={{ animationDelay: '1s' }}></div>
                </div>
                
                {/* Texto centralizado */}
                <div className="absolute bottom-6 left-0 right-0 text-center">
                  <div className="bg-black/70 text-white text-xs px-3 py-1 rounded-full inline-block">
                    Posicione o QR Code na área marcada
                  </div>
                </div>
              </div>
            </div>
            
            <p className="text-gray-600 text-center text-sm mb-4">
              Aponte a câmera para o QR Code do estabelecimento
            </p>
            
            <div className="border-t border-gray-200 pt-4 space-y-3">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-yellow-800 text-xs text-center">
                  💡 <strong>Dica:</strong> Mantenha o QR Code bem iluminado e centralizado
                </p>
              </div>
              
              <div className="text-center">
                <p className="text-gray-500 text-xs mb-2">
                  Problemas com a câmera?
                </p>
                <Button 
                  onClick={handleTestQRCode}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-2 text-sm font-medium"
                >
                  🎯 Simular Check-in de Teste
                </Button>
                <p className="text-gray-400 text-xs mt-1">
                  Testa um check-in em estabelecimento aleatório
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Modal Lista de Estabelecimentos */}
      {showEstabelecimentos && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl w-full max-w-md max-h-[80vh] overflow-hidden"
          >
            <div className="bg-gradient-to-r from-pink-600 to-purple-600 text-white p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold">Estabelecimentos em SP</h3>
                <Button 
                  onClick={() => setShowEstabelecimentos(false)}
                  variant="ghost" 
                  size="sm"
                  className="text-white hover:bg-white/20"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <p className="text-pink-100 text-sm mt-2">
                Escolha onde você quer se conectar
              </p>
            </div>
            
            <div className="p-4 max-h-96 overflow-y-auto">
              <div className="space-y-3">
                {estabelecimentos.map((estabelecimento) => (
                  <motion.div
                    key={estabelecimento.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="font-semibold text-gray-800">{estabelecimento.nome}</div>
                            {estabelecimento.premium && (
                              <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                                PRO
                              </span>
                            )}
                          </div>
                          <div className="text-sm text-gray-600">{estabelecimento.tipo} • {estabelecimento.bairro}</div>
                          <div className="text-xs text-gray-500">{estabelecimento.distancia}</div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleEstabelecimentoClick(estabelecimento)}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm py-2"
                        >
                          {estabelecimento.premium ? "Acessar Premium" : "Selecionar Local"}
                        </Button>
                        <Button
                          onClick={() => handleShowQRCode(estabelecimento)}
                          variant="outline"
                          className="bg-white hover:bg-gray-50 text-gray-700 border-gray-300 text-sm py-2 px-3"
                        >
                          <QrCode className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Modal Plano Premium */}
      {showPlanModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl w-full max-w-md overflow-hidden"
          >
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Crown className="h-8 w-8 text-white" />
              </div>
              
              <h3 className="text-xl font-bold text-gray-800 mb-2">Acesso Premium Necessário</h3>
              <p className="text-gray-600 mb-6">
                Para acessar estabelecimentos específicos e ver apenas pessoas desses locais, 
                você precisa do plano Premium. Faça upgrade agora!
              </p>
              
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-4 mb-6">
                <h4 className="font-semibold text-gray-800 mb-2">🎯 Com o Plano Premium você pode:</h4>
                <ul className="text-sm text-gray-600 space-y-1 text-left">
                  <li>• Acessar bares e restaurantes específicos</li>
                  <li>• Ver apenas pessoas desses estabelecimentos</li>
                  <li>• Matches ilimitados</li>
                  <li>• Super likes diários</li>
                  <li>• Modo invisível</li>
                  <li>• Filtros avançados de busca</li>
                  <li>• Chat prioritário</li>
                </ul>
              </div>
            </div>
            
            <div className="p-4 border-t border-gray-200 space-y-3">
              <Button 
                onClick={handleSubscribe}
                className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-bold py-3 text-lg"
              >
                <Crown className="h-5 w-5 mr-2" />
                Assinar Premium - R$ 19,90/mês
              </Button>
              <Button 
                onClick={() => setShowPlanModal(false)}
                variant="ghost"
                className="w-full text-gray-600 hover:text-gray-800"
              >
                Cancelar
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Modal Pessoas Próximas */}
      {showPessoas && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl w-full max-w-md max-h-[80vh] overflow-hidden"
          >
            <div className="bg-gradient-to-r from-pink-600 to-purple-600 text-white p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold">Pessoas Próximas</h3>
                <Button 
                  onClick={() => setShowPessoas(false)}
                  variant="ghost" 
                  size="sm"
                  className="text-white hover:bg-white/20"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <p className="text-pink-100 text-sm mt-2">
                Descubra pessoas incríveis perto de você
              </p>
            </div>
            
            <div className="p-4 max-h-96 overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                {pessoasProximas.map((pessoa) => (
                  <motion.div
                    key={pessoa.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="bg-gray-50 rounded-xl p-3 border border-gray-200"
                  >
                    <div className="relative mb-2">
                      <img 
                        src={pessoa.foto} 
                        alt={pessoa.nome}
                        className="w-full aspect-square object-cover rounded-lg"
                      />
                      {pessoa.online && (
                        <div className="absolute top-2 right-2 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
                      )}
                      {pessoa.superLike && (
                        <div className="absolute top-2 left-2">
                          <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        </div>
                      )}
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <span className="font-semibold text-gray-800">{pessoa.nome}</span>
                        {pessoa.verificado && (
                          <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          </div>
                        )}
                      </div>
                      <div className="text-sm text-gray-600">{pessoa.idade} anos</div>
                      <div className="text-xs text-gray-500">{pessoa.distancia}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Modal QR Code Gerado */}
      {showQRGenerated && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl w-full max-w-md overflow-hidden"
          >
            <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold">QR Code do Local</h3>
                <Button 
                  onClick={() => setShowQRGenerated(false)}
                  variant="ghost" 
                  size="sm"
                  className="text-white hover:bg-white/20"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <p className="text-green-100 text-sm mt-2">
                Escaneie para fazer check-in
              </p>
            </div>
            
            <div className="p-6">
              {selectedEstabelecimento && (
                <div className="text-center mb-4">
                  <h4 className="font-bold text-gray-800 text-lg">{selectedEstabelecimento.nome}</h4>
                  <p className="text-gray-600 text-sm">{selectedEstabelecimento.tipo} • {selectedEstabelecimento.bairro}</p>
                  <p className="text-gray-500 text-xs">{selectedEstabelecimento.distancia}</p>
                </div>
              )}
              
              {generatedQRCode && (
                <div className="text-center mb-4">
                  <div className="bg-white p-4 rounded-lg inline-block border-2 border-gray-200">
                    <img src={generatedQRCode} alt="QR Code do Local" className="w-48 h-48" />
                  </div>
                  <p className="text-gray-600 text-sm mt-2">
                    Mostre este QR Code para outros usuários escanearem
                  </p>
                </div>
              )}
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <h5 className="font-semibold text-blue-800 mb-2">📱 Como usar:</h5>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Mostre este QR Code para outros usuários</li>
                  <li>• Eles podem escanear para fazer check-in no local</li>
                  <li>• Pessoas no mesmo local aparecem primeiro</li>
                  <li>• Aumenta suas chances de match!</li>
                </ul>
              </div>
              
              <div className="flex gap-3">
                <Button 
                  onClick={() => {
                    if (navigator.share && generatedQRCode) {
                      navigator.share({
                        title: `Check-in no ${selectedEstabelecimento?.nome}`,
                        text: `Venha para o ${selectedEstabelecimento?.nome}! Escaneie o QR Code para fazer check-in.`,
                        url: window.location.href
                      });
                    }
                  }}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                >
                  📤 Compartilhar
                </Button>
                <Button 
                  onClick={() => setShowQRGenerated(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Fechar
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
      </div>
      
      {/* Bottom Navigation */}
      <BottomNavigation />
    </div>
  );
}