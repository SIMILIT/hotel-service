import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { FiDownload, FiPrinter, FiMail, FiCheckCircle } from "react-icons/fi";
import { jsPDF } from "jspdf";
import "jspdf-autotable";

const Invoice = () => {
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const bookingId = sessionStorage.getItem("bookingId");
    if (!bookingId) {
      navigate("/reservation");
      return;
    }

    const fetchInvoice = async () => {
      try {
        const response = await fetch(
          `http://localhost/client_project/backend/invoice.php?bookingId=${bookingId}`
        );
        const textResponse = await response.text(); // Récupère la réponse brute en texte

        console.log("Réponse brute du serveur:", textResponse); // Affiche la réponse dans la console

        if (!response.ok) {
          throw new Error("Erreur lors du chargement de la facture");
        }

        // Si la réponse est vide ou malformée
        if (textResponse.trim() === "") {
          throw new Error("Aucune donnée reçue du serveur");
        }

        const invoiceData = JSON.parse(textResponse); // Transforme la réponse en JSON
        setInvoice(invoiceData);
      } catch (error) {
        console.error("Erreur lors du chargement de la facture:", error);
        setError("Impossible de charger les détails de la facture.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchInvoice();
  }, [navigate]);

  const generatePDF = () => {
    if (!invoice) return;

    const doc = new jsPDF(); // Initialisez jsPDF

    // En-tête
    doc.setFontSize(20);
    doc.text("Hôtel de Luxe", 105, 20, { align: "center" });

    doc.setFontSize(12);
    doc.text("123 Avenue du Luxe, 75008 Paris", 105, 30, { align: "center" });
    doc.text("Tel: +33 (0)1 23 45 67 89", 105, 35, { align: "center" });
    doc.text("Email: contact@hoteldeluxe.com", 105, 40, { align: "center" });

    // Ligne de séparation
    doc.setLineWidth(0.5);
    doc.line(20, 45, 190, 45);

    // Informations de facture
    doc.setFontSize(16);
    doc.text("FACTURE", 20, 55);

    doc.setFontSize(10);
    doc.text(`N° de facture: ${String(invoice.invoiceNumber)}`, 20, 65);
    doc.text(`Date: ${format(new Date(invoice.date), "dd/MM/yyyy")}`, 20, 70);
    doc.text(`Statut: ${String(invoice.paymentStatus)}`, 20, 75);

    // Informations client
    doc.setFontSize(12);
    doc.text("Informations client", 140, 65);
    doc.setFontSize(10);
    doc.text(
      `${String(invoice.customerInfo.firstName)} ${String(
        invoice.customerInfo.lastName
      )}`,
      140,
      70
    );
    doc.text(`Email: ${String(invoice.customerInfo.email)}`, 140, 75);
    doc.text(`Téléphone: ${String(invoice.customerInfo.phone)}`, 140, 80);

    // Détails de la réservation
    doc.setFontSize(12);
    doc.text("Détails de la réservation", 20, 90);

    doc.setFontSize(10);
    doc.text(`Chambre: ${String(invoice.bookingDetails.roomType)}`, 20, 100);
    doc.text(
      `Arrivée: ${format(
        new Date(invoice.bookingDetails.checkInDate),
        "dd/MM/yyyy"
      )}`,
      20,
      105
    );
    doc.text(
      `Départ: ${format(
        new Date(invoice.bookingDetails.checkOutDate),
        "dd/MM/yyyy"
      )}`,
      20,
      110
    );
    doc.text(
      `Nombre de nuits: ${String(invoice.bookingDetails.nights)}`,
      20,
      115
    );
    doc.text(
      `Nombre de personnes: ${String(invoice.bookingDetails.guests)}`,
      20,
      120
    );

    // Tableau des prestations
    const tableColumn = ["Description", "Prix unitaire", "Quantité", "Total"];
    const tableRows = [];

    // Ajouter la chambre
    tableRows.push([
      String(invoice.bookingDetails.roomType),
      `${String(invoice.bookingDetails.roomPrice)} MAD`,
      String(invoice.bookingDetails.nights),
      `${String(invoice.bookingDetails.roomTotal)} MAD`,
    ]);

    // Ajouter les services
    invoice.bookingDetails.selectedServices.forEach((service) => {
      tableRows.push([
        String(service.name),
        `${String(service.price)} MAD`,
        String(service.quantity),
        `${String(service.price * service.quantity)} MAD`,
      ]);
    });

    // Position initiale du tableau
    let startY = 130;

    // Dessiner l'en-tête du tableau avec fond bleu
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");

    // Couleur de fond bleue
    doc.setFillColor(41, 128, 185); // RGB pour le bleu
    doc.rect(20, startY, 170, 10, "F"); // Dessiner un rectangle rempli (F = fill)

    // Couleur du texte en blanc
    doc.setTextColor(255, 255, 255); // Blanc

    // Écrire les en-têtes du tableau
    doc.text(tableColumn[0], 20, startY + 7); // Description
    doc.text(tableColumn[1], 70, startY + 7); // Prix unitaire
    doc.text(tableColumn[2], 120, startY + 7); // Quantité
    doc.text(tableColumn[3], 160, startY + 7); // Total

    // Réinitialiser la couleur du texte à noir pour le reste du tableau
    doc.setTextColor(0, 0, 0); // Noir

    // Augmenter l'espace entre l'en-tête et les lignes de données
    startY += 5; // Espacement augmenté ici

    // Dessiner les lignes du tableau
    doc.setFont("helvetica", "normal");
    tableRows.forEach((row, index) => {
      startY += 10; // Espacement entre les lignes
      doc.text(String(row[0]), 20, startY); // Description
      doc.text(String(row[1]), 70, startY); // Prix unitaire
      doc.text(String(row[2]), 120, startY); // Quantité
      doc.text(String(row[3]), 160, startY); // Total
    });

    // Total
    startY += 20; // Espacement après le tableau
    doc.setFontSize(12);
    doc.text(
      `Total: ${String(invoice.bookingDetails.totalPrice)} MAD`,
      150,
      startY
    );

    // Pied de page
    startY += 20; // Espacement avant le pied de page
    doc.setFontSize(10);
    doc.text(
      "Merci d'avoir choisi l'Hôtel de Luxe pour votre séjour.",
      105,
      startY,
      { align: "center" }
    );
    doc.text("Nous espérons vous revoir bientôt !", 105, startY + 5, {
      align: "center",
    });

    // Enregistrer le PDF
    doc.save(`facture_${String(invoice.invoiceNumber)}.pdf`);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          {error}
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          Aucune facture disponible.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="container mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-8 max-w-4xl mx-auto">
          {/* En-tête de la facture */}
          <div className="flex flex-col md:flex-row justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold">Facture</h1>
              <p className="text-gray-600">{invoice.invoiceNumber}</p>
            </div>

            <div className="mt-4 md:mt-0">
              <div className="flex space-x-2">
                <button
                  onClick={generatePDF}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors flex items-center"
                >
                  <FiDownload className="mr-2" />
                  Télécharger
                </button>
                <button
                  onClick={() => window.print()}
                  className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors flex items-center"
                >
                  <FiPrinter className="mr-2" />
                  Imprimer
                </button>
                <button className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors flex items-center">
                  <FiMail className="mr-2" />
                  Envoyer
                </button>
              </div>
            </div>
          </div>

          {/* Statut de paiement */}
          <div
            className={`mb-8 p-4 rounded-md ${
              invoice.paymentStatus === "Payée"
                ? "bg-green-50 border border-green-200"
                : "bg-yellow-50 border border-yellow-200"
            }`}
          >
            <div className="flex items-center">
              {invoice.paymentStatus === "Payée" ? (
                <FiCheckCircle className="text-green-500 mr-2" />
              ) : (
                <FiCheckCircle className="text-yellow-500 mr-2" />
              )}
              <span
                className={
                  invoice.paymentStatus === "Payée"
                    ? "text-green-700"
                    : "text-yellow-700"
                }
              >
                {invoice.paymentStatus === "Payée"
                  ? "Paiement effectué"
                  : "En attente de paiement"}
              </span>
            </div>
          </div>

          {/* Informations de l'hôtel et du client */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <h2 className="text-lg font-semibold mb-2">Hôtel de Luxe</h2>
              <p className="text-gray-600">123 Avenue du Luxe</p>
              <p className="text-gray-600">75008 Paris</p>
              <p className="text-gray-600">Tel: +33 (0)1 23 45 67 89</p>
              <p className="text-gray-600">Email: contact@hoteldeluxe.com</p>
            </div>

            <div>
              <h2 className="text-lg font-semibold mb-2">Facturé à</h2>
              <p className="text-gray-600">
                {invoice.customerInfo.firstName} {invoice.customerInfo.lastName}
              </p>
              <p className="text-gray-600">{invoice.customerInfo.email}</p>
              <p className="text-gray-600">{invoice.customerInfo.phone}</p>
            </div>
          </div>

          {/* Détails de la réservation */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold mb-4">
              Détails de la réservation
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-500">Chambre</p>
                <p>{invoice.bookingDetails.roomType}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Arrivée</p>
                <p>
                  {format(
                    new Date(invoice.bookingDetails.checkInDate),
                    "EEEE d MMMM yyyy",
                    { locale: fr }
                  )}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Départ</p>
                <p>
                  {format(
                    new Date(invoice.bookingDetails.checkOutDate),
                    "EEEE d MMMM yyyy",
                    { locale: fr }
                  )}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Nombre de nuits</p>
                <p>{invoice.bookingDetails.nights}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Nombre de personnes</p>
                <p>{invoice.bookingDetails.guests}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Numéro de réservation</p>
                <p>{invoice.bookingDetails.bookingId}</p>
              </div>
            </div>
          </div>

          {/* Tableau des prestations */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold mb-4">
              Détails des prestations
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="py-2 px-4 text-left">Description</th>
                    <th className="py-2 px-4 text-right">Prix unitaire</th>
                    <th className="py-2 px-4 text-right">Quantité</th>
                    <th className="py-2 px-4 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Chambre */}
                  <tr className="border-b">
                    <td className="py-3 px-4">
                      {invoice.bookingDetails.roomType}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {invoice.bookingDetails.roomPrice} MAD
                    </td>
                    <td className="py-3 px-4 text-right">
                      {invoice.bookingDetails.nights}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {invoice.bookingDetails.roomTotal} MAD
                    </td>
                  </tr>

                  {/* Services */}
                  {invoice.bookingDetails.selectedServices.map((service) => (
                    <tr key={service.serviceId} className="border-b">
                      <td className="py-3 px-4">{service.name}</td>
                      <td className="py-3 px-4 text-right">
                        {service.price} MAD
                      </td>
                      <td className="py-3 px-4 text-right">
                        {service.quantity}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {service.price * service.quantity} MAD
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td
                      colSpan="3"
                      className="py-3 px-4 text-right font-semibold"
                    >
                      Total
                    </td>
                    <td className="py-3 px-4 text-right font-semibold">
                      {invoice.bookingDetails.totalPrice} MAD
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Informations de paiement */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold mb-4">
              Informations de paiement
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Méthode de paiement</p>
                <p>{invoice.paymentMethod}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Date de paiement</p>
                <p>
                  {invoice
                    ? format(new Date(invoice.paymentDate), "dd/MM/yyyy")
                    : "En attente"}
                </p>
              </div>
            </div>
          </div>

          {/* Note de remerciement */}
          <div className="text-center border-t border-gray-200 pt-8 mt-8">
            <p className="text-gray-600">
              Merci d'avoir choisi l'Hôtel de Luxe pour votre séjour.
            </p>
            <p className="text-gray-600">Nous espérons vous revoir bientôt !</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Invoice;
