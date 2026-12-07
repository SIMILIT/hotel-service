import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { format, addDays, differenceInCalendarDays } from "date-fns"; // 👈 On change le nom de la fonction
import { fr } from "date-fns/locale";
import {
  FiCalendar,
  FiUsers,
  FiSearch,
  FiWifi,
  FiCoffee,
  FiTv,
  FiCheck,
} from "react-icons/fi";

import { FaBed } from "react-icons/fa";

const Reservation = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useState({
    checkInDate: new Date(),
    checkOutDate: addDays(new Date(), 1),
    roomType: "",
    guests: 1,
  });
  const [availableRooms, setAvailableRooms] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSearchParams({ ...searchParams, [name]: value });
  };

  const handleDateChange = (name, date) => {
    setSearchParams({ ...searchParams, [name]: date });

    if (name === "checkInDate" && date >= searchParams.checkOutDate) {
      setSearchParams({
        ...searchParams,
        checkInDate: date,
        checkOutDate: addDays(date, 1),
      });
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // 1. On formate les dates pour l'API Laravel
      const dateDebut = format(searchParams.checkInDate, "yyyy-MM-dd");
      const dateFin = format(searchParams.checkOutDate, "yyyy-MM-dd");

      // 2. On appelle la nouvelle API publique
      const response = await fetch(
        `http://127.0.0.1:8002/api/public/available-rooms?dateDebut=${dateDebut}&dateFin=${dateFin}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erreur lors de la recherche");
      }

      // 3. On adapte la réponse du backend à l'interface React
      const mappedRooms = data.map((room) => ({
        id: room.numeroChambre,
        number: room.numeroChambre,
        type: room.typeChambre,
        capacity: room.capacite,
        price: parseFloat(room.tarif), // Le tarif arrive en string "200.00"
        description: room.caracteristiques || "Belle chambre confortable",
        // On transforme la chaîne "Wifi, TV" en tableau pour l'affichage
        features: room.caracteristiques
          ? room.caracteristiques.split(",").map((f) => f.trim())
          : ["Wifi", "Climatisation"],
        // Image par défaut car la nouvelle API ne gère pas les images
        images: [
          "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80",
        ],
      }));

      // (Optionnel) Filtrer par type de chambre si sélectionné
      const filteredRooms = searchParams.roomType
        ? mappedRooms.filter((r) => r.type === searchParams.roomType)
        : mappedRooms;

      setAvailableRooms(filteredRooms);
      setHasSearched(true);
    } catch (error) {
      console.error("Erreur lors de la recherche de chambres:", error);
      setAvailableRooms([]);
      setError(error.message || "Une erreur est survenue.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectRoom = (room) => {
    // 👇 Utilisez differenceInCalendarDays au lieu de differenceInDays
    const nights = differenceInCalendarDays(
      searchParams.checkOutDate,
      searchParams.checkInDate,
    );

    const reservationData = {
      checkInDate: format(searchParams.checkInDate, "yyyy-MM-dd"),
      checkOutDate: format(searchParams.checkOutDate, "yyyy-MM-dd"),
      guests: searchParams.guests,
      room: room,
      nights: nights,
      totalRoomPrice: room.price * nights,
    };

    sessionStorage.setItem("reservationData", JSON.stringify(reservationData));
    navigate("/reservation/details");
  };

  const roomTypes = [
    { value: "", label: "Tous les types" },
    { value: "Chambre Classique", label: "Chambre Classique" },
    { value: "Suite Junior", label: "Suite Junior" },
    { value: "Suite Présidentielle", label: "Suite Présidentielle" },
  ];

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-center mb-8">
          Réservation de Chambre
        </h1>

        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">
            Rechercher une chambre disponible
          </h2>
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date d'arrivée
                </label>
                <div className="relative">
                  <DatePicker
                    selected={searchParams.checkInDate}
                    onChange={(date) => handleDateChange("checkInDate", date)}
                    minDate={new Date()}
                    dateFormat="dd/MM/yyyy"
                    locale={fr}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 pl-10"
                  />
                  <FiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date de départ
                </label>
                <div className="relative">
                  <DatePicker
                    selected={searchParams.checkOutDate}
                    onChange={(date) => handleDateChange("checkOutDate", date)}
                    minDate={addDays(searchParams.checkInDate, 1)}
                    dateFormat="dd/MM/yyyy"
                    locale={fr}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 pl-10"
                  />
                  <FiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type de chambre
                </label>
                <div className="relative">
                  <select
                    name="roomType"
                    value={searchParams.roomType}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 pl-10"
                  >
                    {roomTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                  <FaBed className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre de personnes
                </label>
                <div className="relative">
                  <select
                    name="guests"
                    value={searchParams.guests}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 pl-10"
                  >
                    {[1, 2, 3, 4, 5, 6].map((num) => (
                      <option key={num} value={num}>
                        {num} {num === 1 ? "personne" : "personnes"}
                      </option>
                    ))}
                  </select>
                  <FiUsers className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-primary-700 transition-colors flex items-center"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center">
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Recherche en cours...
                  </span>
                ) : (
                  <span className="flex items-center">
                    <FiSearch className="mr-2" />
                    Rechercher
                  </span>
                )}
              </button>
            </div>
          </form>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
            {error}
          </div>
        )}

        {hasSearched && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">
              {availableRooms.length > 0
                ? `${availableRooms.length} chambre(s) disponible(s)`
                : "Aucune chambre disponible pour ces critères"}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableRooms.map((room) => (
                <div
                  key={room.id}
                  className="bg-white rounded-lg shadow-md overflow-hidden"
                >
                  <div className="h-48 overflow-hidden">
                    <img
                      src={room.images[0]}
                      alt={room.type}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-semibold mb-2">{room.type}</h3>
                    <p className="text-gray-600 mb-4">
                      {room.description || `Chambre ${room.number}`}
                    </p>

                    <div className="mb-4">
                      <div className="flex items-center mb-1">
                        <FiUsers className="text-primary-500 mr-2" />
                        <span>Capacité: {room.capacity} personnes</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1 mt-2">
                        {room.features.map((feature, index) => (
                          <div
                            key={index}
                            className="flex items-center text-sm text-gray-600"
                          >
                            <FiCheck className="text-green-500 mr-1" />
                            <span>{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <div className="text-lg font-bold text-primary-600">
                        {room.price} MAD{" "}
                        <span className="text-sm font-normal text-gray-500">
                          / nuit
                        </span>
                      </div>
                      <button
                        onClick={() => handleSelectRoom(room)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors"
                      >
                        Sélectionner
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reservation;
