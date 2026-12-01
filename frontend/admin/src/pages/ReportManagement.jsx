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
import "jspdf-autotable";
import { Calendar, PieChart, BarChart3, FileDown, Filter } from "lucide-react";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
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
      const response = await fetch(
        "http://localhost/my-react-app/backend/models/Rapport.php?action=financialData"
      );

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const data = await response.json();
      setFinancialData(data);
    } catch (error) {
      console.error("Error fetching financial data:", error);
      setFinancialData([]);
    }
  };

  const fetchOccupationData = async () => {
    try {
      const today = new Date().toISOString().split("T")[0];
      const response = await fetch(
        `http://localhost/my-react-app/backend/models/Rapport.php?action=occupationData&startDate=${today}&endDate=${today}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const data = await response.json();
      const labels = data.map((item) => item.typeChambre);
      const counts = data.map((item) => item.count);

      setOccupationData({
        labels: labels,
        datasets: [
          {
            label: "Occupation (%)",
            data: counts,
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
      const today = new Date().toISOString().split("T")[0];
      const response = await fetch(
        `http://localhost/my-react-app/backend/models/Rapport.php?action=serviceUsageData&startDate=${today}&endDate=${today}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const data = await response.json();
      const labels = data.map((item) => item.nomService);
      const counts = data.map((item) => item.count);

      setServiceUsageData({
        labels: labels,
        datasets: [
          {
            data: counts,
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

  const fetchFilteredFinancialData = async () => {
    try {
      const response = await fetch(
        `http://localhost/my-react-app/backend/models/Rapport.php?action=financialData&startDate=${filters.startDate}&endDate=${filters.endDate}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching filtered financial data:", error);
      return [];
    }
  };

  const fetchFilteredOccupationData = async () => {
    try {
      const response = await fetch(
        `http://localhost/my-react-app/backend/models/Rapport.php?action=occupationData&startDate=${filters.startDate}&endDate=${filters.endDate}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const data = await response.json();
      return {
        labels: data.map((item) => item.typeChambre),
        datasets: [
          {
            label: "Occupation (%)",
            data: data.map((item) => item.count),
            backgroundColor: ["#4CAF50", "#FF9800", "#2196F3", "#F44336"],
            borderColor: ["#388E3C", "#F57C00", "#1976D2", "#D32F2F"],
            borderWidth: 1,
          },
        ],
      };
    } catch (error) {
      console.error("Error fetching filtered occupation data:", error);
      return { labels: [], datasets: [] };
    }
  };

  const fetchFilteredServiceUsageData = async () => {
    try {
      const response = await fetch(
        `http://localhost/my-react-app/backend/models/Rapport.php?action=serviceUsageData&startDate=${filters.startDate}&endDate=${filters.endDate}&serviceType=${filters.serviceType}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const data = await response.json();
      return {
        labels: data.map((item) => item.nomService),
        datasets: [
          {
            data: data.map((item) => item.count),
            backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0"],
            borderColor: ["#FF4F72", "#2699E6", "#FFC233", "#3AB0B0"],
            borderWidth: 1,
          },
        ],
      };
    } catch (error) {
      console.error("Error fetching filtered service usage data:", error);
      return { labels: [], datasets: [] };
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
  };

  const handleGenerateReport = async () => {
    try {
      setIsLoading(true);
      const [
        filteredFinancialData,
        filteredOccupationData,
        filteredServiceUsageData,
      ] = await Promise.all([
        fetchFilteredFinancialData(),
        fetchFilteredOccupationData(),
        fetchFilteredServiceUsageData(),
      ]);

      generatePDF(
        filteredFinancialData,
        filteredOccupationData,
        filteredServiceUsageData
      );
    } catch (error) {
      console.error("Error generating report:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const generatePDF = (
    filteredFinancialData,
    filteredOccupationData,
    filteredServiceUsageData
  ) => {
    const pdf = new jsPDF("p", "mm", "a4");

    // Title and Header
    pdf.setFontSize(20);
    pdf.setTextColor(33, 33, 33);
    pdf.text("Rapport Analytique Hôtelier", 20, 20);

    // Date Range
    pdf.setFontSize(12);
    pdf.setTextColor(97, 97, 97);
    pdf.text(`Période du ${filters.startDate} au ${filters.endDate}`, 20, 30);

    // Financial Data Table
    pdf.setFontSize(16);
    pdf.setTextColor(33, 33, 33);
    pdf.text("Données Financières", 20, 45);

    const financialTableData = filteredFinancialData.map((item) => [
      item.mois,
      `${item.revenus}€`,
      `${item.depenses}€`,
      `${item.rentabilite}€`,
    ]);

    pdf.autoTable({
      startY: 50,
      head: [["Mois", "Revenus", "Dépenses", "Rentabilité"]],
      body: financialTableData,
      theme: "grid",
      headStyles: {
        fillColor: [63, 81, 181],
        textColor: 255,
        fontSize: 12,
      },
      styles: {
        fontSize: 10,
        cellPadding: 5,
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245],
      },
    });

    // Occupation Data
    pdf.setFontSize(16);
    pdf.text("Occupation des Chambres", 20, pdf.autoTable.previous.finalY + 20);

    const occupationTableData = filteredOccupationData.labels.map(
      (label, index) => [
        label,
        `${filteredOccupationData.datasets[0].data[index]}%`,
      ]
    );

    pdf.autoTable({
      startY: pdf.autoTable.previous.finalY + 25,
      head: [["Type de Chambre", "Taux d'Occupation"]],
      body: occupationTableData,
      theme: "grid",
      headStyles: {
        fillColor: [63, 81, 181],
        textColor: 255,
        fontSize: 12,
      },
      styles: {
        fontSize: 10,
        cellPadding: 5,
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245],
      },
    });

    // Service Usage Data
    pdf.setFontSize(16);
    pdf.text(
      "Utilisation des Services",
      20,
      pdf.autoTable.previous.finalY + 20
    );

    const serviceUsageTableData = filteredServiceUsageData.labels.map(
      (label, index) => [
        label,
        `${filteredServiceUsageData.datasets[0].data[index]}%`,
      ]
    );

    pdf.autoTable({
      startY: pdf.autoTable.previous.finalY + 25,
      head: [["Service", "Taux d'Utilisation"]],
      body: serviceUsageTableData,
      theme: "grid",
      headStyles: {
        fillColor: [63, 81, 181],
        textColor: 255,
        fontSize: 12,
      },
      styles: {
        fontSize: 10,
        cellPadding: 5,
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245],
      },
    });

    // Footer
    const pageCount = pdf.internal.getNumberOfPages();
    pdf.setFontSize(10);
    pdf.setTextColor(128, 128, 128);
    for (let i = 1; i <= pageCount; i++) {
      pdf.setPage(i);
      pdf.text(
        `Page ${i} sur ${pageCount}`,
        pdf.internal.pageSize.width / 2,
        pdf.internal.pageSize.height - 10,
        { align: "center" }
      );
    }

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
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Mois
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Revenus
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Dépenses
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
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
                      plugins: {
                        legend: {
                          position: "bottom",
                        },
                      },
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
                      plugins: {
                        legend: {
                          position: "bottom",
                        },
                      },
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
