import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { FiCalendar, FiUsers, FiPlus, FiMinus, FiInfo } from "react-icons/fi";

import { FaBed } from "react-icons/fa";

const ReservationDetails = () => {
  const navigate = useNavigate();
  const [reservationData, setReservationData] = useState(null);
  const [services, setServices] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [customerInfo, setCustomerInfo] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    identite: "", // Nouveau champ pour l'identité
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const storedData = sessionStorage.getItem("reservationData");
    if (!storedData) {
      navigate("/reservation");
      return;
    }

    setReservationData(JSON.parse(storedData));

    const fetchServices = async () => {
      try {
        // Nouvelle URL
        const response = await fetch("http://127.0.0.1:8002/api/services", {
          headers: { Accept: "application/json" },
        });
        if (!response.ok)
          throw new Error("Erreur lors du chargement des services");

        const data = await response.json();

        // Mapping des données (idService -> id, tarif -> price)
        const mappedServices = data.map((srv) => ({
          id: srv.idService,
          name: srv.nomService,
          description: srv.description || "",
          price: parseFloat(srv.tarif),
        }));

        setServices(mappedServices);
      } catch (error) {
        console.error("Erreur lors du chargement des services:", error);
        setError("Impossible de charger les services disponibles.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchServices();
  }, [navigate]);

  const handleServiceChange = (service, quantity) => {
    // Vérifier si le service est déjà sélectionné
    const existingIndex = selectedServices.findIndex(
      (s) => s.serviceId === service.id,
    );

    if (existingIndex >= 0) {
      // Mettre à jour la quantité ou supprimer si quantité = 0
      if (quantity <= 0) {
        setSelectedServices(
          selectedServices.filter((s) => s.serviceId !== service.id),
        );
      } else {
        const updatedServices = [...selectedServices];
        updatedServices[existingIndex] = {
          ...updatedServices[existingIndex],
          quantity: quantity,
        };
        setSelectedServices(updatedServices);
      }
    } else if (quantity > 0) {
      // Ajouter un nouveau service
      setSelectedServices([
        ...selectedServices,
        {
          serviceId: service.id,
          name: service.name,
          price: service.price,
          quantity: quantity,
        },
      ]);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCustomerInfo({ ...customerInfo, [name]: value });
  };

  const calculateTotal = () => {
    if (!reservationData) return 0;

    // Prix de la chambre
    let total = reservationData.totalRoomPrice;

    // Ajouter le prix des services
    selectedServices.forEach((service) => {
      total += service.price * service.quantity;
    });

    return total;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !customerInfo.firstName ||
      !customerInfo.lastName ||
      !customerInfo.email ||
      !customerInfo.phone ||
      !customerInfo.identite
    ) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    // Construction du payload EXACT attendu par PublicReservationController
    const apiPayload = {
      numeroChambre: reservationData.room.id, // ou numeroChambre
      dateDebut: reservationData.checkInDate,
      dateFin: reservationData.checkOutDate,
      customerInfo: {
        identite: customerInfo.identite,
        nom: customerInfo.lastName,
        prenom: customerInfo.firstName,
        email: customerInfo.email,
        telephone: customerInfo.phone,
      },
      services: selectedServices.map((s) => ({
        idService: s.serviceId,
        quantite: s.quantity,
      })),
    };

    // On stocke ce payload prêt pour l'API dans le sessionStorage
    sessionStorage.setItem("apiReservationPayload", JSON.stringify(apiPayload));

    // On garde aussi les infos pour l'affichage du récapitulatif (prix, etc.)
    const completeReservationData = {
      ...reservationData,
      selectedServices,
      customerInfo,
      totalPrice: calculateTotal(),
    };
    sessionStorage.setItem(
      "completeReservationData",
      JSON.stringify(completeReservationData),
    );

    // Naviguer vers la page de paiement
    navigate("/reservation/payment");
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!reservationData) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          Aucune réservation en cours. Veuillez sélectionner une chambre.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-center mb-8">
          Détails de la Réservation
        </h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Détails de la chambre et du séjour */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">Détails du séjour</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="flex items-start space-x-3">
                  <FiCalendar className="text-primary-500 mt-1" />
                  <div>
                    <p className="font-medium">Date d'arrivée</p>
                    <p className="text-gray-600">
                      {format(
                        parseISO(reservationData.checkInDate),
                        "EEEE d MMMM yyyy",
                        { locale: fr },
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <FiCalendar className="text-primary-500 mt-1" />
                  <div>
                    <p className="font-medium">Date de départ</p>
                    <p className="text-gray-600">
                      {format(
                        parseISO(reservationData.checkOutDate),
                        "EEEE d MMMM yyyy",
                        { locale: fr },
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <FiUsers className="text-primary-500 mt-1" />
                  <div>
                    <p className="font-medium">Nombre de personnes</p>
                    <p className="text-gray-600">{reservationData.guests}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <FaBed className="text-primary-500 mt-1" />
                  <div>
                    <p className="font-medium">Durée du séjour</p>
                    <p className="text-gray-600">
                      {reservationData.nights} nuit(s)
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-semibold mb-3">Chambre sélectionnée</h3>
                <div className="flex flex-col md:flex-row">
                  <div className="md:w-1/3 mb-4 md:mb-0">
                    <img
                      src={reservationData.room.images[0]}
                      alt={reservationData.room.type}
                      className="w-full h-32 object-cover rounded-md"
                    />
                  </div>
                  <div className="md:w-2/3 md:pl-4">
                    <h4 className="font-medium text-lg">
                      {reservationData.room.type}
                    </h4>
                    <p className="text-gray-600 mb-2">
                      {reservationData.room.description ||
                        `Chambre ${reservationData.room.number}`}
                    </p>
                    <div className="flex items-center mb-1">
                      <FiUsers className="text-primary-500 mr-2" />
                      <span>
                        Capacité: {reservationData.room.capacity} personnes
                      </span>
                    </div>
                    <p className="font-semibold text-primary-600 mt-2">
                      {reservationData.room.price} MAD{" "}
                      <span className="text-sm font-normal text-gray-500">
                        / nuit
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Services supplémentaires */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">
                Services supplémentaires
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {services.map((service) => {
                  const selectedService = selectedServices.find(
                    (s) => s.serviceId === service.id,
                  );
                  const quantity = selectedService
                    ? selectedService.quantity
                    : 0;

                  return (
                    <div
                      key={service.id}
                      className="border rounded-md p-4 flex items-center"
                    >
                      <div className="flex-grow">
                        <h3 className="font-medium">{service.name}</h3>
                        <p className="text-gray-600 text-sm">
                          {service.description}
                        </p>
                        <p className="text-primary-600 font-semibold mt-1">
                          {service.price} MAD
                        </p>
                      </div>
                      <div className="flex items-center">
                        <button
                          type="button"
                          onClick={() =>
                            handleServiceChange(service, quantity - 1)
                          }
                          className="text-gray-500 hover:text-primary-600 p-1"
                          disabled={quantity === 0}
                        >
                          <FiMinus />
                        </button>
                        <span className="w-8 text-center">{quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            handleServiceChange(service, quantity + 1)
                          }
                          className="text-gray-500 hover:text-primary-600 p-1"
                        >
                          <FiPlus />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Informations du client */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">
                Informations personnelles
              </h2>

              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label
                      className="block text-sm font-medium text-gray-700 mb-1"
                      htmlFor="identite"
                    >
                      Identité (Passeport / ID) *
                    </label>
                    <input
                      type="text"
                      id="identite"
                      name="identite"
                      value={customerInfo.identite}
                      onChange={handleInputChange}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                      required
                    />
                  </div>
                  <div>
                    <label
                      className="block text-sm font-medium text-gray-700 mb-1"
                      htmlFor="firstName"
                    >
                      Prénom *
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={customerInfo.firstName}
                      onChange={handleInputChange}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                      required
                    />
                  </div>

                  <div>
                    <label
                      className="block text-sm font-medium text-gray-700 mb-1"
                      htmlFor="lastName"
                    >
                      Nom *
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={customerInfo.lastName}
                      onChange={handleInputChange}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                      required
                    />
                  </div>

                  <div>
                    <label
                      className="block text-sm font-medium text-gray-700 mb-1"
                      htmlFor="email"
                    >
                      Email *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={customerInfo.email}
                      onChange={handleInputChange}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                      required
                    />
                  </div>

                  <div>
                    <label
                      className="block text-sm font-medium text-gray-700 mb-1"
                      htmlFor="phone"
                    >
                      Téléphone *
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={customerInfo.phone}
                      onChange={handleInputChange}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-primary-700 transition-colors"
                  >
                    Continuer vers le paiement
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Récapitulatif de la réservation */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-6">
              <h2 className="text-xl font-semibold mb-4">Récapitulatif</h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">
                    {reservationData.room.type} x {reservationData.nights}{" "}
                    nuit(s)
                  </span>
                  <span>{reservationData.totalRoomPrice} MAD</span>
                </div>

                {selectedServices.map((service) => (
                  <div key={service.serviceId} className="flex justify-between">
                    <span className="text-gray-600">
                      {service.name} x {service.quantity}
                    </span>
                    <span>{service.price * service.quantity} MAD</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-200 pt-3 mb-6">
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span className="text-primary-600">
                    {calculateTotal()} MAD
                  </span>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-md p-3 text-sm text-blue-800 flex items-start">
                <FiInfo className="mt-0.5 mr-2 flex-shrink-0" />
                <p>
                  Le paiement sera effectué à l'étape suivante. Aucun montant ne
                  sera débité avant confirmation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReservationDetails;
