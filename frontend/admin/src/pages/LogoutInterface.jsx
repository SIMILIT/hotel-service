import React, { useState } from "react";
import axios from "axios";
import { LogOut, AlertTriangle, Loader2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

const API_URL = "http://localhost/my-react-app/backend/models/auth.php";

const LogoutInterface = () => {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await axios.get(`${API_URL}?logout=true`, { withCredentials: true });
      toast.success("Déconnexion réussie");
      localStorage.removeItem("user");

      // Petit délai pour permettre à l'utilisateur de voir le message de succès
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
    } catch (error) {
      console.error("Erreur lors de la déconnexion", error);
      toast.error("Erreur lors de la déconnexion. Veuillez réessayer.");
      setIsLoggingOut(false);
      setShowConfirmModal(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <Toaster position="top-right" />

      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-6">
            <LogOut className="h-8 w-8 text-red-600" />
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-3">Déconnexion</h1>

          <p className="text-gray-600 mb-8">
            Vous êtes sur le point de vous déconnecter de votre session. Toutes
            les données non sauvegardées seront perdues.
          </p>

          <button
            onClick={() => setShowConfirmModal(true)}
            disabled={isLoggingOut}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
          >
            <LogOut className="h-5 w-5" />
            Se déconnecter
          </button>
        </div>
      </div>

      {/* Modal de confirmation */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full animate-fade-in">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full mb-6">
                <AlertTriangle className="h-8 w-8 text-yellow-600" />
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                Confirmer la déconnexion
              </h2>

              <p className="text-gray-600 mb-8">
                Êtes-vous sûr de vouloir vous déconnecter ? Cette action vous
                déconnectera de votre session.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoggingOut ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Déconnexion...
                    </>
                  ) : (
                    <>
                      <LogOut className="h-5 w-5" />
                      Confirmer
                    </>
                  )}
                </button>

                <button
                  onClick={() => setShowConfirmModal(false)}
                  disabled={isLoggingOut}
                  className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LogoutInterface;
