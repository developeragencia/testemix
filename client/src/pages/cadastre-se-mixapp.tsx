import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Eye, EyeOff, Heart, Edit } from "lucide-react";
import { FaGoogle, FaFacebook } from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";
import mixLogo from "@assets/Logo_MIX_horizontal_1752607947932.png";
import PhotoEditor from "@/components/PhotoEditor";

// Passo a passo EXATO do cadastro Tinder:
// 1. Escolha do método de cadastro (telefone, Facebook, Google, Apple)
// 2. Telefone: inserir número → verificação SMS → código
// 3. Nome: "Meu primeiro nome é..." 
// 4. Data de nascimento: dropdowns dia/mês/ano
// 5. Email e senha
// 6. Localização
// 7. Fotos (mínimo 2)
// 8. Interesses
// 9. Bio opcional
// 10. Preferências de busca

export default function CadastreseMixapp() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPhotoEditor, setShowPhotoEditor] = useState(false);
  const [tempPhotoUrl, setTempPhotoUrl] = useState('');
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    signupMethod: "", // phone, facebook, google, email
    phone: "",
    firstName: "",
    lastName: "",
    birthDay: "",
    birthMonth: "",
    birthYear: "",
    email: "",
    password: "",
    gender: "", // homem, mulher, além-de-binário
    showGender: true,
    sexualOrientation: [] as string[], // até 3 seleções
    showOrientation: true,
    interestedIn: [] as string[], // homens, mulheres, além-de-binário
    location: "",
    city: "",
    profilePhoto: "", // foto principal do perfil
    photos: [] as string[], // fotos adicionais
    interests: [] as string[], // hobbies/interesses
    bio: "",
    profession: "", // trabalho
    education: "", // estudos
    company: "", // empresa
    school: "", // escola/universidade
    lookingFor: "", // relacionamento-sério, casual, não-sei, amizades
    lifestyle: [] as string[], // estilo de vida
    agreeTerms: false,
    agePreferenceMin: 18,
    agePreferenceMax: 35,
    distancePreference: 50,
  });

  // Capitalizar primeira letra
  const capitalizeFirst = (text: string) => {
    if (!text) return text;
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  };

  const handleInputChange = (field: string, value: any) => {
    // Campos que devem ter primeira letra maiúscula
    const capitalizeFields = ['firstName', 'lastName', 'city', 'profession', 'education', 'company', 'school'];
    
    if (capitalizeFields.includes(field) && typeof value === 'string') {
      value = capitalizeFirst(value);
    }
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNextStep = () => {
    if (currentStep < 16) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleOAuthLogin = (provider: string) => {
    setIsLoading(true);
    toast({
      title: "Redirecionando...",
      description: `Conectando com ${provider}`,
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

  const renderStepIndicator = () => (
    <div className="flex justify-center mb-6">
      <div className="flex space-x-1">
        {Array.from({ length: 16 }).map((_, index) => (
          <div
            key={index}
            className={`w-4 h-1 rounded-full transition-colors ${
              index + 1 <= currentStep ? 'bg-pink-500' : 'bg-gray-300'
            }`}
          />
        ))}
      </div>
    </div>
  );

  // PASSO 1: Escolha do método de cadastro (EXATO COMO TINDER)
  const renderStepOne = () => (
    <div className="space-y-8">
      <div className="text-center mt-8">
        <h2 className="text-3xl font-bold text-white mb-4">Bem-vindo ao MIX</h2>
        <p className="text-white/90 text-lg">Por favor, siga as regras da comunidade.</p>
      </div>

      <div className="space-y-5 mt-12">
        {/* Botão continuar com telefone - PRIMEIRA OPÇÃO como Tinder */}
        <Button
          onClick={() => {
            handleInputChange('signupMethod', 'phone');
            handleNextStep();
          }}
          className="w-full h-16 bg-white text-gray-700 hover:bg-gray-100 font-bold text-lg rounded-full shadow-lg flex items-center justify-center space-x-4"
        >
          <span className="text-2xl">📱</span>
          <span>CONTINUAR COM TELEFONE</span>
        </Button>

        {/* Botão Facebook */}
        <Button
          onClick={() => handleOAuthLogin('facebook')}
          disabled={isLoading}
          className="w-full h-16 bg-white text-blue-600 hover:bg-gray-100 font-bold text-lg rounded-full shadow-lg flex items-center justify-center space-x-4"
        >
          <FaFacebook className="w-7 h-7" />
          <span>CONTINUAR COM FACEBOOK</span>
        </Button>

        {/* Botão Google */}
        <Button
          onClick={() => handleOAuthLogin('google')}
          disabled={isLoading}
          className="w-full h-16 bg-white text-gray-700 hover:bg-gray-100 font-bold text-lg rounded-full shadow-lg flex items-center justify-center space-x-4"
        >
          <FaGoogle className="w-7 h-7 text-red-500" />
          <span>CONTINUAR COM GOOGLE</span>
        </Button>
      </div>

      <div className="text-center mt-8">
        <button
          onClick={() => setLocation('/login')}
          className="text-white/90 hover:text-white underline text-lg font-medium"
        >
          Já tem uma conta? Faça login
        </button>
      </div>

      <p className="text-sm text-white/70 text-center leading-relaxed mt-8 px-4">
        Ao tocar em "Criar conta" ou "Entrar", você concorda com nossos{" "}
        <span className="underline font-medium">Termos</span>. Saiba como processamos seus dados em nossa{" "}
        <span className="underline font-medium">Política de Privacidade</span> e{" "}
        <span className="underline font-medium">Política de Cookies</span>.
      </p>
    </div>
  );

  // PASSO 2: Número de telefone (como Tinder)
  const renderStepTwo = () => (
    <div className="space-y-8">
      <div className="text-center mt-8">
        <h2 className="text-3xl font-bold text-white mb-4">Meu número é</h2>
      </div>

      <div className="space-y-6 mt-12">
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <div className="flex space-x-4">
            <div className="bg-gray-100 rounded-xl px-4 py-4 flex items-center">
              <span className="font-bold text-lg">🇧🇷 +55</span>
            </div>
            <Input
              type="tel"
              placeholder="(11) 99999-9999"
              value={formData.phone}
              onChange={(e) => {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length <= 11) {
                  if (value.length > 6) {
                    value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7)}`;
                  } else if (value.length > 2) {
                    value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
                  }
                }
                handleInputChange('phone', value);
              }}
              className="flex-1 h-14 text-xl border-none bg-transparent focus:ring-0 font-medium"
            />
          </div>
        </div>

        <Button
          onClick={() => {
            if (formData.phone.length >= 14) {
              handleNextStep();
            } else {
              toast({
                title: "Número inválido",
                description: "Digite um número válido",
                variant: "destructive",
              });
            }
          }}
          disabled={formData.phone.length < 14}
          className="w-full h-16 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold text-lg rounded-full shadow-lg"
        >
          CONTINUAR
        </Button>
      </div>
    </div>
  );

  // PASSO 3: Nome e Sobrenome
  const renderStepThree = () => (
    <div className="space-y-8">
      <div className="text-center mt-8">
        <h2 className="text-3xl font-bold text-white mb-4">Como você se chama?</h2>
      </div>

      <div className="space-y-6 mt-12">
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <Input
            type="text"
            value={formData.firstName}
            onChange={(e) => handleInputChange('firstName', e.target.value)}
            className="w-full text-2xl border-none bg-transparent focus:ring-0 text-center font-light"
            placeholder="Primeiro nome"
            autoFocus
            style={{ textTransform: 'none' }}
          />
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <Input
            type="text"
            value={formData.lastName}
            onChange={(e) => handleInputChange('lastName', e.target.value)}
            className="w-full text-2xl border-none bg-transparent focus:ring-0 text-center font-light"
            placeholder="Sobrenome"
            style={{ textTransform: 'none' }}
          />
        </div>

        <p className="text-white/90 text-lg text-center leading-relaxed">
          Esse é o nome que aparecerá no MIX. Não é possível alterá-lo depois.
        </p>

        <Button
          onClick={handleNextStep}
          disabled={formData.firstName.length < 2 || formData.lastName.length < 2}
          className="w-full h-16 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold text-lg rounded-full shadow-lg"
        >
          CONTINUAR
        </Button>
      </div>
    </div>
  );

  // PASSO 4: Data de nascimento (dropdowns como Tinder)
  const renderStepFour = () => {
    const days = Array.from({ length: 31 }, (_, i) => i + 1);
    const months = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 82 }, (_, i) => currentYear - 18 - i);

    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Minha data de nascimento é</h2>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {/* Dia */}
            <div className="bg-white rounded-lg">
              <select
                value={formData.birthDay}
                onChange={(e) => handleInputChange('birthDay', e.target.value)}
                className="w-full h-12 bg-transparent border-none text-center text-lg focus:ring-0"
              >
                <option value="">Dia</option>
                {days.map(day => (
                  <option key={day} value={day}>{day}</option>
                ))}
              </select>
            </div>

            {/* Mês */}
            <div className="bg-white rounded-lg">
              <select
                value={formData.birthMonth}
                onChange={(e) => handleInputChange('birthMonth', e.target.value)}
                className="w-full h-12 bg-transparent border-none text-center text-lg focus:ring-0"
              >
                <option value="">Mês</option>
                {months.map((month, index) => (
                  <option key={index} value={index + 1}>{month}</option>
                ))}
              </select>
            </div>

            {/* Ano */}
            <div className="bg-white rounded-lg">
              <select
                value={formData.birthYear}
                onChange={(e) => handleInputChange('birthYear', e.target.value)}
                className="w-full h-12 bg-transparent border-none text-center text-lg focus:ring-0"
              >
                <option value="">Ano</option>
                {years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-white/80 text-sm text-center">
            Sua idade será pública. Você deve ter pelo menos 18 anos para usar o MIX.
          </p>

          <Button
            onClick={handleNextStep}
            disabled={!formData.birthDay || !formData.birthMonth || !formData.birthYear}
            className="w-full h-12 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-semibold rounded-full"
          >
            CONTINUAR
          </Button>
        </div>
      </div>
    );
  };

  // PASSO 5: Email e senha
  const renderStepFive = () => (
    <div className="space-y-8">
      <div className="text-center mt-8">
        <h2 className="text-3xl font-bold text-white mb-4">Meu email é</h2>
      </div>

      <div className="space-y-6 mt-12">
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <Input
            type="email"
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            className="w-full text-xl border-none bg-transparent focus:ring-0"
            placeholder="Digite seu email"
          />
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              value={formData.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              className="w-full text-xl border-none bg-transparent focus:ring-0 pr-12"
              placeholder="Crie uma senha"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2"
            >
              {showPassword ? <EyeOff className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
            </button>
          </div>
        </div>

        <Button
          onClick={handleNextStep}
          disabled={!formData.email || formData.password.length < 6}
          className="w-full h-16 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold text-lg rounded-full shadow-lg"
        >
          CONTINUAR
        </Button>
      </div>
    </div>
  );

  // PASSO 6: Gênero
  const renderStepSix = () => (
    <div className="space-y-8">
      <div className="text-center mt-8">
        <h2 className="text-3xl font-bold text-white mb-4">Sou</h2>
      </div>

      <div className="space-y-4 mt-12">
        {['homem', 'mulher', 'além-de-binário'].map((gender) => (
          <Button
            key={gender}
            onClick={() => handleInputChange('gender', gender)}
            className={`w-full h-16 rounded-2xl shadow-lg font-bold text-lg ${
              formData.gender === gender
                ? 'bg-pink-500 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            {gender.toUpperCase()}
          </Button>
        ))}

        <div className="flex items-center space-x-3 mt-6">
          <Checkbox
            checked={formData.showGender}
            onCheckedChange={(checked) => handleInputChange('showGender', checked)}
          />
          <span className="text-white text-lg">Mostrar meu gênero no perfil</span>
        </div>

        <Button
          onClick={handleNextStep}
          disabled={!formData.gender}
          className="w-full h-16 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold text-lg rounded-full shadow-lg mt-8"
        >
          CONTINUAR
        </Button>
      </div>
    </div>
  );

  // PASSO 7: Orientação Sexual
  const renderStepSeven = () => {
    const orientations = [
      'Heterossexual', 'Gay', 'Lésbica', 'Bissexual', 'Assexual', 
      'Demissexual', 'Pansexual', 'Queer', 'Curiose'
    ];

    const toggleOrientation = (orientation: string) => {
      const current = formData.sexualOrientation;
      if (current.includes(orientation)) {
        handleInputChange('sexualOrientation', current.filter(o => o !== orientation));
      } else if (current.length < 3) {
        handleInputChange('sexualOrientation', [...current, orientation]);
      }
    };

    return (
      <div className="space-y-8">
        <div className="text-center mt-8">
          <h2 className="text-3xl font-bold text-white mb-4">Minha orientação sexual</h2>
          <p className="text-white/90 text-lg">Selecione até 3 opções</p>
        </div>

        <div className="grid grid-cols-1 gap-3 mt-12">
          {orientations.map((orientation) => (
            <Button
              key={orientation}
              onClick={() => toggleOrientation(orientation)}
              className={`w-full h-14 rounded-2xl shadow-lg font-bold text-lg ${
                formData.sexualOrientation.includes(orientation)
                  ? 'bg-pink-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {orientation}
            </Button>
          ))}
        </div>

        <div className="flex items-center space-x-3 mt-6">
          <Checkbox
            checked={formData.showOrientation}
            onCheckedChange={(checked) => handleInputChange('showOrientation', checked)}
          />
          <span className="text-white text-lg">Mostrar orientação no perfil</span>
        </div>

        <Button
          onClick={handleNextStep}
          disabled={formData.sexualOrientation.length === 0}
          className="w-full h-16 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold text-lg rounded-full shadow-lg mt-8"
        >
          CONTINUAR
        </Button>
      </div>
    );
  };

  // PASSO 8: Tenho interesse em
  const renderStepEight = () => {
    const interests = ['Homens', 'Mulheres', 'Além de binário'];

    const toggleInterest = (interest: string) => {
      const current = formData.interestedIn;
      if (current.includes(interest)) {
        handleInputChange('interestedIn', current.filter(i => i !== interest));
      } else {
        handleInputChange('interestedIn', [...current, interest]);
      }
    };

    return (
      <div className="space-y-8">
        <div className="text-center mt-8">
          <h2 className="text-3xl font-bold text-white mb-4">Tenho interesse em</h2>
        </div>

        <div className="space-y-4 mt-12">
          {interests.map((interest) => (
            <Button
              key={interest}
              onClick={() => toggleInterest(interest)}
              className={`w-full h-16 rounded-2xl shadow-lg font-bold text-lg ${
                formData.interestedIn.includes(interest)
                  ? 'bg-pink-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {interest}
            </Button>
          ))}
        </div>

        <Button
          onClick={handleNextStep}
          disabled={formData.interestedIn.length === 0}
          className="w-full h-16 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold text-lg rounded-full shadow-lg mt-8"
        >
          CONTINUAR
        </Button>
      </div>
    );
  };

  // PASSO 9: Localização
  const renderStepNine = () => (
    <div className="space-y-8">
      <div className="text-center mt-8">
        <h2 className="text-3xl font-bold text-white mb-4">Minha localização</h2>
        <p className="text-white/90 text-lg">Para encontrar pessoas próximas</p>
      </div>

      <div className="space-y-6 mt-12">
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <Input
            type="text"
            value={formData.city}
            onChange={(e) => handleInputChange('city', e.target.value)}
            className="w-full text-xl border-none bg-transparent focus:ring-0"
            placeholder="Digite sua cidade"
            style={{ textTransform: 'none' }}
          />
        </div>

        <Button
          onClick={() => {
            if (navigator.geolocation) {
              navigator.geolocation.getCurrentPosition((position) => {
                handleInputChange('location', `${position.coords.latitude},${position.coords.longitude}`);
                toast({
                  title: "Localização detectada!",
                  description: "Sua localização foi salva",
                });
              });
            }
          }}
          className="w-full h-16 bg-blue-500 hover:bg-blue-600 text-white font-bold text-lg rounded-2xl shadow-lg"
        >
          📍 USAR MINHA LOCALIZAÇÃO ATUAL
        </Button>

        <Button
          onClick={handleNextStep}
          disabled={!formData.city && !formData.location}
          className="w-full h-16 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold text-lg rounded-full shadow-lg"
        >
          CONTINUAR
        </Button>
      </div>
    </div>
  );

  // PASSO 10: Foto do perfil principal
  const renderStepTen = () => {
    const handleProfilePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        const photoUrl = URL.createObjectURL(file);
        setTempPhotoUrl(photoUrl);
        setShowPhotoEditor(true);
      }
    };

    const handleEditPhoto = () => {
      if (formData.profilePhoto) {
        setTempPhotoUrl(formData.profilePhoto);
        setShowPhotoEditor(true);
      }
    };

    const handlePhotoSave = (editedUrl: string) => {
      handleInputChange('profilePhoto', editedUrl);
      setShowPhotoEditor(false);
      setTempPhotoUrl('');
      toast({
        title: "Foto editada!",
        description: "Sua foto foi ajustada com sucesso",
      });
    };

    const handlePhotoCancel = () => {
      setShowPhotoEditor(false);
      setTempPhotoUrl('');
    };

    return (
      <>
        <div className="space-y-8">
          <div className="text-center mt-8">
            <h2 className="text-3xl font-bold text-white mb-4">Adicione sua foto do perfil</h2>
            <p className="text-white/90 text-lg">Esta será sua foto principal que aparece primeiro</p>
          </div>

          <div className="flex justify-center mt-12">
            <div className="relative">
              <div className="w-64 h-64 bg-white/10 rounded-2xl border-2 border-dashed border-white/30 flex items-center justify-center relative overflow-hidden">
                {formData.profilePhoto ? (
                  <>
                    <img
                      src={formData.profilePhoto}
                      alt="Foto do perfil"
                      className="w-full h-full object-cover rounded-2xl"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                      <button
                        onClick={handleEditPhoto}
                        className="bg-blue-500 text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors"
                        title="Editar foto"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleInputChange('profilePhoto', '')}
                        className="bg-red-500 text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                        title="Remover foto"
                      >
                        ×
                      </button>
                    </div>
                  </>
                ) : (
                  <label className="cursor-pointer flex flex-col items-center">
                    <span className="text-8xl text-white/50">+</span>
                    <span className="text-white/70 text-lg mt-4">Adicionar foto do perfil</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePhotoUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          {formData.profilePhoto && (
            <div className="text-center">
              <p className="text-white/70 text-sm">
                💡 Passe o mouse sobre a foto para editar ou remover
              </p>
            </div>
          )}

          <Button
            onClick={handleNextStep}
            disabled={!formData.profilePhoto}
            className="w-full h-16 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold text-lg rounded-full shadow-lg mt-8"
          >
            CONTINUAR
          </Button>
        </div>

        {showPhotoEditor && (
          <PhotoEditor
            imageUrl={tempPhotoUrl}
            onSave={handlePhotoSave}
            onCancel={handlePhotoCancel}
          />
        )}
      </>
    );
  };

  // PASSO 11: Adicionar mais fotos
  const renderStepEleven = () => {
    const handlePhotosUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (files) {
        const newPhotos = Array.from(files).map(file => URL.createObjectURL(file));
        handleInputChange('photos', [...formData.photos, ...newPhotos].slice(0, 5)); // máximo 5 fotos adicionais
      }
    };

    const removePhoto = (index: number) => {
      const newPhotos = formData.photos.filter((_, i) => i !== index);
      handleInputChange('photos', newPhotos);
    };

    return (
      <div className="space-y-8">
        <div className="text-center mt-8">
          <h2 className="text-3xl font-bold text-white mb-4">Adicione mais fotos</h2>
          <p className="text-white/90 text-lg">Adicione até 5 fotos adicionais (opcional)</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-12">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="aspect-square bg-white/10 rounded-2xl border-2 border-dashed border-white/30 flex items-center justify-center relative"
            >
              {formData.photos[index] ? (
                <>
                  <img
                    src={formData.photos[index]}
                    alt={`Foto ${index + 1}`}
                    className="w-full h-full object-cover rounded-2xl"
                  />
                  <button
                    onClick={() => removePhoto(index)}
                    className="absolute top-2 right-2 bg-red-500 text-white w-8 h-8 rounded-full flex items-center justify-center"
                  >
                    ×
                  </button>
                </>
              ) : (
                <label className="cursor-pointer flex flex-col items-center">
                  <span className="text-6xl text-white/50">+</span>
                  <span className="text-white/70 text-sm mt-2">Adicionar foto</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotosUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          ))}
        </div>

        <Button
          onClick={handleNextStep}
          className="w-full h-16 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold text-lg rounded-full shadow-lg mt-8"
        >
          CONTINUAR ({formData.photos.length}/5 fotos adicionais)
        </Button>
      </div>
    );
  };

  // PASSO 12: Trabalho/Profissão
  const renderStepTwelve = () => (
    <div className="space-y-8">
      <div className="text-center mt-8">
        <h2 className="text-3xl font-bold text-white mb-4">Meu trabalho</h2>
        <p className="text-white/90 text-lg">Conte sobre sua profissão</p>
      </div>

      <div className="space-y-6 mt-12">
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <Input
            type="text"
            value={formData.profession}
            onChange={(e) => handleInputChange('profession', e.target.value)}
            className="w-full text-xl border-none bg-transparent focus:ring-0"
            placeholder="Ex: Designer, Engenheiro, Estudante..."
            style={{ textTransform: 'none' }}
          />
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <Input
            type="text"
            value={formData.company}
            onChange={(e) => handleInputChange('company', e.target.value)}
            className="w-full text-xl border-none bg-transparent focus:ring-0"
            placeholder="Empresa (opcional)"
            style={{ textTransform: 'none' }}
          />
        </div>

        <Button
          onClick={handleNextStep}
          className="w-full h-16 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold text-lg rounded-full shadow-lg"
        >
          CONTINUAR
        </Button>
      </div>
    </div>
  );

  // PASSO 13: Estudos/Educação
  const renderStepThirteen = () => (
    <div className="space-y-8">
      <div className="text-center mt-8">
        <h2 className="text-3xl font-bold text-white mb-4">Meus estudos</h2>
        <p className="text-white/90 text-lg">Onde você estuda ou estudou?</p>
      </div>

      <div className="space-y-6 mt-12">
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <Input
            type="text"
            value={formData.education}
            onChange={(e) => handleInputChange('education', e.target.value)}
            className="w-full text-xl border-none bg-transparent focus:ring-0"
            placeholder="Ex: Ensino Médio, Graduação, Pós..."
            style={{ textTransform: 'none' }}
          />
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <Input
            type="text"
            value={formData.school}
            onChange={(e) => handleInputChange('school', e.target.value)}
            className="w-full text-xl border-none bg-transparent focus:ring-0"
            placeholder="Escola/Universidade (opcional)"
            style={{ textTransform: 'none' }}
          />
        </div>

        <Button
          onClick={handleNextStep}
          className="w-full h-16 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold text-lg rounded-full shadow-lg"
        >
          CONTINUAR
        </Button>
      </div>
    </div>
  );

  // PASSO 14: Interesses/Hobbies
  const renderStepFourteen = () => {
    const interestsList = [
      'Música', 'Filmes', 'Esportes', 'Viagem', 'Culinária', 'Arte', 'Fotografia', 'Leitura',
      'Games', 'Dança', 'Academia', 'Yoga', 'Praia', 'Montanha', 'Festa', 'Teatro',
      'Pets', 'Tecnologia', 'Moda', 'Carros', 'Natureza', 'Cerveja', 'Vinho', 'Café'
    ];

    const toggleInterest = (interest: string) => {
      const current = formData.interests;
      if (current.includes(interest)) {
        handleInputChange('interests', current.filter(i => i !== interest));
      } else if (current.length < 8) {
        handleInputChange('interests', [...current, interest]);
      }
    };

    return (
      <div className="space-y-8">
        <div className="text-center mt-8">
          <h2 className="text-3xl font-bold text-white mb-4">Meus interesses</h2>
          <p className="text-white/90 text-lg">Selecione até 8 hobbies que você curte</p>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-12">
          {interestsList.map((interest) => (
            <Button
              key={interest}
              onClick={() => toggleInterest(interest)}
              className={`h-12 rounded-2xl shadow-lg font-bold text-sm ${
                formData.interests.includes(interest)
                  ? 'bg-pink-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {interest}
            </Button>
          ))}
        </div>

        <Button
          onClick={handleNextStep}
          disabled={formData.interests.length === 0}
          className="w-full h-16 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold text-lg rounded-full shadow-lg mt-8"
        >
          CONTINUAR ({formData.interests.length}/8 selecionados)
        </Button>
      </div>
    );
  };

  // PASSO 15: Bio/Sobre mim
  const renderStepFifteen = () => (
    <div className="space-y-8">
      <div className="text-center mt-8">
        <h2 className="text-3xl font-bold text-white mb-4">Sobre mim</h2>
        <p className="text-white/90 text-lg">Escreva algo interessante sobre você</p>
      </div>

      <div className="space-y-6 mt-12">
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <textarea
            value={formData.bio}
            onChange={(e) => handleInputChange('bio', e.target.value)}
            className="w-full h-32 text-lg border-none bg-transparent focus:ring-0 resize-none"
            placeholder="Ex: Amo viajar, sou viciado em café e adoro conhecer pessoas novas..."
            maxLength={500}
          />
          <div className="text-right text-gray-500 text-sm mt-2">
            {formData.bio.length}/500
          </div>
        </div>

        <Button
          onClick={handleNextStep}
          className="w-full h-16 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold text-lg rounded-full shadow-lg"
        >
          CONTINUAR
        </Button>
      </div>
    </div>
  );

  // PASSO 16: Finalizar cadastro
  const renderStepSixteen = () => (
    <div className="space-y-8">
      <div className="text-center mt-8">
        <h2 className="text-3xl font-bold text-white mb-4">Quase pronto!</h2>
        <p className="text-white/90 text-lg">Vamos criar sua conta no MIX</p>
      </div>

      <div className="space-y-6 mt-12">
        <div className="bg-white/10 rounded-2xl p-6">
          <h3 className="text-white font-bold text-lg mb-4">Seus dados:</h3>
          <div className="space-y-2 text-white/90">
            <p>📱 {formData.phone}</p>
            <p>👤 {formData.firstName} {formData.lastName}</p>
            <p>📧 {formData.email}</p>
            <p>🎯 {formData.gender}</p>
            <p>💖 {formData.sexualOrientation.join(', ')}</p>
            <p>🔍 Interesse: {formData.interestedIn.join(', ')}</p>
            <p>📍 {formData.city}</p>
            <p>💼 {formData.profession}</p>
            <p>🎓 {formData.education}</p>
            <p>📸 1 foto principal + {formData.photos.length} fotos adicionais</p>
            <p>🎯 {formData.interests.length} interesses</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Checkbox
            checked={formData.agreeTerms}
            onCheckedChange={(checked) => handleInputChange('agreeTerms', checked)}
          />
          <span className="text-white text-sm">
            Concordo com os Termos de Uso e Política de Privacidade
          </span>
        </div>

        <Button
          onClick={async () => {
            if (!formData.agreeTerms) {
              toast({
                title: "Erro",
                description: "Você deve aceitar os termos para continuar",
                variant: "destructive",
              });
              return;
            }

            setIsLoading(true);
            
            try {
              const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({
                  username: formData.firstName.toLowerCase().replace(/\s+/g, '') + Date.now().toString().slice(-4), // username único
                  firstName: capitalizeFirst(formData.firstName),
                  lastName: capitalizeFirst(formData.lastName),
                  email: formData.email,
                  password: formData.password,
                  phone: formData.phone,
                  birthDate: `${formData.birthYear}-${formData.birthMonth.padStart(2, '0')}-${formData.birthDay.padStart(2, '0')}`,
                  gender: formData.gender,
                  sexualOrientation: formData.sexualOrientation,
                  interestedIn: formData.interestedIn,
                  city: formData.city,
                  location: formData.location,
                  profession: formData.profession,
                  education: formData.education,
                  company: formData.company,
                  school: formData.school,
                  interests: formData.interests,
                  bio: formData.bio,
                  profilePhoto: formData.profilePhoto,
                  photos: formData.photos,
                }),
              });

              if (response.ok) {
                toast({
                  title: "Cadastro realizado!",
                  description: "Bem-vindo ao MIX",
                });
                setLocation("/discover");
              } else {
                const error = await response.json();
                toast({
                  title: "Erro no cadastro",
                  description: error.message || "Tente novamente",
                  variant: "destructive",
                });
              }
            } catch (error) {
              toast({
                title: "Erro de conexão",
                description: "Verifique sua internet e tente novamente",
                variant: "destructive",
              });
            } finally {
              setIsLoading(false);
            }
          }}
          disabled={!formData.agreeTerms || isLoading}
          className="w-full h-16 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold text-lg rounded-full shadow-lg"
        >
          {isLoading ? "CRIANDO CONTA..." : "CRIAR MINHA CONTA NO MIX"}
        </Button>
      </div>
    </div>
  );

  // Render principal baseado no step
  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1: return renderStepOne();
      case 2: return renderStepTwo();
      case 3: return renderStepThree();
      case 4: return renderStepFour();
      case 5: return renderStepFive();
      case 6: return renderStepSix();
      case 7: return renderStepSeven();
      case 8: return renderStepEight();
      case 9: return renderStepNine();
      case 10: return renderStepTen();
      case 11: return renderStepEleven();
      case 12: return renderStepTwelve();
      case 13: return renderStepThirteen();
      case 14: return renderStepFourteen();
      case 15: return renderStepFifteen();
      case 16: return renderStepSixteen();
      default:
        return (
          <div className="text-center">
            <h2 className="text-3xl font-bold text-white mb-4">Cadastro Concluído!</h2>
            <p className="text-white/90 text-lg mb-6">
              Sua conta foi criada com sucesso
            </p>
            <Button
              onClick={() => setLocation('/discover')}
              className="w-full h-16 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold text-lg rounded-full shadow-lg"
            >
              COMEÇAR A USAR O MIX
            </Button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-500 via-blue-600 to-blue-700 flex flex-col">
      {/* Header com logo e voltar */}
      <div className="flex items-center justify-between p-6">
        {currentStep > 1 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handlePrevStep}
            className="text-white hover:bg-white/20 rounded-full p-3"
          >
            <ArrowLeft className="w-6 h-6" />
          </Button>
        )}
        
        <div className="flex-1 flex justify-center">
          <img src={mixLogo} alt="MIX" className="h-10" />
        </div>
        
        <div className="w-12"></div>
      </div>

      {/* Indicador de progresso */}
      {currentStep > 1 && renderStepIndicator()}

      {/* Conteúdo principal */}
      <div className="flex-1 px-8 pb-8">
        <div className="max-w-md mx-auto">
          {renderCurrentStep()}
        </div>
      </div>
    </div>
  );
}