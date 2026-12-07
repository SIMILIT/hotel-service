import { useState, useEffect } from "react";
import React from "react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Printer,
  Trash2,
  CreditCard,
  FileText,
  CheckCircle,
  XCircle,
  Loader2,
  Search,
  ChevronLeft,
  ChevronRight,
  Filter,
} from "lucide-react";

const Facturation = () => {
  const [factures, setFactures] = useState([]);
  const [filteredFactures, setFilteredFactures] = useState([]);
  const [idFacture, setIdFacture] = useState(null);
  const [montant, setMontant] = useState("");
  const [methode, setMethode] = useState("Carte");
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "",
  });

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Filter states
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    dateStart: "",
    dateEnd: "",
  });
  const [showFilters, setShowFilters] = useState(false);

  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type });
    setTimeout(
      () => setNotification({ show: false, message: "", type: "" }),
      3000,
    );
  };

  const fetchFactures = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8003/factures/");
      const data = await res.json();
      const facturesData = Array.isArray(data) ? data : [];
      setFactures(facturesData);
      setFilteredFactures(facturesData);
    } catch (error) {
      showNotification("Erreur lors du chargement des factures", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFactures();
  }, []);

  // Filter factures based on search and filters
  useEffect(() => {
    let result = [...factures];

    // Text search
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(
        (facture) =>
          facture.client_nom_complet.toLowerCase().includes(searchLower) ||
          facture.client_email.toLowerCase().includes(searchLower) ||
          facture.id.toString().includes(searchLower),
      );
    }

    // Status filter
    if (filters.status !== "all") {
      result = result.filter((facture) => facture.statut === filters.status);
    }

    // Date range filter
    if (filters.dateStart) {
      result = result.filter(
        (facture) => new Date(facture.dateDebut) >= new Date(filters.dateStart),
      );
    }
    if (filters.dateEnd) {
      result = result.filter(
        (facture) => new Date(facture.dateFin) <= new Date(filters.dateEnd),
      );
    }

    setFilteredFactures(result);
    setCurrentPage(1); // Reset to first page when filters change
  }, [filters, factures]);

  const handleSupprimerFacture = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette facture ?"))
      return;

    try {
      const response = await fetch(`http://127.0.0.1:8003/factures/${id}`, {
        method: "DELETE",
      });
      const result = await response.json();

      if (response.ok) {
        showNotification(result.message || "Facture supprimée avec succès");
        fetchFactures();
      } else {
        showNotification(
          result.error || "Erreur lors de la suppression",
          "error",
        );
      }
    } catch (error) {
      showNotification("Erreur lors de la suppression", "error");
    }
  };

    const handlePaiement = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8003/paiements/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            id_facture: idFacture,
            montant: parseFloat(montant),
            methode: methode,
            statut: "Réussi", // 👈 AJOUTER CETTE LIGNE
          }),
        });

        const result = await response.json();

        if (response.ok) {
          showNotification("Paiement effectué avec succès !");
          setIdFacture(null);
          fetchFactures(); // On recharge pour voir le statut mis à jour
        } else {
          showNotification(result.detail || "Erreur lors du paiement", "error");
        }
      } catch (error) {
        showNotification("Erreur réseau lors du paiement", "error");
      }
    };

  const handleGenererFacturePDF = (facture) => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("FACTURE", 14, 20);
    doc.setFontSize(12);
    doc.text("Hôtel XYZ", 14, 30);
    doc.text("Adresse de l'Hôtel", 14, 37);
    doc.text("Téléphone : +212 123-456-789", 14, 44);
    doc.text("Email : contact@hotelxyz.com", 14, 51);

    doc.setFontSize(14);
    doc.text("Informations du Client :", 14, 65);
    doc.setFontSize(12);
    doc.text(`Nom : ${facture.client_nom_complet}`, 14, 72);
    doc.text(`Email : ${facture.client_email}`, 14, 79);
    doc.text(`Téléphone : ${facture.client_telephone}`, 14, 86);

    doc.setFontSize(14);
    doc.text("Détails de la Réservation :", 14, 100);

    autoTable(doc, {
      startY: 105,
      head: [["Date de Début", "Date de Fin", "Services Utilisés", "Montant"]],
      body: [
        [
          facture.dateDebut,
          facture.dateFin,
          facture.services_utilises || "Aucun service",
          `${facture.montant_total} DH`,
        ],
      ],
    });

    doc.setFontSize(14);
    doc.text("Montant Total :", 14, doc.lastAutoTable.finalY + 15);
    doc.setFontSize(16);
    doc.setTextColor(0, 102, 204);
    doc.text(`${facture.montant_total} DH`, 60, doc.lastAutoTable.finalY + 15);

    doc.setTextColor(100);
    doc.setFontSize(10);
    doc.text(
      "Merci pour votre séjour chez nous !",
      14,
      doc.lastAutoTable.finalY + 30,
    );
    doc.text(
      "Pour toute question, veuillez nous contacter.",
      14,
      doc.lastAutoTable.finalY + 35,
    );

    doc.save(`facture_${facture.id}.pdf`);
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "Payée":
        return "bg-green-100 text-green-800";
      case "En attente":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredFactures.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );
  const totalPages = Math.ceil(filteredFactures.length / itemsPerPage);

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Notification */}
      {notification.show && (
        <div
          className={`fixed top-4 right-4 p-4 rounded-lg shadow-lg ${
            notification.type === "error" ? "bg-red-500" : "bg-green-500"
          } text-white flex items-center gap-2 z-50`}
        >
          {notification.type === "error" ? (
            <XCircle className="w-5 h-5" />
          ) : (
            <CheckCircle className="w-5 h-5" />
          )}
          {notification.message}
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Gestion des Factures
        </h1>
        <p className="text-gray-600">
          Gérez et suivez toutes les factures des clients
        </p>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 bg-white rounded-lg shadow-sm p-4">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex-1 min-w-[200px] max-w-md relative">
            <input
              type="text"
              placeholder="Rechercher une facture..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
            />
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Filter className="w-5 h-5" />
            Filtres avancés
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Statut
              </label>
              <select
                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={filters.status}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, status: e.target.value }))
                }
              >
                <option value="all">Tous les statuts</option>
                <option value="En attente">En attente</option>
                <option value="Payée">Payée</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date début
              </label>
              <input
                type="date"
                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={filters.dateStart}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, dateStart: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date fin
              </label>
              <input
                type="date"
                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={filters.dateEnd}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, dateEnd: e.target.value }))
                }
              />
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Client
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Période
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Services
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-gray-500">
                      <Loader2 className="w-6 h-6 animate-spin" />
                      Chargement des factures...
                    </div>
                  </td>
                </tr>
              ) : currentItems.length > 0 ? (
                currentItems.map((facture) => (
                  <tr
                    key={facture.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      #{facture.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {facture.client_nom_complet}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {facture.client_email}
                      </div>
                      <div className="text-sm text-gray-500">
                        {facture.client_telephone}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {facture.dateDebut}
                      </div>
                      <div className="text-sm text-gray-500">
                        {facture.dateFin}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {facture.montant_total} DH
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {facture.services_utilises || "Aucun service"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(
                          facture.statut,
                        )}`}
                      >
                        {facture.statut}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        {facture.statut === "En attente" && (
                          <button
                            onClick={() => {
                              setIdFacture(facture.id);
                              setMontant(facture.montant_total);
                            }}
                            className="text-blue-600 hover:text-blue-900 flex items-center gap-1"
                            title="Payer"
                          >
                            <CreditCard className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleGenererFacturePDF(facture)}
                          className="text-gray-600 hover:text-gray-900 flex items-center gap-1"
                          title="Imprimer"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleSupprimerFacture(facture.id)}
                          className="text-red-600 hover:text-red-900 flex items-center gap-1"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="8"
                    className="px-6 py-12 text-center text-gray-500"
                  >
                    <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                    <p className="text-lg font-medium">
                      Aucune facture disponible
                    </p>
                    <p className="text-sm">
                      Les factures apparaîtront ici une fois créées
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredFactures.length > 0 && (
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <select
                  className="px-3 py-2 border rounded-lg text-sm"
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  <option value="5">5 par page</option>
                  <option value="10">10 par page</option>
                  <option value="20">20 par page</option>
                  <option value="50">50 par page</option>
                </select>
                <span className="text-sm text-gray-600">
                  Affichage {indexOfFirstItem + 1} -{" "}
                  {Math.min(indexOfLastItem, filteredFactures.length)} sur{" "}
                  {filteredFactures.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`p-2 rounded-lg ${
                    currentPage === 1
                      ? "text-gray-400 cursor-not-allowed"
                      : "text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(
                    (num) =>
                      num === 1 ||
                      num === totalPages ||
                      (num >= currentPage - 1 && num <= currentPage + 1),
                  )
                  .map((number, index, array) => (
                    <React.Fragment key={number}>
                      {index > 0 && array[index - 1] !== number - 1 && (
                        <span className="px-2 text-gray-400">...</span>
                      )}
                      <button
                        onClick={() => paginate(number)}
                        className={`w-8 h-8 rounded-lg ${
                          currentPage === number
                            ? "bg-blue-600 text-white"
                            : "text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {number}
                      </button>
                    </React.Fragment>
                  ))}
                <button
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`p-2 rounded-lg ${
                    currentPage === totalPages
                      ? "text-gray-400 cursor-not-allowed"
                      : "text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal de Paiement */}
      {idFacture && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-800">
                Paiement de la Facture
              </h3>
              <button
                onClick={() => setIdFacture(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Montant à payer
                </label>
                <div className="relative">
                  <input
                    type="text"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-gray-50 text-gray-700 font-medium"
                    value={`${montant} DH`}
                    disabled
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Méthode de paiement
                </label>
                <select
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={methode}
                  onChange={(e) => setMethode(e.target.value)}
                >
                  <option value="Carte">Carte Bancaire</option>
                  <option value="Espèces">Espèces</option>
                  <option value="PayPal">PayPal</option>
                </select>
              </div>

              <button
                className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 font-medium transition-colors flex items-center justify-center gap-2"
                onClick={handlePaiement}
              >
                <CreditCard className="w-5 h-5" />
                Confirmer le Paiement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Facturation;
