import React, { useState, useEffect } from "react";
import {
  CheckCircle,
  LogOut,
  Search,
  Plus,
  Filter,
  ChevronLeft,
  ChevronRight,
  Calendar,
  User,
  Hotel,
  FileText,
  Bell,
  Coffee,
  Trash2,
  Edit2,
} from "lucide-react";

const ReservationManagement = () => {
  const [reservations, setReservations] = useState([]);
  const [editingReservation, setEditingReservation] = useState(null);
  const [chambres, setChambres] = useState([]);
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState({
    client: "",
    chambre: "",
    dateDebut: "",
    dateFin: "",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddReservationModalOpen, setIsAddReservationModalOpen] =
    useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [filteredChambres, setFilteredChambres] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [newClient, setNewClient] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
  });
  const [searchClient, setSearchClient] = useState("");
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [quantite, setQuantite] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;

  const statusColors = {
    EN_ATTENTE: "bg-yellow-200 text-yellow-800",
    CONFIRMEE: "bg-green-200 text-green-800",
    EN_COURS: "bg-blue-200 text-blue-800",
    TERMINEE: "bg-gray-200 text-gray-800",
    ANNULEE: "bg-red-200 text-red-800",
  };

  useEffect(() => {
    fetchChambres();
    fetchClients();
    fetchServices();
  }, []);

  useEffect(() => {
    if (clients.length > 0 && chambres.length > 0) {
      fetchReservations();
    }
  }, [clients, chambres]);

  const fetchServicesForReservation = async (idReservation) => {
    try {
      const response = await fetch(
        `http://localhost/my-react-app/backend/models/service.php?idReservation=${idReservation}`
      );
      if (!response.ok) throw new Error("Échec du chargement des services");

      const data = await response.json();
      const services = data.map((service) => ({
        idServiceReservation: service.idServiceReservation,
        idService: service.idService,
        nomService: service.nomService,
        tarif: service.tarif,
        quantite: service.quantite,
      }));

      return services;
    } catch (error) {
      console.error("Erreur lors du chargement des services :", error);
      return [];
    }
  };

  const fetchReservations = async () => {
    try {
      const response = await fetch(
        "http://localhost/my-react-app/backend/models/reservation.php"
      );
      if (!response.ok) throw new Error("Failed to fetch reservations");

      const data = await response.json();

      const reservationsWithDetails = await Promise.all(
        data.map(async (reservation) => {
          const client = clients.find(
            (c) => c.idClient === reservation.idClient
          );
          const chambre = chambres.find(
            (ch) =>
              Number(ch.numeroChambre) === Number(reservation.numeroChambre)
          );
          const services = await fetchServicesForReservation(
            reservation.idReservation
          );

          return {
            ...reservation,
            client,
            chambre,
            services,
          };
        })
      );

      setReservations(reservationsWithDetails);
    } catch (error) {
      console.error("Error fetching reservations:", error);
      alert("Failed to fetch reservations. Please try again later.");
    }
  };

  const fetchChambres = async () => {
    try {
      const response = await fetch(
        "http://localhost/my-react-app/backend/models/chambres.php"
      );
      if (!response.ok) throw new Error("Failed to fetch rooms");
      const data = await response.json();
      setChambres(data);
    } catch (error) {
      console.error("Error fetching rooms:", error);
      alert("Failed to fetch rooms. Please try again later.");
    }
  };

  const fetchClients = async () => {
    try {
      const response = await fetch(
        "http://localhost/my-react-app/backend/models/client.php"
      );
      if (!response.ok) throw new Error("Failed to fetch clients");
      const data = await response.json();
      setClients(data);
    } catch (error) {
      console.error("Error fetching clients:", error);
      alert("Failed to fetch clients. Please try again later.");
    }
  };

  const fetchServices = async () => {
    try {
      const response = await fetch(
        "http://localhost/my-react-app/backend/models/service.php"
      );
      if (!response.ok) throw new Error("Échec du chargement des services");
      const data = await response.json();
      setServices(data);
    } catch (error) {
      console.error("Erreur lors du chargement des services :", error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const filterChambresDisponibles = async () => {
    if (!form.dateDebut || !form.dateFin) {
      alert(
        "Veuillez sélectionner des dates avant de vérifier la disponibilité."
      );
      return;
    }

    if (new Date(form.dateDebut) >= new Date(form.dateFin)) {
      alert("La date de début doit être avant la date de fin.");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost/my-react-app/backend/models/reservation.php?dateDebut=${form.dateDebut}&dateFin=${form.dateFin}`
      );
      if (!response.ok) throw new Error("Failed to fetch available rooms");
      const data = await response.json();
      setFilteredChambres(data);
      setIsModalOpen(true);
    } catch (error) {
      console.error("Error fetching available rooms:", error);
      alert("Failed to fetch available rooms. Please try again later.");
    }
  };

  const handleSelectChambre = (chambreNumero) => {
    setForm({ ...form, chambre: chambreNumero });
    setIsModalOpen(false);
  };

  const handleSearchClient = () => {
    setIsClientModalOpen(true);
  };

  const handleSelectClient = (client) => {
    setForm({ ...form, client: `${client.nom} ${client.prenom}` });
    setIsClientModalOpen(false);
  };

  const handleEditReservation = (reservation) => {
    setForm({
      client: `${reservation.client.nom} ${reservation.client.prenom}`,
      chambre: reservation.chambre.numeroChambre,
      dateDebut: reservation.dateDebut,
      dateFin: reservation.dateFin,
    });
    setEditingReservation(reservation);
    setIsEditModalOpen(true);
  };

  const handleAddClient = async () => {
    try {
      const response = await fetch(
        "http://localhost/my-react-app/backend/models/client.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newClient),
        }
      );

      const result = await response.json();

      if (result.success) {
        await fetchClients();
        setForm({ ...form, client: `${newClient.nom} ${newClient.prenom}` });
        setNewClient({ nom: "", prenom: "", email: "", telephone: "" });
        setIsClientModalOpen(false);
      } else {
        alert("Erreur lors de l'ajout du client : " + result.error);
      }
    } catch (error) {
      console.error("Erreur lors de l'ajout du client :", error);
      alert("Une erreur est survenue. Veuillez réessayer.");
    }
  };

  const handleAddReservation = async (e) => {
    e.preventDefault();

    if (!form.client || !form.chambre || !form.dateDebut || !form.dateFin) {
      alert("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    const selectedClient = clients.find(
      (c) => `${c.nom} ${c.prenom}` === form.client
    );
    const selectedChambre = chambres.find(
      (ch) => ch.numeroChambre === form.chambre
    );

    if (!selectedClient || !selectedChambre) {
      alert("Client ou chambre invalide.");
      return;
    }

    const reservationToAdd = {
      idClient: selectedClient.idClient,
      numeroChambre: selectedChambre.numeroChambre,
      dateDebut: form.dateDebut,
      dateFin: form.dateFin,
      etatReservation: "EN_ATTENTE",
    };

    try {
      const response = await fetch(
        "http://localhost/my-react-app/backend/models/reservation.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(reservationToAdd),
        }
      );

      const result = await response.json();
      if (response.ok) {
        alert(result.message);
        setForm({ client: "", chambre: "", dateDebut: "", dateFin: "" });
        setIsAddReservationModalOpen(false);
        fetchReservations();
      } else {
        alert("Erreur : " + result.error);
      }
    } catch (error) {
      console.error("Erreur :", error);
      alert("Une erreur s'est produite lors de l'ajout de la réservation.");
    }
  };

  const handleCancelReservation = async (reservationId) => {
    if (
      !window.confirm("Êtes-vous sûr de vouloir annuler cette réservation ?")
    ) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost/my-react-app/backend/models/reservation.php?idReservation=${reservationId}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        fetchReservations();
        fetchChambres();
        alert("Réservation annulée avec succès");
      } else {
        throw new Error("Failed to cancel reservation");
      }
    } catch (error) {
      console.error("Error canceling reservation:", error);
      alert("Failed to cancel reservation. Please try again later.");
    }
  };

  const handleUpdateReservation = async (e) => {
    e.preventDefault();

    if (!form.client || !form.chambre || !form.dateDebut || !form.dateFin) {
      alert("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    const selectedClient = clients.find(
      (c) => `${c.nom} ${c.prenom}` === form.client
    );
    const selectedChambre = chambres.find(
      (ch) => ch.numeroChambre === form.chambre
    );

    if (!selectedClient || !selectedChambre) {
      alert("Client ou chambre invalide.");
      return;
    }

    const updatedReservation = {
      idReservation: editingReservation.idReservation,
      idClient: selectedClient.idClient,
      numeroChambre: selectedChambre.numeroChambre,
      dateDebut: form.dateDebut,
      dateFin: form.dateFin,
      etatReservation: editingReservation.etatReservation,
    };

    try {
      const response = await fetch(
        "http://localhost/my-react-app/backend/models/reservation.php",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedReservation),
        }
      );
      const result = await response.json();
      if (response.ok) {
        alert(result.message);
        setEditingReservation(null);
        setForm({ client: "", chambre: "", dateDebut: "", dateFin: "" });
        setIsEditModalOpen(false);
        fetchReservations();
      } else {
        alert("Erreur : " + result.error);
      }
    } catch (error) {
      console.error("Erreur :", error);
      alert(
        "Une erreur s'est produite lors de la mise à jour de la réservation."
      );
    }
  };

  const updateReservationStatus = async (idReservation, newStatus) => {
    try {
      const response = await fetch(
        "http://localhost/my-react-app/backend/models/reservation.php",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idReservation, etatReservation: newStatus }),
        }
      );

      const result = await response.json();
      if (response.ok) {
        fetchReservations();
      } else {
        alert("Erreur : " + result.error);
      }
    } catch (error) {
      console.error("Erreur :", error);
      alert("Une erreur s'est produite lors de la mise à jour de l'état.");
    }
  };

  const affecterService = async (idReservation, idService, quantite) => {
    if (!idReservation || !idService || !quantite) {
      alert("Veuillez sélectionner un service et une quantité valides.");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost/my-react-app/backend/models/reservation.php?affecterService=true",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idReservation, idService, quantite }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      if (result.success) {
        fetchReservations();
      } else {
        alert(
          "Erreur : " + (result.error || "Une erreur inconnue s'est produite")
        );
      }
    } catch (error) {
      console.error("Erreur :", error);
      alert("Une erreur s'est produite lors de l'affectation du service.");
    }
  };

  const desaffecterService = async (
    idReservation,
    idService,
    idServiceReservation
  ) => {
    if (!idReservation || !idService || !idServiceReservation) {
      alert("Impossible de supprimer ce service.");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost/my-react-app/backend/models/reservation.php?desaffecterService=true",
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            idReservation,
            idService,
            idServiceReservation,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      if (result.success) {
        fetchReservations();
      } else {
        alert(
          "Erreur : " + (result.error || "Une erreur inconnue s'est produite")
        );
      }
    } catch (error) {
      console.error("Erreur :", error);
      alert("Une erreur s'est produite lors de la suppression du service.");
    }
  };

  const handleGenerateInvoice = async (
    idReservation,
    idClient,
    montantTotal
  ) => {
    try {
      const response = await fetch(
        `http://localhost/my-react-app/backend/models/facturation.php`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            idReservation,
            idClient,
            montant_total: montantTotal,
          }),
        }
      );

      const result = await response.json();

      if (response.ok) {
        alert("Facture générée avec succès");
      } else {
        alert(result.message || "Erreur lors de la génération de la facture");
      }
    } catch (error) {
      console.error("Erreur lors de la génération de la facture:", error);
      alert("Erreur serveur");
    }
  };

  const calculateTotal = (reservation) => {
    let total = 0;

    if (
      !reservation ||
      !reservation.chambre ||
      !reservation.dateDebut ||
      !reservation.dateFin
    ) {
      return total;
    }

    const dateDebut = new Date(reservation.dateDebut);
    const dateFin = new Date(reservation.dateFin);
    const timeDiff = dateFin.getTime() - dateDebut.getTime();
    const nombreJours = Math.max(
      Math.ceil(timeDiff / (1000 * 60 * 60 * 24)),
      1
    );

    total += reservation.chambre.tarif * nombreJours;

    if (reservation.services && Array.isArray(reservation.services)) {
      reservation.services.forEach((service) => {
        total += service.tarif * service.quantite;
      });
    }

    return total;
  };

  const handleCheckIn = async (idReservation) => {
    try {
      const response = await fetch(
        `http://localhost/my-react-app/backend/models/reservation.php?checkin=true&idReservation=${idReservation}`,
        {
          method: "PATCH",
        }
      );
      const data = await response.json();

      if (data.success) {
        fetchReservations();
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error("Erreur lors du Check-in:", error);
      alert("Une erreur s'est produite lors du check-in.");
    }
  };

  const handleCheckOut = async (idReservation) => {
    try {
      const response = await fetch(
        `http://localhost/my-react-app/backend/models/reservation.php?checkout=true&idReservation=${idReservation}`,
        {
          method: "PATCH",
        }
      );
      const data = await response.json();

      if (data.success) {
        fetchReservations();
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error("Erreur lors du Check-out:", error);
      alert("Une erreur s'est produite lors du check-out.");
    }
  };

  const filteredClients = clients.filter((client) =>
    client.telephone.includes(searchTerm)
  );

  const filteredReservations = reservations.filter((reservation) => {
    const clientName =
      `${reservation.client?.nom} ${reservation.client?.prenom}`.toLowerCase();
    const searchValue = searchClient.toLowerCase();
    return clientName.includes(searchValue);
  });

  const indexOfLastItem = currentPage * ITEMS_PER_PAGE;
  const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
  const currentReservations = filteredReservations.slice(
    indexOfFirstItem,
    indexOfLastItem
  );
  const totalPages = Math.ceil(filteredReservations.length / ITEMS_PER_PAGE);

  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* En-tête avec statistiques */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <Hotel className="w-8 h-8 text-indigo-600" />
            Gestion des Réservations
          </h1>
          <button
            onClick={() => {
              setForm({
                client: "",
                chambre: "",
                dateDebut: "",
                dateFin: "",
              });
              setIsAddReservationModalOpen(true);
            }}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg shadow-lg hover:bg-indigo-700 transition-all duration-300 transform hover:scale-105"
          >
            <Plus className="w-5 h-5" />
            Nouvelle Réservation
          </button>
        </div>

        {/* Barre de recherche et filtres */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-6">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-[300px] relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher une réservation..."
                value={searchClient}
                onChange={(e) => setSearchClient(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
              />
            </div>
            <div className="flex gap-3">
              <select
                className="px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                onChange={(e) => {
                  const status = e.target.value;
                  setSearchClient(status === "all" ? "" : status);
                }}
              >
                <option value="all">Tous les états</option>
                <option value="EN_ATTENTE">En attente</option>
                <option value="CONFIRMEE">Confirmée</option>
                <option value="EN_COURS">En cours</option>
                <option value="TERMINEE">Terminée</option>
                <option value="ANNULEE">Annulée</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Liste des réservations */}
      <div className="space-y-4">
        {currentReservations.map((reservation) => (
          <div
            key={reservation.idReservation}
            className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden"
          >
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <User className="w-10 h-10 text-gray-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800">
                      {reservation.client?.nom} {reservation.client?.prenom}
                    </h3>
                    <p className="text-gray-500">
                      Chambre {reservation.chambre?.numeroChambre} -{" "}
                      {reservation.chambre?.typeChambre}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {new Date(reservation.dateDebut).toLocaleDateString()} -{" "}
                        {new Date(reservation.dateFin).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                <span
                  className={`px-4 py-2 rounded-full text-sm font-semibold ${
                    statusColors[reservation.etatReservation]
                  }`}
                >
                  {reservation.etatReservation}
                </span>
              </div>

              {/* Actions principales */}
              <div className="flex flex-wrap gap-3 mt-6">
                <button
                  onClick={() => handleEditReservation(reservation)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-all duration-200"
                >
                  <Edit2 className="w-4 h-4" />
                  Modifier
                </button>
                <button
                  onClick={() =>
                    handleCancelReservation(reservation.idReservation)
                  }
                  className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-all duration-200"
                >
                  <Trash2 className="w-4 h-4" />
                  Annuler
                </button>
                {reservation.etatReservation === "CONFIRMEE" && (
                  <button
                    onClick={() => handleCheckIn(reservation.idReservation)}
                    className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-all duration-200"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Check-in
                  </button>
                )}
                {reservation.etatReservation === "EN_COURS" && (
                  <button
                    onClick={() => handleCheckOut(reservation.idReservation)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-all duration-200"
                  >
                    <LogOut className="w-4 h-4" />
                    Check-out
                  </button>
                )}
              </div>

              {/* Services */}
              <div className="mt-6 border-t border-gray-100 pt-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Coffee className="w-4 h-4" />
                    Services
                  </h4>
                  <div className="flex items-center gap-2">
                    <select
                      onChange={(e) =>
                        setSelectedService(Number(e.target.value))
                      }
                      className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      <option value="">Sélectionner un service</option>
                      {services.map((service) => (
                        <option
                          key={service.idService}
                          value={service.idService}
                        >
                          {service.nomService} - {service.tarif}MAD
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      value={quantite}
                      onChange={(e) => setQuantite(Number(e.target.value))}
                      min="1"
                      className="w-20 px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Qté"
                    />
                    <button
                      onClick={() => {
                        if (!selectedService) {
                          alert("Veuillez sélectionner un service.");
                          return;
                        }
                        affecterService(
                          reservation.idReservation,
                          selectedService,
                          quantite
                        );
                      }}
                      className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all duration-200 text-sm"
                    >
                      Ajouter
                    </button>
                  </div>
                </div>

                {/* Liste des services */}
                {reservation.services && reservation.services.length > 0 ? (
                  <div className="space-y-2">
                    {reservation.services.map((service) => (
                      <div
                        key={`${service.idService}-${reservation.idReservation}`}
                        className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                      >
                        <span className="text-sm text-gray-700">
                          {service.nomService} - {service.tarif}MAD (x
                          {service.quantite})
                        </span>
                        <button
                          onClick={() =>
                            desaffecterService(
                              reservation.idReservation,
                              service.idService,
                              service.idServiceReservation
                            )
                          }
                          className="text-red-500 hover:text-red-700 transition-all duration-200"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">
                    Aucun service affecté
                  </p>
                )}
              </div>

              {/* Total et Facturation */}
              <div className="mt-6 flex justify-between items-center border-t border-gray-100 pt-4">
                <div className="text-lg font-semibold text-gray-800">
                  Total: {calculateTotal(reservation)}MAD
                </div>
                <button
                  onClick={() => {
                    const montantTotal = calculateTotal(reservation);
                    handleGenerateInvoice(
                      reservation.idReservation,
                      reservation.idClient,
                      montantTotal
                    );
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-200"
                >
                  <FileText className="w-4 h-4" />
                  Générer la Facture
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-8">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className={`p-2 rounded-lg ${
              currentPage === 1
                ? "text-gray-400 cursor-not-allowed"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <ChevronLeft className="w-6 h-6" />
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
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}

      {/* Modal de sélection des chambres */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Sélectionner une Chambre
            </h2>
            <div className="max-h-96 overflow-y-auto">
              {filteredChambres.length > 0 ? (
                <div className="grid gap-3">
                  {filteredChambres.map((chambre) => (
                    <button
                      key={chambre.numeroChambre}
                      onClick={() => handleSelectChambre(chambre.numeroChambre)}
                      className="w-full p-4 text-left bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                    >
                      <div className="font-medium text-gray-800">
                        Chambre {chambre.numeroChambre}
                      </div>
                      <div className="text-sm text-gray-600">
                        {chambre.typeChambre} - {chambre.tarif}MAD/nuit
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">
                  Aucune chambre disponible pour ces dates
                </p>
              )}
            </div>
            <button
              onClick={() => setIsModalOpen(false)}
              className="mt-6 w-full px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors duration-200"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* Modal d'ajout de réservation */}
      {isAddReservationModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              Nouvelle Réservation
            </h2>
            <form onSubmit={handleAddReservation} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Client
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.client}
                    readOnly
                    className="flex-1 px-4 py-2 border border-gray-200 rounded-lg bg-gray-50"
                    placeholder="Sélectionner un client"
                  />
                  <button
                    type="button"
                    onClick={handleSearchClient}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200"
                  >
                    <User className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date d'arrivée
                  </label>
                  <input
                    type="date"
                    name="dateDebut"
                    value={form.dateDebut}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date de départ
                  </label>
                  <input
                    type="date"
                    name="dateFin"
                    value={form.dateFin}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Chambre
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.chambre}
                    readOnly
                    className="flex-1 px-4 py-2 border border-gray-200 rounded-lg bg-gray-50"
                    placeholder="Sélectionner une chambre"
                  />
                  <button
                    type="button"
                    onClick={filterChambresDisponibles}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200"
                  >
                    <Hotel className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsAddReservationModalOpen(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors duration-200"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200"
                >
                  Créer la réservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de modification de réservation */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              Modifier la Réservation
            </h2>
            <form onSubmit={handleUpdateReservation} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Client
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.client}
                    readOnly
                    className="flex-1 px-4 py-2 border border-gray-200 rounded-lg bg-gray-50"
                  />
                  <button
                    type="button"
                    onClick={handleSearchClient}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200"
                  >
                    <User className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date d'arrivée
                  </label>
                  <input
                    type="date"
                    name="dateDebut"
                    value={form.dateDebut}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date de départ
                  </label>
                  <input
                    type="date"
                    name="dateFin"
                    value={form.dateFin}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Chambre
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.chambre}
                    readOnly
                    className="flex-1 px-4 py-2 border border-gray-200 rounded-lg bg-gray-50"
                  />
                  <button
                    type="button"
                    onClick={filterChambresDisponibles}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200"
                  >
                    <Hotel className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors duration-200"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de recherche/ajout de client */}
      {isClientModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              Rechercher ou Ajouter un Client
            </h2>

            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher par téléphone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>

            {filteredClients.length > 0 ? (
              <div className="max-h-60 overflow-y-auto mb-6">
                {filteredClients.map((client) => (
                  <button
                    key={client.idClient}
                    onClick={() => handleSelectClient(client)}
                    className="w-full p-3 text-left hover:bg-gray-50 rounded-lg mb-2 transition-colors duration-200"
                  >
                    <div className="font-medium text-gray-800">
                      {client.nom} {client.prenom}
                    </div>
                    <div className="text-sm text-gray-600">
                      {client.telephone}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-center text-gray-500">Aucun client trouvé</p>
                <div className="border-t pt-4">
                  <h3 className="font-medium text-gray-800 mb-4">
                    Ajouter un nouveau client
                  </h3>
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Nom"
                      value={newClient.nom}
                      onChange={(e) =>
                        setNewClient({ ...newClient, nom: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Prénom"
                      value={newClient.prenom}
                      onChange={(e) =>
                        setNewClient({ ...newClient, prenom: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                    />
                    <input
                      type="email"
                      placeholder="Email"
                      value={newClient.email}
                      onChange={(e) =>
                        setNewClient({ ...newClient, email: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                    />
                    <input
                      type="tel"
                      placeholder="Téléphone"
                      value={newClient.telephone}
                      onChange={(e) =>
                        setNewClient({
                          ...newClient,
                          telephone: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                    />
                    <button
                      onClick={handleAddClient}
                      className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200"
                    >
                      Ajouter le client
                    </button>
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={() => setIsClientModalOpen(false)}
              className="w-full mt-4 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors duration-200"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReservationManagement;
