import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import {
  FiCreditCard,
  FiDollarSign,
  FiLock,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";

const Payment = () => {
  const navigate = useNavigate();
  const [reservationData, setReservationData] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [cardInfo, setCardInfo] = useState({
    cardNumber: "",
    cardHolder: "",
    expiryDate: "",
    cvv: "",
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [bookingId, setBookingId] = useState(null);

  useEffect(() => {
    // Récupérer les données complètes de réservation du sessionStorage
    const storedData = sessionStorage.getItem("completeReservationData");
    if (!storedData) {
      navigate("/reservation");
      return;
    }

    setReservationData(JSON.parse(storedData));
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCardInfo({ ...cardInfo, [name]: value });
  };

  const handlePaymentMethodChange = (method) => {
    setPaymentMethod(method);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setError("");

    try {
      const apiPayload = {
        numeroChambre: reservationData.room.id,
        dateDebut: reservationData.checkInDate,
        dateFin: reservationData.checkOutDate,
        customerInfo: {
          identite: reservationData.customerInfo.identite,
          nom: reservationData.customerInfo.lastName,
          prenom: reservationData.customerInfo.firstName,
          email: reservationData.customerInfo.email,
          telephone: reservationData.customerInfo.phone,
        },
        services: reservationData.selectedServices.map((service) => ({
          idService: service.serviceId,
          quantite: service.quantity,
        })),
      };

      const response = await fetch(
        "http://127.0.0.1:8002/api/public/reservations",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(apiPayload),
        },
      );

      // 👇 GESTION SPÉCIFIQUE DE L'ERREUR 409 (DOUBLE RÉSERVATION)
      if (response.status === 409) {
        toast.error(
          "Désolé, cette chambre vient d'être réservée par un autre client. Redirection vers la recherche...",
          {
            duration: 4000, // Le message reste 4 secondes
            position: "top-center",
            style: {
              background: "#FEE2E2", // Fond rouge très clair
              color: "#991B1B", // Texte rouge foncé
              border: "1px solid #F87171",
              fontWeight: "500",
              borderRadius: "10px",
              padding: "16px",
              maxWidth: "500px",
            },
            icon: "🚫",
          },
        );

        // On nettoie les données de la réservation en cours
        sessionStorage.removeItem("reservationData");
        sessionStorage.removeItem("completeReservationData");

        // On redirige vers la page de recherche
        setTimeout(() => {
          navigate("/reservation");
        }, 5500);

        return;
      }

      const result = await response.json();

      // Gestion des autres erreurs (500, 422, etc.)
      if (!response.ok) {
        throw new Error(
          result.error || result.message || "Erreur lors de la réservation",
        );
      }

      // ... (Suite du code pour le paiement par carte et le succès) ...

      const newReservationId = result.reservation.idReservation;
      sessionStorage.setItem("bookingId", newReservationId);

      if (paymentMethod === "carte") {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        const facturesRes = await fetch("http://127.0.0.1:8003/factures/", {
          headers: { Accept: "application/json" },
        });
        const factures = await facturesRes.json();
        const myFacture = factures.find(
          (f) => f.idReservation === newReservationId,
        );

        if (myFacture) {
          await fetch("http://127.0.0.1:8003/paiements/", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              id_facture: myFacture.id,
              montant: myFacture.montant_total,
              methode: "Carte",
              statut: "Réussi",
            }),
          });
        }
      }

      setSuccess(true);
      setTimeout(() => {
        navigate("/reservation/invoice");
      }, 3000);
    } catch (error) {
      console.error("Erreur lors du traitement :", error);
      setError(
        error.message || "Une erreur est survenue lors de la réservation.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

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
      <Toaster position="top-center" />
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-center mb-8">Paiement</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6 flex items-center">
            <FiAlertCircle className="mr-2" />
            {error}
          </div>
        )}

        {success ? (
          <div className="bg-green-50 border border-green-200 text-green-700 px-6 py-8 rounded-md mb-6 text-center">
            <FiCheckCircle className="mx-auto h-12 w-12 mb-4" />
            <h2 className="text-2xl font-semibold mb-2">Paiement réussi !</h2>
            <p className="mb-4">
              Votre réservation a été confirmée. Vous allez être redirigé vers
              votre facture.
            </p>
            <div className="animate-pulse">Redirection en cours...</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Formulaire de paiement */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-6">
                  Méthode de paiement
                </h2>

                <div className="flex space-x-4 mb-6">
                  <button
                    type="button"
                    onClick={() => handlePaymentMethodChange("carte")}
                    className={`flex-1 py-3 px-4 rounded-md border ${
                      paymentMethod === "carte"
                        ? "border-primary-500 bg-primary-50 text-primary-700"
                        : "border-gray-300 hover:border-primary-300"
                    } transition-colors flex items-center justify-center`}
                  >
                    <FiCreditCard className="mr-2" />
                    Carte bancaire
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePaymentMethodChange("cash")}
                    className={`flex-1 py-3 px-4 rounded-md border ${
                      paymentMethod === "cash"
                        ? "border-primary-500 bg-primary-50 text-primary-700"
                        : "border-gray-300 hover:border-primary-300"
                    } transition-colors flex items-center justify-center`}
                  >
                    <FiDollarSign className="mr-2" />
                    Paiement à l'arrivée
                  </button>
                </div>

                <form onSubmit={handleSubmit}>
                  {paymentMethod === "carte" && (
                    <div className="space-y-4 mb-6">
                      <div>
                        <label
                          className="block text-sm font-medium text-gray-700 mb-1"
                          htmlFor="cardNumber"
                        >
                          Numéro de carte
                        </label>
                        <input
                          type="text"
                          id="cardNumber"
                          name="cardNumber"
                          value={cardInfo.cardNumber}
                          onChange={handleInputChange}
                          placeholder="1234 5678 9012 3456"
                          className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                          required={paymentMethod === "card"}
                        />
                      </div>

                      <div>
                        <label
                          className="block text-sm font-medium text-gray-700 mb-1"
                          htmlFor="cardHolder"
                        >
                          Titulaire de la carte
                        </label>
                        <input
                          type="text"
                          id="cardHolder"
                          name="cardHolder"
                          value={cardInfo.cardHolder}
                          onChange={handleInputChange}
                          placeholder="NOM Prénom"
                          className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                          required={paymentMethod === "card"}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label
                            className="block text-sm font-medium text-gray-700 mb-1"
                            htmlFor="expiryDate"
                          >
                            Date d'expiration
                          </label>
                          <input
                            type="text"
                            id="expiryDate"
                            name="expiryDate"
                            value={cardInfo.expiryDate}
                            onChange={handleInputChange}
                            placeholder="MM/AA"
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                            required={paymentMethod === "card"}
                          />
                        </div>

                        <div>
                          <label
                            className="block text-sm font-medium text-gray-700 mb-1"
                            htmlFor="cvv"
                          >
                            CVV
                          </label>
                          <input
                            type="text"
                            id="cvv"
                            name="cvv"
                            value={cardInfo.cvv}
                            onChange={handleInputChange}
                            placeholder="123"
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                            required={paymentMethod === "card"}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === "cash" && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 text-sm text-yellow-800 mb-6">
                      <p>
                        Vous avez choisi de payer à votre arrivée à l'hôtel.
                        Veuillez noter que votre réservation ne sera confirmée
                        qu'après validation par notre équipe.
                      </p>
                    </div>
                  )}

                  <div className="flex items-center mb-6">
                    <FiLock className="text-gray-500 mr-2" />
                    <p className="text-sm text-gray-600">
                      Toutes les transactions sont sécurisées et chiffrées.
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-primary-700 transition-colors flex items-center"
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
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
                          Traitement en cours...
                        </span>
                      ) : (
                        <span>
                          Confirmer et payer {reservationData.totalPrice} MAD
                        </span>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Récapitulatif de la réservation */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-6">
                <h2 className="text-xl font-semibold mb-4">Récapitulatif</h2>

                <div className="mb-4">
                  <h3 className="font-medium mb-2">
                    {reservationData.room.type}
                  </h3>
                  <p className="text-gray-600 text-sm mb-1">
                    Du{" "}
                    {new Date(reservationData.checkInDate).toLocaleDateString()}{" "}
                    au{" "}
                    {new Date(
                      reservationData.checkOutDate,
                    ).toLocaleDateString()}
                  </p>
                  <p className="text-gray-600 text-sm">
                    {reservationData.nights} nuit(s), {reservationData.guests}{" "}
                    personne(s)
                  </p>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      {reservationData.room.type} x {reservationData.nights}{" "}
                      nuit(s)
                    </span>
                    <span>{reservationData.totalRoomPrice} MAD</span>
                  </div>

                  {reservationData.selectedServices.map((service) => (
                    <div
                      key={service.serviceId}
                      className="flex justify-between"
                    >
                      <span className="text-gray-600">
                        {service.name} x {service.quantity}
                      </span>
                      <span>{service.price * service.quantity} MAD</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span className="text-primary-600">
                      {reservationData.totalPrice} MAD
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Payment;
