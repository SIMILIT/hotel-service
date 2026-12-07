import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
  FiDownload,
  FiPrinter,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
} from "react-icons/fi";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable"; // 👈 Import de la fonction

const Invoice = () => {
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState("");

  const fetchInvoice = async () => {
    const bookingId = sessionStorage.getItem("bookingId");
    if (!bookingId) {
      navigate("/reservation");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8003/factures/", {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Erreur réseau");

      const data = await response.json();
      const foundInvoice = data.find((f) => f.idReservation == bookingId);

      if (!foundInvoice) {
        throw new Error(
          "La facture est en cours de génération par RabbitMQ. Veuillez patienter.",
        );
      }

      setInvoice(foundInvoice);
    } catch (error) {
      setError(error.message || "Impossible de charger la facture.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Petit délai pour laisser le temps à RabbitMQ de créer la facture
    setTimeout(fetchInvoice, 1500);
  }, [navigate]);

  const handlePayInvoice = async () => {
    if (!invoice) return;
    setIsPaying(true);

    try {
      // On envoie la requête de paiement au Billing-Service
      const response = await fetch("http://127.0.0.1:8003/paiements/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          id_facture: invoice.id,
          montant: invoice.montant_total,
          methode: "Carte",
          statut: "Réussi",
        }),
      });

      if (response.ok) {
        // On recharge la facture pour voir le statut mis à jour
        fetchInvoice();
      } else {
        alert("Erreur lors du paiement.");
      }
    } catch (error) {
      console.error(error);
      alert("Erreur réseau lors du paiement.");
    } finally {
      setIsPaying(false);
    }
  };

  const generatePDF = () => {
    if (!invoice) return;
    const doc = new jsPDF();

    // En-tête
    doc.setFontSize(20);
    doc.text("Hôtel de Luxe", 105, 20, { align: "center" });
    doc.setFontSize(10);
    doc.text("123 Avenue du Luxe, 75008 Paris", 105, 28, { align: "center" });
    doc.text("Tel: +33 (0)1 23 45 67 89", 105, 33, { align: "center" });

    doc.line(20, 40, 190, 40);

    doc.setFontSize(16);
    doc.text(`FACTURE N° ${invoice.id}`, 20, 50);
    doc.setFontSize(10);
    doc.text(
      `Date: ${format(new Date(invoice.date_facture), "dd/MM/yyyy")}`,
      20,
      60,
    );
    doc.text(`Statut: ${invoice.statut}`, 20, 65);

    doc.setFontSize(12);
    doc.text("Informations client", 140, 50);
    doc.setFontSize(10);
    doc.text(`${invoice.client_nom_complet}`, 140, 60);
    doc.text(`${invoice.client_email}`, 140, 65);
    doc.text(`${invoice.client_telephone}`, 140, 70);

    doc.setFontSize(12);
    doc.text("Détails de la réservation", 20, 80);
    doc.setFontSize(10);
    doc.text(
      `Chambre: ${invoice.typeChambre} (#${invoice.numeroChambre})`,
      20,
      90,
    );
    doc.text(
      `Arrivée: ${format(new Date(invoice.dateDebut), "dd/MM/yyyy")}`,
      20,
      95,
    );
    doc.text(
      `Départ: ${format(new Date(invoice.dateFin), "dd/MM/yyyy")}`,
      20,
      100,
    );

    // Tableau
    const tableColumn = ["Description", "Total"];
    const tableRows = [["Séjour + Services", `${invoice.montant_total} MAD`]];

    autoTable(doc, {
      startY: 110,
      head: [tableColumn],
      body: tableRows,
      theme: "grid",
      headStyles: { fillColor: [41, 128, 185], textColor: 255 },
    });

    let finalY = doc.lastAutoTable.finalY + 15;
    doc.setFontSize(12);
    doc.text(`Total à payer: ${invoice.montant_total} MAD`, 150, finalY);

    doc.save(`facture_${invoice.id}.pdf`);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Génération de la facture en cours...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md flex items-center">
          <FiClock className="mr-2" /> {error}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="container mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-8 max-w-4xl mx-auto">
          {/* En-tête */}
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 border-b pb-6">
            <div>
              <h1 className="text-3xl font-bold">Facture</h1>
              <p className="text-gray-600">#{invoice.id}</p>
            </div>
            <div className="mt-4 md:mt-0 flex space-x-2">
              <button
                onClick={generatePDF}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center"
              >
                <FiDownload className="mr-2" /> Télécharger
              </button>
              <button
                onClick={() => window.print()}
                className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 flex items-center"
              >
                <FiPrinter className="mr-2" /> Imprimer
              </button>
            </div>
          </div>

          {/* Statut */}
          <div
            className={`mb-8 p-4 rounded-md flex items-center font-medium ${invoice.statut === "Payée" ? "bg-green-50 text-green-700" : "bg-yellow-50 text-yellow-700"}`}
          >
            {invoice.statut === "Payée" ? (
              <FiCheckCircle className="mr-2" />
            ) : (
              <FiClock className="mr-2" />
            )}
            {invoice.statut === "Payée"
              ? "Paiement effectué"
              : "En attente de paiement à l'arrivée"}
          </div>

          {/* Informations de l'hôtel et du client */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <h2 className="text-lg font-semibold mb-2">Hôtel de Luxe</h2>
              <p className="text-gray-600">123 Avenue du Luxe</p>
              <p className="text-gray-600">75008 Paris</p>
              <p className="text-gray-600">Tel: +33 (0)1 23 45 67 89</p>
            </div>
            <div>
              <h2 className="text-lg font-semibold mb-2">Facturé à</h2>
              <p className="text-gray-600">{invoice.client_nom_complet}</p>
              <p className="text-gray-600">{invoice.client_email}</p>
              <p className="text-gray-600">{invoice.client_telephone}</p>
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
                <p>
                  {invoice.typeChambre} (#{invoice.numeroChambre})
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Arrivée</p>
                <p>
                  {format(new Date(invoice.dateDebut), "EEEE d MMMM yyyy", {
                    locale: fr,
                  })}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Départ</p>
                <p>
                  {format(new Date(invoice.dateFin), "EEEE d MMMM yyyy", {
                    locale: fr,
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Tableau des prestations */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold mb-4">
              Détails des prestations
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-100 text-gray-700">
                    <th className="py-2 px-4">Description</th>
                    <th className="py-2 px-4 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="py-3 px-4">Séjour + Services</td>
                    <td className="py-3 px-4 text-right">
                      {invoice.montant_total} MAD
                    </td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr>
                    <td
                      colSpan="1"
                      className="py-3 px-4 text-right font-semibold"
                    >
                      Total
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-lg text-blue-600">
                      {invoice.montant_total} MAD
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="text-center border-t border-gray-200 pt-8 mt-8 text-gray-600">
            <p>Merci d'avoir choisi l'Hôtel de Luxe pour votre séjour.</p>
            <p>Nous espérons vous revoir bientôt !</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Invoice;
