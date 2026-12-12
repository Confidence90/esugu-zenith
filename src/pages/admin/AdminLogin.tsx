// src/pages/admin/AdminLogin.tsx - VERSION CORRIGÉE
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Shield, Lock, Mail, Eye, EyeOff, ArrowLeft, Loader2 } from "lucide-react";
import axios from "axios";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { API_BASE_URL } from '@/config/api';

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { login, isAuthenticated } = useAdminAuth();

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  // Rediriger si déjà authentifié
  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || "/admin";
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginData(prev => ({ ...prev, [name]: value }));

    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: "" }));
    }
    if (fieldErrors.general) {
      setFieldErrors(prev => ({ ...prev, general: "" }));
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!loginData.email.trim()) {
      errors.email = "L'email est obligatoire";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginData.email)) {
      errors.email = "Format d'email invalide";
    }

    if (!loginData.password) {
      errors.password = "Le mot de passe est obligatoire";
    }

    return errors;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setFieldErrors({});

    try {
      console.log('🔄 Tentative de connexion admin:', loginData.email);
      
      // Étape 1: Connexion standard
      const response = await axios.post(
        `${API_BASE_URL}/users/login/`,
        {
          email: loginData.email.trim(),
          password: loginData.password,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          timeout: 10000,
        }
      );

      const { access: token, refresh: refreshToken } = response.data;
      console.log('✅ Token reçu:', token ? 'présent' : 'absent');

      // Étape 2: Récupérer les informations utilisateur de base
      const userInfoResponse = await axios.get(
        `${API_BASE_URL}/users/me/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const userData = userInfoResponse.data;
      console.log('👤 Informations utilisateur reçues:', userData);

      // CORRECTION: Appeler login qui va vérifier les permissions admin
      const loginSuccess = await login(token, refreshToken, userData);

      if (!loginSuccess) {
        console.log('❌ Échec de la connexion - Pas de droits admin');
        // Le toast est déjà géré dans le hook login
        return;
      }

      console.log('✅ Connexion admin réussie, redirection...');
      toast({
        title: "Connexion réussie",
        description: `Bienvenue dans l'espace administration !`,
      });

      // Rediriger vers la page demandée
      const from = location.state?.from?.pathname || "/admin";
      navigate(from, { replace: true });

    } catch (error: any) {
      console.error("❌ Erreur connexion admin:", error);
      
      let errorMessage = "Une erreur est survenue lors de la connexion";
      
      if (error.code === 'NETWORK_ERROR' || error.code === 'ECONNABORTED') {
        errorMessage = "Impossible de se connecter au serveur. Vérifiez votre connexion.";
      } else if (error.response) {
        const { status, data } = error.response;
        
        switch (status) {
          case 400:
            if (data.non_field_errors) {
              errorMessage = data.non_field_errors[0];
            } else if (data.email) {
              errorMessage = data.email[0];
            } else if (data.password) {
              errorMessage = data.password[0];
            } else if (data.detail) {
              errorMessage = data.detail;
            }
            break;
          case 401:
            errorMessage = "Email ou mot de passe incorrect";
            break;
          case 403:
            errorMessage = "Accès non autorisé - Droits administrateur requis";
            break;
          case 404:
            errorMessage = "Service d'authentification indisponible";
            break;
          case 429:
            errorMessage = "Trop de tentatives de connexion. Veuillez patienter.";
            break;
          case 500:
            errorMessage = "Erreur interne du serveur. Veuillez réessayer plus tard.";
            break;
          default:
            if (data.detail) {
              errorMessage = data.detail;
            }
        }
      } else if (error.message) {
        errorMessage = error.message;
      }

      setFieldErrors({ general: errorMessage });
      
      toast({
        title: "Erreur de connexion",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleBackToMain = () => {
    navigate("/");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:60px_60px]" />
      
      <div className="relative w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center shadow-lg">
              <Shield className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            E-Sugu Admin
          </h1>
          <p className="text-slate-300">
            Accès réservé aux administrateurs
          </p>
        </div>

        <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700 shadow-xl">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-xl font-semibold text-white flex items-center justify-center gap-2">
              <Lock className="w-5 h-5" />
              Connexion Admin
            </CardTitle>
            <CardDescription className="text-slate-400">
              Identifiants administrateur requis
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {fieldErrors.general && (
              <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg">
                <p className="text-red-200 text-sm text-center">
                  {fieldErrors.general}
                </p>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-300">
                  Email administrateur
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="admin@e-sugu.com"
                    value={loginData.email}
                    onChange={handleInputChange}
                    className={`
                      pl-10 bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400
                      focus:bg-slate-700 focus:border-blue-500 focus:ring-blue-500
                      ${fieldErrors.email ? 'border-red-500' : ''}
                    `}
                    disabled={loading}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="text-red-400 text-sm">{fieldErrors.email}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-slate-300">
                  Mot de passe
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={loginData.password}
                    onChange={handleInputChange}
                    className={`
                      pl-10 pr-10 bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400
                      focus:bg-slate-700 focus:border-blue-500 focus:ring-blue-500
                      ${fieldErrors.password ? 'border-red-500' : ''}
                    `}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={togglePasswordVisibility}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-300 transition-colors"
                    disabled={loading}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="text-red-400 text-sm">{fieldErrors.password}</p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-2.5"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin mr-2 w-4 h-4" />
                    Connexion...
                  </>
                ) : (
                  <>
                    <Shield className="mr-2 w-4 h-4" />
                    Se connecter
                  </>
                )}
              </Button>
            </form>

            <div className="pt-4 border-t border-slate-700">
              <Button
                variant="ghost"
                onClick={handleBackToMain}
                className="w-full text-slate-400 hover:text-slate-300 hover:bg-slate-700/50"
                disabled={loading}
              >
                <ArrowLeft className="mr-2 w-4 h-4" />
                Retour au site principal
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}