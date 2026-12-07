import React, { useState, useEffect } from "react";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"; // 👈 Importation corrigée
import { Calendar, PieChart, BarChart3, FileDown, Filter } from "lucide-react";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
);

const ReportManagement = () => {
  const [financialData, setFinancialData] = useState([]);
  const [occupationData, setOccupationData] = useState({
    labels: [],
    datasets: [],
  });
  const [serviceUsageData, setServiceUsageData] = useState({
    labels: [],
    datasets: [],
  });
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    serviceType: "",
  });
  const [isLoading, setIsLoading] = useState(true);

  const API_URL = "http://127.0.0.1:8003/rapports";

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        await Promise.all([
          fetchFinancialData(),
          fetchOccupationData(),
          fetchServiceUsageData(),
        ]);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const fetchFinancialData = async () => {
    try {
      const response = await fetch(`${API_URL}/financial`, {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
      const data = await response.json();
      setFinancialData(data);
    } catch (error) {
      console.error("Error fetching financial data:", error);
      setFinancialData([]);
    }
  };

  const fetchOccupationData = async () => {
    try {
      const response = await fetch(`${API_URL}/occupation`, {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
      const data = await response.json();

      setOccupationData({
        labels: data.map((item) => item.typeChambre),
        datasets: [
          {
            label: "Nombre de chambres",
            data: data.map((item) => item.count),
            backgroundColor: ["#4CAF50", "#FF9800", "#2196F3", "#F44336"],
            borderColor: ["#388E3C", "#F57C00", "#1976D2", "#D32F2F"],
            borderWidth: 1,
          },
        ],
      });
    } catch (error) {
      console.error("Error fetching occupation data:", error);
      setOccupationData({ labels: [], datasets: [] });
    }
  };

  const fetchServiceUsageData = async () => {
    try {
      const response = await fetch(`${API_URL}/service-usage`, {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
      const data = await response.json();

      setServiceUsageData({
        labels: data.map((item) => item.nomService),
        datasets: [
          {
            data: data.map((item) => item.count),
            backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0"],
            borderColor: ["#FF4F72", "#2699E6", "#FFC233", "#3AB0B0"],
            borderWidth: 1,
          },
        ],
      });
    } catch (error) {
      console.error("Error fetching service usage data:", error);
      setServiceUsageData({ labels: [], datasets: [] });
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
  };

  // 👇 On génère le PDF directement avec les données déjà affichées (ultra rapide)
  const handleGenerateReport = async () => {
    try {
      setIsLoading(true);

      // On construit l'URL avec les filtres de date
      let url = `${API_URL}/financial`;
      const params = [];
      if (filters.startDate) params.push(`start_date=${filters.startDate}`);
      if (filters.endDate) params.push(`end_date=${filters.endDate}`);
      if (params.length > 0) url += `?${params.join("&")}`;

      // On récupère les données filtrées depuis le backend
      const response = await fetch(url, {
        headers: { Accept: "application/json" },
      });
      const filteredFinancialData = await response.json();

      // Pour l'occupation et les services, on utilise les données déjà chargées
      // (car le Core-Service ne permet pas de filtrer par date facilement)
      generatePDF(
        filteredFinancialData,
        occupationData,
        serviceUsageData,
        filters.startDate,
        filters.endDate,
      );
    } catch (error) {
      console.error("Error generating report:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const generatePDF = (fData, oData, sData, startDate, endDate) => {
    const pdf = new jsPDF("p", "mm", "a4");

    // Titre
    pdf.setFontSize(20);
    pdf.setTextColor(33, 33, 33);
    pdf.text("Rapport Analytique Hôtelier", 20, 20);

    pdf.setFontSize(12);
    pdf.setTextColor(97, 97, 97);
    const dateStr =
      startDate && endDate
        ? `Du ${startDate} au ${endDate}`
        : `Généré le ${new Date().toLocaleDateString()}`;
    pdf.text(dateStr, 20, 30);

    // 1. Tableau Financier
    pdf.setFontSize(16);
    pdf.setTextColor(33, 33, 33);
    pdf.text("Données Financières", 20, 45);

    const financialTableData = fData.map((item) => [
      item.mois,
      `${item.revenus} DH`,
      `${item.depenses} DH`,
      `${item.rentabilite} DH`,
    ]);

    autoTable(pdf, {
      startY: 50,
      head: [["Mois", "Revenus", "Dépenses", "Rentabilité"]],
      body:
        financialTableData.length > 0
          ? financialTableData
          : [["Aucune donnée", "-", "-", "-"]],
      theme: "grid",
      headStyles: { fillColor: [63, 81, 181], textColor: 255, fontSize: 12 },
      styles: { fontSize: 10, cellPadding: 5 },
    });

    let currentY = pdf.lastAutoTable.finalY + 20;

    // 2. Tableau Occupation
    pdf.setFontSize(16);
    pdf.text("Occupation des Chambres", 20, currentY);

    const occTableData = oData.labels.map((label, index) => [
      label,
      `${oData.datasets[0].data[index]} chambres`,
    ]);

    autoTable(pdf, {
      startY: currentY + 5,
      head: [["Type de Chambre", "Nombre"]],
      body: occTableData.length > 0 ? occTableData : [["Aucune donnée", "-"]],
      theme: "grid",
      headStyles: { fillColor: [63, 81, 181], textColor: 255, fontSize: 12 },
      styles: { fontSize: 10, cellPadding: 5 },
    });

    currentY = pdf.lastAutoTable.finalY + 20;

    // 3. Tableau Services
    pdf.setFontSize(16);
    pdf.text("Utilisation des Services", 20, currentY);

    const servTableData = sData.labels.map((label, index) => [
      label,
      `${sData.datasets[0].data[index]} utilisation(s)`,
    ]);

    autoTable(pdf, {
      startY: currentY + 5,
      head: [["Service", "Popularité"]],
      body: servTableData.length > 0 ? servTableData : [["Aucune donnée", "-"]],
      theme: "grid",
      headStyles: { fillColor: [63, 81, 181], textColor: 255, fontSize: 12 },
      styles: { fontSize: 10, cellPadding: 5 },
    });

    pdf.save("rapport_hotel.pdf");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-gray-800 flex items-center gap-3">
            <PieChart className="h-8 w-8 text-blue-500" />
            Dashboard Analytics
          </h1>
          <div className="flex gap-4">
            <button
              onClick={handleGenerateReport}
              disabled={isLoading}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FileDown className="h-5 w-5" />
              {isLoading ? "Génération..." : "Export PDF"}
            </button>
          </div>
        </div>

        {/* Filters Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="h-5 w-5 text-gray-600" />
            <h2 className="text-xl font-semibold text-gray-800">Filtres</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date de début
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="date"
                  name="startDate"
                  value={filters.startDate}
                  onChange={handleFilterChange}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date de fin
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="date"
                  name="endDate"
                  value={filters.endDate}
                  onChange={handleFilterChange}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type de service
              </label>
              <select
                name="serviceType"
                value={filters.serviceType}
                onChange={handleFilterChange}
                className="w-full px-4 py-2 border rounded-lg"
              >
                <option value="">Tous les services</option>
                <option value="spa">Spa</option>
                <option value="restaurant">Restaurant</option>
                <option value="room-service">Room Service</option>
                <option value="activites">Activités</option>
              </select>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <>
            {/* Financial Data Section */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
              <div className="flex items-center gap-2 mb-6">
                <BarChart3 className="h-5 w-5 text-gray-600" />
                <h2 className="text-xl font-semibold text-gray-800">
                  Données Financières
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Mois
                      </th>
                      <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Revenus
                      </th>
                      <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Dépenses
                      </th>
                      <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Rentabilité
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {financialData.map((item, index) => (
                      <tr
                        key={index}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.mois}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600">
                          {item.revenus} DH
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">
                          {item.depenses} DH
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600">
                          {item.rentabilite} DH
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center gap-2 mb-6">
                  <BarChart3 className="h-5 w-5 text-gray-600" />
                  <h2 className="text-xl font-semibold text-gray-800">
                    Occupation des Chambres
                  </h2>
                </div>
                <div className="h-[400px]">
                  <Bar
                    data={occupationData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { position: "bottom" } },
                    }}
                  />
                </div>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center gap-2 mb-6">
                  <PieChart className="h-5 w-5 text-gray-600" />
                  <h2 className="text-xl font-semibold text-gray-800">
                    Utilisation des Services
                  </h2>
                </div>
                <div className="h-[400px]">
                  <Pie
                    data={serviceUsageData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { position: "bottom" } },
                    }}
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ReportManagement;
