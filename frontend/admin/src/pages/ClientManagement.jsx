import React, { useState, useEffect } from "react";
import {
  Users,
  DollarSign,
  Target,
  Briefcase,
  Eye,
  Edit3,
  Trash2,
  FileDown,
  FileUp,
  Plus,
  Search,
  X,
  Calendar,
  Phone,
  Mail,
  CreditCard,
  User,
} from "lucide-react";

const ClientManagement = () => {
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState({
    idClient: null,
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    identite: "",
    dateEnregistrement: "",
    preferences: "",
    pointsFidelite: 0,
    nbSejours: 0,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    premium: 0,
    regular: 0,
    new: 0,
  });

  useEffect(() => {
    fetch("http://127.0.0.1:8001/api/clients")
      .then((response) => response.json())
      .then((data) => {
        setClients(data);
        setStats(calculateStats(data));
      })
      .catch((error) =>
        console.error("Erreur lors du chargement des clients", error),
      );
  }, []);

  const calculateStats = (clientsData) => {
    return {
      total: clientsData.length,
      premium: clientsData.filter((client) => client.pointsFidelite > 1000)
        .length,
      regular: clientsData.filter(
        (client) => client.pointsFidelite <= 1000 && client.pointsFidelite > 0,
      ).length,
      new: clientsData.filter((client) => client.pointsFidelite === 0).length,
    };
  };

  const handleExport = () => {
    if (clients.length === 0) {
      alert("Aucun client à exporter !");
      return;
    }

    const csvHeader =
      "idClient,Nom,Prénom,Email,Téléphone,Identité,DateEnregistrement,PointsFidelite,nbSejours\n";
    const csvRows = clients.map(
      (client) =>
        `${client.idClient},${client.nom},${client.prenom},${client.email},${client.telephone},${client.identite},${client.dateEnregistrement},${client.pointsFidelite},${client.nbSejours}`,
    );

    const csvContent =
      "data:text/csv;charset=utf-8," + csvHeader + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);

    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "clients.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImport = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target.result;
      const rows = text.split("\n").slice(1);

      const newClients = rows.map((row) => {
        const [
          idClient,
          nom,
          prenom,
          email,
          telephone,
          identite,
          dateEnregistrement,
          pointsFidelite,
          nbSejours,
        ] = row.split(",");
        return {
          idClient: idClient.trim() || null,
          nom: nom.trim(),
          prenom: prenom.trim(),
          email: email.trim(),
          telephone: telephone.trim(),
          identite: identite.trim(),
          dateEnregistrement: dateEnregistrement.trim(),
          pointsFidelite: parseInt(pointsFidelite.trim(), 10) || 0,
          nbSejours: parseInt(nbSejours.trim(), 10) || 0,
        };
      });

      try {
        const response = await fetch("http://127.0.0.1:8001/api/clients", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newClients),
        });

        const result = await response.json();
        if (result.success) {
          const updatedClients = [...clients, ...newClients];
          setClients(updatedClients);
          setStats(calculateStats(updatedClients));
          alert("Importation réussie !");
        } else {
          alert("Échec de l'importation : " + result.error);
        }
      } catch (error) {
        console.error("Erreur d'importation :", error);
        alert("Une erreur s'est produite lors de l'importation.");
      }
    };
    reader.readAsText(file);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleViewClient = (client) => {
    setSelectedClient(client);
  };

  const handleAdd = async (e) => {
    e.preventDefault();

    try {
      // On prépare les données (on retire les champs gérés par le système)
      const { pointsFidelite, nbSejours, dateEnregistrement, ...dataToSend } =
        form;

      // Si identite est vide, on l'envoie en null
      if (dataToSend.identite === "") dataToSend.identite = null;

      const response = await fetch("http://127.0.0.1:8001/api/clients", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json", // 👈 C'EST LA LIGNE CRUCIALE QUI MANQUAIT
        },
        body: JSON.stringify(dataToSend),
      });

      const result = await response.json();

      if (response.ok) {
        // Laravel renvoie le client créé dans result.client
        const newClient = result.client;
        const updatedClients = [...clients, newClient];
        setClients(updatedClients);
        setStats(calculateStats(updatedClients));

        setForm({
          idClient: null,
          nom: "",
          prenom: "",
          email: "",
          telephone: "",
          identite: "",
          preferences: "",
          pointsFidelite: 0,
          nbSejours: 0,
        });

        setShowForm(false);
        alert("Client ajouté avec succès");
      } else {
        // Gestion des erreurs de validation (ex: email déjà pris)
        if (result.errors) {
          const messages = Object.entries(result.errors)
            .map(([field, msgs]) => `• ${field} : ${msgs.join(", ")}`)
            .join("\n");
          alert("Erreur de validation :\n\n" + messages);
        } else {
          alert("Échec de l'ajout : " + (result.message || "Erreur inconnue"));
        }
      }
    } catch (error) {
      console.error("Erreur réseau :", error);
      alert("Une erreur s'est produite lors de l'ajout");
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!form.idClient) {
      alert("ID du client non fourni");
      return;
    }

    try {
      // On prépare les données à envoyer (on retire les champs gérés par le système)
      const { pointsFidelite, nbSejours, dateEnregistrement, ...dataToSend } =
        form;

      // Si identite est vide, on l'envoie en null pour éviter l'erreur de validation Laravel
      if (dataToSend.identite === "") dataToSend.identite = null;

      const response = await fetch(
        `http://127.0.0.1:8001/api/clients/${form.idClient}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json", // Important pour que Laravel renvoie du JSON même en cas d'erreur
          },
          body: JSON.stringify(dataToSend),
        },
      );

      const result = await response.json();

      // ✅ LA CORRECTION EST ICI : On utilise response.ok au lieu de result.success
      if (response.ok) {
        const updatedClients = clients.map((client) =>
          client.idClient === form.idClient ? result.client : client,
        );
        setClients(updatedClients);
        setStats(calculateStats(updatedClients));

        setForm({
          idClient: null,
          nom: "",
          prenom: "",
          email: "",
          telephone: "",
          identite: "",
          preferences: "",
          pointsFidelite: 0,
          nbSejours: 0,
        });

        setIsEditing(false);
        setShowForm(false);
        alert("Client modifié avec succès");
      } else {
        // ❌ Gestion des erreurs de validation Laravel (422)
        console.error("Erreur serveur :", result);

        if (result.errors) {
          const messages = Object.entries(result.errors)
            .map(([field, msgs]) => `• ${field} : ${msgs.join(", ")}`)
            .join("\n");
          alert("Erreur de validation :\n\n" + messages);
        } else {
          alert(
            "Échec de la modification : " +
              (result.message || "Erreur inconnue"),
          );
        }
      }
    } catch (error) {
      console.error("Erreur réseau :", error);
      alert("Une erreur s'est produite lors de la modification");
    }
  };

  const handleEdit = (client) => {
    setForm(client);
    setIsEditing(true);
    setShowForm(true);
  };

  const handleDelete = async (idClient) => {
    const confirmDelete = window.confirm(
      "Voulez-vous vraiment supprimer ce client ?",
    );
    if (!confirmDelete) return;

    try {
      // ⚠️ CORRECTION 1 : L'ID va dans l'URL (pas de ?idClient=)
      const response = await fetch(
        `http://127.0.0.1:8001/api/clients/${idClient}`,
        {
          method: "DELETE",
          headers: {
            // ⚠️ CORRECTION 2 : Obligatoire pour que Laravel renvoie du JSON même en cas d'erreur
            Accept: "application/json",
          },
        },
      );

      // ✅ CORRECTION 3 : On utilise response.ok au lieu de result.success
      if (response.ok) {
        const updatedClients = clients.filter(
          (client) => client.idClient !== idClient,
        );
        setClients(updatedClients);
        setStats(calculateStats(updatedClients));
        alert("Client supprimé avec succès");
      } else {
        // Gestion propre des erreurs (ex: contrainte d'intégrité si le client a des réservations)
        let errorMessage = "Erreur de suppression";
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          errorMessage = `Erreur ${response.status} : ${response.statusText}`;
        }
        alert("Échec de la suppression : " + errorMessage);
      }
    } catch (error) {
      console.error("Erreur réseau lors de la suppression :", error);
      alert("Une erreur s'est produite lors de la suppression");
    }
  };

  const fetchReservations = async (idClient) => {
    try {
      // 👇 On appelle le Core-Service (port 8002) au lieu de l'ancien PHP
      const response = await fetch(
        "http://127.0.0.1:8002/api/admin/reservations",
        {
          headers: {
            Accept: "application/json",
          },
        },
      );

      if (!response.ok) throw new Error("Erreur réseau");

      const data = await response.json();

      // 👇 On filtre côté client pour ne garder que les réservations de CE client
      const clientReservations = data.filter(
        (res) => res.idClient === idClient,
      );

      // On adapte le format pour l'affichage dans le tableau
      const formattedReservations = clientReservations.map((res) => ({
        idReservation: res.idReservation,
        dateDebut: res.dateDebut,
        dateFin: res.dateFin,
        etatReservation: res.etatReservation,
        numeroChambre: res.numeroChambre,
        typeChambre: res.chambre?.typeChambre || "Inconnu", // 👈 On récupère le type depuis la relation
      }));

      setReservations(formattedReservations);
      setShowReservationModal(true);
    } catch (error) {
      console.error("Erreur lors du chargement des réservations :", error);
      alert("Erreur lors du chargement des réservations");
    }
  };

  const filteredClients = clients.filter(
    (client) =>
      (client.nom &&
        client.nom.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (client.email &&
        client.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (client.identite &&
        client.identite.toLowerCase().includes(searchTerm.toLowerCase())),
  );

  const StatCard = ({ title, value, icon: Icon, color = "blue" }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className={`bg-${color}-50 p-3 rounded-xl`}>
          <Icon className={`w-6 h-6 text-${color}-600`} />
        </div>
        <span
          className={`text-${color}-600 text-sm font-medium px-3 py-1 bg-${color}-50 rounded-full`}
        >
          {title}
        </span>
      </div>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
      <p className="text-sm text-gray-500 mt-2">Total jusqu'à présent</p>
    </div>
  );

  return (
    <div className="p-6 lg:p-8 max-w-[1600px] mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Gestion des Clients
        </h1>
        <p className="text-gray-600">
          Gérez vos clients et leurs informations en un seul endroit
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Clients"
          value={stats.total}
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Clients Premium"
          value={stats.premium}
          icon={DollarSign}
          color="green"
        />
        <StatCard
          title="Clients Réguliers"
          value={stats.regular}
          icon={Target}
          color="purple"
        />
        <StatCard
          title="Nouveaux Clients"
          value={stats.new}
          icon={Briefcase}
          color="orange"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Rechercher un client..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all duration-200"
              />
            </div>

            <div className="flex gap-3">
              <label className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200 cursor-pointer">
                <FileUp className="w-5 h-5 text-gray-600" />
                <span className="text-gray-700 font-medium">Importer</span>
                <input
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={handleImport}
                />
              </label>

              <button
                onClick={handleExport}
                className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200"
              >
                <FileDown className="w-5 h-5 text-gray-600" />
                <span className="text-gray-700 font-medium">Exporter</span>
              </button>

              <button
                onClick={() => {
                  setForm({
                    idClient: null,
                    nom: "",
                    prenom: "",
                    email: "",
                    telephone: "",
                    identite: "",
                    preferences: "",
                    pointsFidelite: 0,
                    nbSejours: 0,
                  });
                  setIsEditing(false);
                  setShowForm(true);
                }}
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-200"
              >
                <Plus className="w-5 h-5" />
                <span className="font-medium">Ajouter un client</span>
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Client
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Contact
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Identité
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Points
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredClients.map((client) => (
                <tr
                  key={client.idClient}
                  className="hover:bg-gray-50 transition-colors duration-150"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-medium">
                        {client.nom.charAt(0)}
                        {client.prenom.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{`${client.nom} ${client.prenom}`}</p>
                        <p className="text-sm text-gray-500">{client.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">{client.telephone}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">{client.identite}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">
                      {client.pointsFidelite} pts
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                        onClick={() => handleViewClient(client)}
                      >
                        <Eye className="w-5 h-5 text-gray-600" />
                      </button>
                      <button
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                        onClick={() => handleEdit(client)}
                      >
                        <Edit3 className="w-5 h-5 text-gray-600" />
                      </button>
                      <button
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                        onClick={() => fetchReservations(client.idClient)}
                      >
                        <Calendar className="w-5 h-5 text-gray-600" />
                      </button>
                      <button
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                        onClick={() => handleDelete(client.idClient)}
                      >
                        <Trash2 className="w-5 h-5 text-red-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Client Details Modal */}
      {selectedClient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                Détails du Client
              </h2>
              <button
                onClick={() => setSelectedClient(null)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-center mb-6">
                <div className="w-20 h-20 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl font-bold">
                  {selectedClient.nom.charAt(0)}
                  {selectedClient.prenom.charAt(0)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <User className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-500">Identité</span>
                  </div>
                  <p className="font-medium text-gray-800">
                    {selectedClient.identite}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-500">
                      Date d'inscription
                    </span>
                  </div>
                  <p className="font-medium text-gray-800">
                    {selectedClient.dateEnregistrement}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium text-gray-800">
                      {selectedClient.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Téléphone</p>
                    <p className="font-medium text-gray-800">
                      {selectedClient.telephone}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Target className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Points de fidélité</p>
                    <p className="font-medium text-gray-800">
                      {selectedClient.pointsFidelite} pts
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <button
                onClick={() => setSelectedClient(null)}
                className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors duration-200 font-medium"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                {isEditing ? "Modifier un Client" : "Ajouter un Client"}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form
              onSubmit={isEditing ? handleUpdate : handleAdd}
              className="space-y-4"
            >
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Identité (Passeport / ID)
                  </label>
                  <input
                    type="text"
                    name="identite"
                    value={form.identite}
                    onChange={handleInputChange}
                    className="w-full p-3 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nom
                    </label>
                    <input
                      type="text"
                      name="nom"
                      value={form.nom}
                      onChange={handleInputChange}
                      className="w-full p-3 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Prénom
                    </label>
                    <input
                      type="text"
                      name="prenom"
                      value={form.prenom}
                      onChange={handleInputChange}
                      className="w-full p-3 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleInputChange}
                    className="w-full p-3 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Téléphone
                  </label>
                  <input
                    type="text"
                    name="telephone"
                    value={form.telephone}
                    onChange={handleInputChange}
                    className="w-full p-3 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Points de fidélité
                  </label>
                  <input
                    type="number"
                    name="pointsFidelite"
                    value={form.pointsFidelite}
                    onChange={handleInputChange}
                    className="w-full p-3 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-blue-500"
                    min="0"
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      idClient: null,
                      nom: "",
                      prenom: "",
                      email: "",
                      telephone: "",
                      identite: "",
                      dateEnregistrement: "",
                      preferences: "",
                      pointsFidelite: 0,
                      nbSejours: 0,
                    });
                    setIsEditing(false);
                    setShowForm(false);
                  }}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors duration-200 font-medium"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="flex-1 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-200 font-medium"
                >
                  {isEditing ? "Modifier" : "Ajouter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reservations Modal */}
      {showReservationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-3xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                Historique des Réservations
              </h2>
              <button
                onClick={() => setShowReservationModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {reservations.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">
                  Aucune réservation trouvée pour ce client.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">
                        Date Début
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">
                        Date Fin
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">
                        Chambre
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">
                        État
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {reservations.map((res) => (
                      <tr key={res.idReservation} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-gray-600">
                          {res.dateDebut}
                        </td>
                        <td className="px-6 py-4 text-gray-600">
                          {res.dateFin}
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-medium text-gray-800">
                            {res.typeChambre}
                          </span>
                          <span className="text-gray-500 ml-2">
                            #{res.numeroChambre}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm font-medium">
                            {res.etatReservation}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientManagement;
