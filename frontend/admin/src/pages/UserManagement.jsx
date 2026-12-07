import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Users,
  UserPlus,
  UserCog,
  Trash2,
  Edit,
  X,
  Save,
  Plus,
  AlertCircle,
  Loader2,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

// 👇 Nouvelle URL du microservice Auth
const API_URL = "http://127.0.0.1:8001/api/utilisateurs";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    idUtilisateur: null,
    nomUtilisateur: "",
    role: "Réceptionniste",
    motDePasse: "",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 👇 Fonction utilitaire pour récupérer le Token à chaque requête
  const getAuthConfig = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    };
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      // 👇 Ajout de la config d'authentification
      const response = await axios.get(API_URL, getAuthConfig());
      setUsers(response.data);
    } catch (error) {
      toast.error("Erreur lors du chargement des utilisateurs");
      console.error("Error fetching users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleAddOrUpdate = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const config = getAuthConfig();

      if (isEditing) {
        // 👇 Modification : L'ID va dans l'URL, pas dans le body
        const payload = {
          nomUtilisateur: form.nomUtilisateur,
          role: form.role,
        };
        // On n'envoie le mot de passe que s'il a été saisi
        if (form.motDePasse) payload.motDePasse = form.motDePasse;

        await axios.put(`${API_URL}/${form.idUtilisateur}`, payload, config);
        toast.success("Utilisateur modifié avec succès");
      } else {
        // 👇 Création
        const payload = {
          nomUtilisateur: form.nomUtilisateur,
          role: form.role,
          motDePasse: form.motDePasse,
        };
        await axios.post(API_URL, payload, config);
        toast.success("Utilisateur ajouté avec succès");
      }
      resetForm();
      fetchUsers();
    } catch (error) {
      // 👇 Gestion des erreurs de validation de Laravel (ex: nom d'utilisateur déjà pris)
      if (error.response?.status === 422) {
        const errorMessages = Object.values(error.response.data.errors || {})
          .flat()
          .join(", ");
        toast.error(errorMessages || "Erreur de validation");
      } else {
        toast.error(
          isEditing
            ? "Erreur lors de la modification"
            : "Erreur lors de l'ajout",
        );
      }
      console.error("Error submitting form:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (user) => {
    setForm({ ...user, motDePasse: "" });
    setIsEditing(true);
  };

  const handleDelete = async (idUtilisateur, nomUtilisateur) => {
    if (
      !window.confirm(
        `Êtes-vous sûr de vouloir supprimer l'utilisateur "${nomUtilisateur}" ?`,
      )
    ) {
      return;
    }

    try {
      // 👇 Suppression : L'ID va dans l'URL, pas besoin de "data: {...}"
      await axios.delete(`${API_URL}/${idUtilisateur}`, getAuthConfig());
      toast.success("Utilisateur supprimé avec succès");
      fetchUsers();
    } catch (error) {
      // 👇 Gestion de l'erreur si on essaie de supprimer son propre compte
      if (error.response?.status === 422) {
        toast.error(error.response.data.error);
      } else {
        toast.error("Erreur lors de la suppression");
      }
      console.error("Error deleting user:", error);
    }
  };

  const resetForm = () => {
    setForm({
      idUtilisateur: null,
      nomUtilisateur: "",
      role: "Réceptionniste",
      motDePasse: "",
    });
    setIsEditing(false);
  };

  const getRoleColor = (role) => {
    return role === "Administrateur"
      ? "bg-purple-100 text-purple-800"
      : "bg-blue-100 text-blue-800";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <Toaster position="top-right" />

      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-gray-800 flex items-center gap-3">
            <Users className="h-8 w-8 text-blue-500" />
            Gestion des Utilisateurs
          </h1>
          <div className="flex gap-4">
            {!isEditing && (
              <button
                onClick={() =>
                  document
                    .getElementById("userForm")
                    .scrollIntoView({ behavior: "smooth" })
                }
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
              >
                <UserPlus className="h-5 w-5" />
                Nouvel Utilisateur
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center gap-2 mb-6">
                <UserCog className="h-5 w-5 text-gray-600" />
                <h2 className="text-xl font-semibold text-gray-800">
                  Liste des Utilisateurs
                </h2>
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
                </div>
              ) : users.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-gray-500 gap-3">
                  <AlertCircle className="h-12 w-12" />
                  <p className="text-lg">Aucun utilisateur trouvé</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {users.map((user) => (
                    <div
                      key={user.idUtilisateur}
                      className="p-4 bg-white border border-gray-200 rounded-xl hover:border-blue-500 transition-colors duration-200"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                            <Users className="h-5 w-5 text-gray-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {user.nomUtilisateur}
                            </h3>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleColor(
                                user.role,
                              )}`}
                            >
                              {user.role}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEdit(user)}
                            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Edit className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() =>
                              handleDelete(
                                user.idUtilisateur,
                                user.nomUtilisateur,
                              )
                            }
                            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div id="userForm" className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  {isEditing ? (
                    <UserCog className="h-5 w-5 text-gray-600" />
                  ) : (
                    <UserPlus className="h-5 w-5 text-gray-600" />
                  )}
                  <h2 className="text-xl font-semibold text-gray-800">
                    {isEditing
                      ? "Modifier l'Utilisateur"
                      : "Nouvel Utilisateur"}
                  </h2>
                </div>
                {isEditing && (
                  <button
                    onClick={resetForm}
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>

              <form onSubmit={handleAddOrUpdate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom d'utilisateur
                  </label>
                  <input
                    type="text"
                    name="nomUtilisateur"
                    value={form.nomUtilisateur}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                    placeholder="Entrez le nom d'utilisateur"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rôle
                  </label>
                  <select
                    name="role"
                    value={form.role}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Réceptionniste">Réceptionniste</option>
                    <option value="Administrateur">Administrateur</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mot de passe{" "}
                    {isEditing && "(Laissez vide pour ne pas changer)"}
                  </label>
                  <input
                    type="password"
                    name="motDePasse"
                    value={form.motDePasse}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required={!isEditing}
                    placeholder={
                      isEditing
                        ? "Nouveau mot de passe (optionnel)"
                        : "Entrez le mot de passe"
                    }
                    minLength={6}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : isEditing ? (
                    <>
                      <Save className="h-5 w-5" />
                      Enregistrer les modifications
                    </>
                  ) : (
                    <>
                      <Plus className="h-5 w-5" />
                      Ajouter l'utilisateur
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
