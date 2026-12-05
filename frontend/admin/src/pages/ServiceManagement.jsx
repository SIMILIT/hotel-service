import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Package,
  DollarSign,
  FileText,
} from "lucide-react";

const ServiceManagement = () => {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({
    idService: null,
    nomService: "",
    tarif: "",
    description: "",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "",
  });

  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type });
    setTimeout(
      () => setNotification({ show: false, message: "", type: "" }),
      3000,
    );
  };

  const fetchServices = async () => {
    setLoading(true);
    try {
      const response = await fetch("http://127.0.0.1:8002/api/services");
      if (!response.ok)
        throw new Error("Erreur lors du chargement des services");
      const data = await response.json();
      setServices(data);
    } catch (error) {
      showNotification(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: name === "tarif" ? parseFloat(value) || "" : value,
    });
  };

  const handleAddOrUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    const method = isEditing ? "PUT" : "POST";
    const url = isEditing
      ? `http://127.0.0.1:8002/api/services/${form.idService}`
      : "http://127.0.0.1:8002/api/services";

    const requestData = isEditing
      ? { ...form }
      : {
          nomService: form.nomService,
          tarif: form.tarif,
          description: form.description,
        };

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(requestData),
      });

      const result = await response.json();
      if (response.ok) {
        showNotification(result.message);
        fetchServices();
        resetForm();
      } else {
        showNotification(result.error, "error");
      }
    } catch (error) {
      showNotification("Une erreur est survenue", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (service) => {
    setForm(service);
    setIsEditing(true);
  };

  const handleDelete = async (idService) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce service ?"))
      return;

    setLoading(true);
    try {
      const response = await fetch(
        `http://127.0.0.1:8002/api/services/${idService}`,
        { method: "DELETE" },
      );

      const result = await response.json();
      if (response.ok) {
        showNotification(result.message);
        fetchServices();
      } else {
        showNotification(result.error, "error");
      }
    } catch (error) {
      showNotification("Une erreur est survenue", "error");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({ idService: null, nomService: "", tarif: "", description: "" });
    setIsEditing(false);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Notification */}
      {notification.show && (
        <div
          className={`fixed top-4 right-4 p-4 rounded-lg shadow-lg ${
            notification.type === "error" ? "bg-red-500" : "bg-green-500"
          } text-white transition-all duration-300 z-50`}
        >
          {notification.message}
        </div>
      )}

      <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">
        Gestion des Services
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Liste des Services */}
        <div className="space-y-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-gray-700 flex items-center gap-2">
              <Package className="w-6 h-6" />
              Services Disponibles
            </h2>
          </div>

          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
              </div>
            ) : services.length > 0 ? (
              services.map((service) => (
                <div
                  key={service.idService}
                  className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-100"
                >
                  <div className="flex justify-between items-start">
                    <div className="space-y-2">
                      <h3 className="text-xl font-semibold text-gray-800">
                        {service.nomService}
                      </h3>
                      <p className="flex items-center text-green-600 font-medium">
                        <DollarSign className="w-4 h-4 mr-1" />
                        {service.tarif} MAD
                      </p>
                      <p className="text-gray-600 flex items-start">
                        <FileText className="w-4 h-4 mr-1 mt-1 flex-shrink-0" />
                        {service.description}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(service)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                        title="Modifier"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(service.idService)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                Aucun service disponible
              </div>
            )}
          </div>
        </div>

        {/* Formulaire */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 h-fit sticky top-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-gray-700">
              {isEditing ? "Modifier le Service" : "Nouveau Service"}
            </h2>
            {isEditing && (
              <button
                onClick={resetForm}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                title="Annuler"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <form onSubmit={handleAddOrUpdate} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom du Service
              </label>
              <input
                type="text"
                name="nomService"
                value={form.nomService}
                onChange={handleInputChange}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="Ex: Massage relaxant"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tarif (MAD)
              </label>
              <input
                type="number"
                name="tarif"
                value={form.tarif}
                onChange={handleInputChange}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="Ex: 200"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleInputChange}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                rows="4"
                placeholder="Décrivez le service en détail..."
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 px-4 rounded-lg text-white font-medium flex items-center justify-center gap-2 transition-colors ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  {isEditing ? (
                    <Edit2 className="w-5 h-5" />
                  ) : (
                    <Plus className="w-5 h-5" />
                  )}
                  {isEditing ? "Mettre à jour" : "Ajouter le Service"}
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ServiceManagement;
