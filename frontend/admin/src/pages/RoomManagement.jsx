import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Plus,
  Edit2,
  Trash2,
  Hotel,
  Users,
  Euro,
  Search,
  ChevronLeft,
  ChevronRight,
  Filter,
} from "lucide-react";

const RoomManagement = () => {
  const [chambres, setChambres] = useState([]);
  const [filteredChambres, setFilteredChambres] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    disponibilite: "all",
    typeChambre: "all",
  });
  const [form, setForm] = useState({
    numeroChambre: "",
    typeChambre: "",
    capacite: "",
    tarif: "",
    caracteristiques: "",
    disponibilite: true,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isFormVisible, setIsFormVisible] = useState(false);

  const ITEMS_PER_PAGE = 9;

  useEffect(() => {
    const fetchChambres = async () => {
      try {
        const response = await axios.get("http://127.0.0.1:8002/api/chambres");
        setChambres(response.data);
        setFilteredChambres(response.data);
      } catch (error) {
        console.error("Erreur lors de la récupération des chambres:", error);
      }
    };
    fetchChambres();
  }, []);

  useEffect(() => {
    let result = chambres;

    // Appliquer la recherche
    if (searchTerm) {
      result = result.filter(
        (chambre) =>
          chambre.numeroChambre.toString().includes(searchTerm) ||
          chambre.typeChambre
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          chambre.caracteristiques
            .toLowerCase()
            .includes(searchTerm.toLowerCase()),
      );
    }

    // Appliquer les filtres
    if (filters.disponibilite !== "all") {
      result = result.filter(
        (chambre) =>
          chambre.disponibilite === (filters.disponibilite === "disponible"),
      );
    }
    if (filters.typeChambre !== "all") {
      result = result.filter(
        (chambre) => chambre.typeChambre === filters.typeChambre,
      );
    }

    setFilteredChambres(result);
    setCurrentPage(1);
  }, [searchTerm, filters, chambres]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleAddOrUpdate = async () => {
    try {
      // Construction explicite pour éviter d'envoyer des types inattendus
      const data = {
        numeroChambre: parseInt(form.numeroChambre, 10),
        typeChambre: form.typeChambre.trim(),
        capacite: parseInt(form.capacite, 10),
        tarif: parseFloat(form.tarif),
        caracteristiques: form.caracteristiques?.trim() || null,
        disponibilite: form.disponibilite ? 1 : 0,
      };

      if (!isEditing) {
        const exists = chambres.some(
          (ch) => ch.numeroChambre === parseInt(form.numeroChambre, 10),
        );
        if (exists) {
          alert(`La chambre n°${form.numeroChambre} existe déjà.`);
          return;
        }
      }

      if (isEditing) {
        // Pour PUT, on n'envoie pas numeroChambre (il est dans l'URL)
        const { numeroChambre, ...updateData } = data;
        await axios.put(
          `http://127.0.0.1:8002/api/chambres/${form.numeroChambre}`,
          updateData,
        );
      } else {
        await axios.post("http://127.0.0.1:8002/api/chambres", data);
      }

      const response = await axios.get("http://127.0.0.1:8002/api/chambres");
      setChambres(response.data);

      setForm({
        numeroChambre: "",
        typeChambre: "",
        capacite: "",
        tarif: "",
        caracteristiques: "",
        disponibilite: true,
      });
      setIsEditing(false);
      setIsFormVisible(false);
    } catch (error) {
      console.error("Erreur complète :", error.response?.data || error);

      if (error.response?.status === 422) {
        const errors = error.response.data.errors || {};
        const messages = Object.entries(errors)
          .map(([field, msgs]) => `• ${field} : ${msgs.join(", ")}`)
          .join("\n");
        alert("Erreur de validation :\n\n" + messages);
      } else {
        alert("Erreur : " + (error.response?.data?.message || error.message));
      }
    }
  };

  const handleEdit = (numeroChambre) => {
    const chambre = chambres.find((ch) => ch.numeroChambre === numeroChambre);
    setForm({
      ...chambre,
      disponibilite: chambre.disponibilite,
    });
    setIsEditing(true);
    setIsFormVisible(true);
  };

  const handleDelete = async (numeroChambre) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette chambre ?")) {
      try {
        await axios.delete(
          `http://127.0.0.1:8002/api/chambres/${numeroChambre}`,
        );
        setChambres(
          chambres.filter((ch) => ch.numeroChambre !== numeroChambre),
        );
      } catch (error) {
        console.error("Erreur lors de la suppression de la chambre:", error);
      }
    }
  };

  // Obtenir les types de chambres uniques pour le filtre
  const uniqueTypes = [
    ...new Set(chambres.map((chambre) => chambre.typeChambre)),
  ];

  // Calculer les chambres pour la page actuelle
  const indexOfLastItem = currentPage * ITEMS_PER_PAGE;
  const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
  const currentChambres = filteredChambres.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );
  const totalPages = Math.ceil(filteredChambres.length / ITEMS_PER_PAGE);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">
          Gestion des Chambres
        </h1>
        <button
          onClick={() => {
            setIsFormVisible(!isFormVisible);
            setIsEditing(false);
            setForm({
              numeroChambre: "",
              typeChambre: "",
              capacite: "",
              tarif: "",
              caracteristiques: "",
              disponibilite: true,
            });
          }}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200"
        >
          <Plus size={20} />
          Nouvelle Chambre
        </button>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="bg-white p-4 rounded-xl shadow-md space-y-4">
        <div className="flex gap-4 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Rechercher une chambre..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex gap-4 flex-wrap">
            <select
              value={filters.disponibilite}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  disponibilite: e.target.value,
                }))
              }
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="all">Toutes les disponibilités</option>
              <option value="disponible">Disponible</option>
              <option value="occupe">Occupée</option>
            </select>
            <select
              value={filters.typeChambre}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, typeChambre: e.target.value }))
              }
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="all">Tous les types</option>
              {uniqueTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {isFormVisible && (
        <div className="bg-white p-6 rounded-xl shadow-lg transition-all duration-300 ease-in-out">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAddOrUpdate();
            }}
            className="space-y-6"
          >
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              {isEditing ? "Modifier une Chambre" : "Ajouter une Chambre"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Numéro
                </label>
                <input
                  type="number"
                  name="numeroChambre"
                  value={form.numeroChambre}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                  required
                  disabled={isEditing}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Type
                </label>
                <input
                  type="text"
                  name="typeChambre"
                  value={form.typeChambre}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Capacité
                </label>
                <input
                  type="number"
                  name="capacite"
                  value={form.capacite}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Tarif ( DH)
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="tarif"
                  value={form.tarif}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Caractéristiques
                </label>
                <input
                  type="text"
                  name="caracteristiques"
                  value={form.caracteristiques}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                />
              </div>
              <div className="flex items-center space-x-3">
                <label className="text-sm font-medium text-gray-700">
                  Disponible
                </label>
                <div className="relative inline-block w-12 h-6 transition duration-200 ease-in-out">
                  <input
                    type="checkbox"
                    name="disponibilite"
                    checked={form.disponibilite}
                    onChange={handleInputChange}
                    className="opacity-0 w-0 h-0"
                  />
                  <span
                    onClick={() =>
                      setForm({ ...form, disponibilite: !form.disponibilite })
                    }
                    className={`absolute cursor-pointer top-0 left-0 right-0 bottom-0 rounded-full transition-all duration-200 ${
                      form.disponibilite ? "bg-green-500" : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`absolute w-4 h-4 bg-white rounded-full transition-transform duration-200 ${
                        form.disponibilite ? "translate-x-6" : "translate-x-1"
                      } top-1`}
                    ></span>
                  </span>
                </div>
              </div>
            </div>
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => setIsFormVisible(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors duration-200"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200 flex items-center gap-2"
              >
                {isEditing ? <Edit2 size={20} /> : <Plus size={20} />}
                {isEditing ? "Modifier" : "Ajouter"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {currentChambres.map((chambre) => (
          <div
            key={chambre.numeroChambre}
            className={`bg-white p-6 rounded-xl shadow-lg transform hover:scale-[1.02] transition-all duration-300 ${
              chambre.disponibilite
                ? "border-l-4 border-green-500"
                : "border-l-4 border-red-500"
            }`}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Chambre {chambre.numeroChambre}
                </h2>
                <p className="text-gray-600">{chambre.typeChambre}</p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  chambre.disponibilite
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {chambre.disponibilite ? "Disponible" : "Occupée"}
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center text-gray-600">
                <Users size={18} className="mr-2" />
                <span>{chambre.capacite} personnes</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Euro size={18} className="mr-2" />
                <span>{chambre.tarif} DH / nuit</span>
              </div>
              {chambre.caracteristiques && (
                <div className="flex items-center text-gray-600">
                  <Hotel size={18} className="mr-2" />
                  <span>{chambre.caracteristiques}</span>
                </div>
              )}
            </div>

            <div className="mt-6 flex space-x-3">
              <button
                onClick={() => handleEdit(chambre.numeroChambre)}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors duration-200"
              >
                <Edit2 size={16} />
                Modifier
              </button>
              <button
                onClick={() => handleDelete(chambre.numeroChambre)}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors duration-200"
              >
                <Trash2 size={16} />
                Supprimer
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center space-x-4 mt-8">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className={`p-2 rounded-lg ${
              currentPage === 1
                ? "text-gray-400 cursor-not-allowed"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <ChevronLeft size={24} />
          </button>
          <span className="text-gray-600">
            Page {currentPage} sur {totalPages}
          </span>
          <button
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
            className={`p-2 rounded-lg ${
              currentPage === totalPages
                ? "text-gray-400 cursor-not-allowed"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <ChevronRight size={24} />
          </button>
        </div>
      )}

      {/* Affichage du nombre total de résultats */}
      <div className="text-center text-gray-600">
        {filteredChambres.length} chambre(s) trouvée(s)
      </div>
    </div>
  );
};

export default RoomManagement;
