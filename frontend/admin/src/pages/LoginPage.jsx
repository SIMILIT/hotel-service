import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { Hotel, User, Lock, ArrowRight } from "lucide-react";

const API_URL = "http://127.0.0.1:8001/api/login";
const LoginPage = ({ setUser }) => {
  const [nomUtilisateur, setNomUtilisateur] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await axios.post(
        API_URL,
        { nomUtilisateur, motDePasse },
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        },
      );

      if (response.data.access_token) {
        localStorage.setItem("token", response.data.access_token);
        setUser(response.data.user);
        localStorage.setItem("user", JSON.stringify(response.data.user));

        setTimeout(() => {
          if (response.data.user.role === "Administrateur") {
            navigate("/AdminDashboard");
          } else if (response.data.user.role === "Réceptionniste") {
            navigate("/ReceptionistDashboard");
          } else {
            navigate("/");
          }
        }, 500);
      } else {
        alert("Erreur : Pas de token reçu");
      }
    } catch (error) {
      console.error(error);
      alert(
        "Erreur de connexion ! " +
          (error.response?.data?.error || error.message),
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* En-tête */}
          <div className="px-8 pt-8 pb-6">
            <div className="flex justify-center mb-6">
              <div className="p-3 bg-indigo-600 rounded-xl">
                <Hotel className="w-8 h-8 text-white" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">
              Bienvenue
            </h2>
            <p className="text-center text-gray-500 mb-6">
              Connectez-vous à votre compte
            </p>
          </div>

          {/* Formulaire */}
          <div className="px-8 pb-8">
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Nom d'utilisateur"
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 outline-none"
                  value={nomUtilisateur}
                  onChange={(e) => setNomUtilisateur(e.target.value)}
                  required
                />
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  placeholder="Mot de passe"
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 outline-none"
                  value={motDePasse}
                  onChange={(e) => setMotDePasse(e.target.value)}
                  required
                />
              </div>

              <motion.button
                type="submit"
                className="w-full bg-indigo-600 text-white py-3 rounded-xl hover:bg-indigo-700 transition-colors duration-200 flex items-center justify-center gap-2 relative overflow-hidden"
                whileTap={{ scale: 0.98 }}
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Se connecter
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </motion.button>

              <div className="text-center">
                <a
                  href="#"
                  className="text-sm text-indigo-600 hover:text-indigo-800 transition-colors duration-200"
                >
                  Mot de passe oublié ?
                </a>
              </div>
            </form>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-gray-500 text-sm mt-6">
          © 2024 Gestion Hôtel. Tous droits réservés.
        </p>
      </motion.div>
    </div>
  );
};

export default LoginPage;
