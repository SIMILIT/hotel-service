import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity,
  TrendingUp,
  Users,
  BedDouble,
  LayoutDashboard,
  ChevronRight,
} from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    tauxOccupation: 75,
    revenuQuotidien: 5200,
    revenuMensuel: 156000,
    chambresDisponibles: 12,
  });
  const [recentReservations, setRecentReservations] = useState([
    {
      nom: "John Doe",
      numeroChambre: "101",
      dateDebut: "2024-03-20",
      etatReservation: "Confirmée",
      email: "john@example.com",
    },
    {
      nom: "Jane Smith",
      numeroChambre: "205",
      dateDebut: "2024-03-21",
      etatReservation: "En attente",
      email: "jane@example.com",
    },
    {
      nom: "Robert Brown",
      numeroChambre: "304",
      dateDebut: "2024-03-22",
      etatReservation: "Confirmée",
      email: "robert@example.com",
    },
  ]);
  const [reservationStats, setReservationStats] = useState([]);
  const [revenueStats, setRevenueStats] = useState([]);

  const fetchStats = async () => {
    try {
      const response = await fetch(
        "http://localhost/my-react-app/backend/models/admindashboard.php?action=getStats"
      );
      const data = await response.json();
      setStats({
        tauxOccupation: data.taux_occupation || 0,
        revenuQuotidien: data.revenu_quotidien || 0,
        revenuMensuel: data.revenu_mensuel || 0,
        chambresDisponibles: data.chambres_disponibles || 0,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const fetchRecentReservations = async () => {
    try {
      const response = await fetch(
        "http://localhost/my-react-app/backend/models/admindashboard.php?action=getRecentReservations"
      );
      const data = await response.json();
      setRecentReservations(data);
    } catch (error) {
      console.error("Error fetching recent reservations:", error);
    }
  };

  const fetchReservationStats = async () => {
    try {
      const response = await fetch(
        "http://localhost/my-react-app/backend/models/admindashboard.php?action=getReservationStats"
      );
      const data = await response.json();
      setReservationStats(data);
    } catch (error) {
      console.error("Error fetching reservation stats:", error);
    }
  };

  const fetchRevenueStats = async () => {
    try {
      const response = await fetch(
        "http://localhost/my-react-app/backend/models/admindashboard.php?action=getRevenueStats"
      );
      const data = await response.json();
      setRevenueStats(data);
    } catch (error) {
      console.error("Error fetching revenue stats:", error);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchRecentReservations();
    fetchReservationStats();
    fetchRevenueStats();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* Header with improved styling */}
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-200">
          <LayoutDashboard className="w-8 h-8 text-white" />
        </div>
        <div>
          <motion.h1
            className="text-3xl font-bold text-gray-900 flex items-center gap-2"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            Tableau de bord
            <ChevronRight className="w-6 h-6 text-gray-400" />
          </motion.h1>
          <p className="text-gray-500 mt-1">Aperçu de la gestion hôtelière</p>
        </div>
      </div>

      {/* Stats Grid with uniform height */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Taux d'occupation */}
        <motion.div
          {...fadeInUp}
          transition={{ delay: 0.1 }}
          className="h-[180px]"
        >
          <div className="h-full bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-shadow duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-600 text-sm font-medium">
                Taux d'occupation
              </h3>
              <div className="p-2 bg-purple-100 rounded-lg">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-gray-900">
                {stats.tauxOccupation}%
              </div>
              <div className="flex items-center text-sm text-green-600">
                <TrendingUp className="w-4 h-4 mr-1" />
                <span>+12% ce mois</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-purple-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${stats.tauxOccupation}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Revenu quotidien */}
        <motion.div
          {...fadeInUp}
          transition={{ delay: 0.2 }}
          className="h-[180px]"
        >
          <div className="h-full bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-shadow duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-600 text-sm font-medium">
                Revenu quotidien
              </h3>
              <div className="p-2 bg-blue-100 rounded-lg">
                <Activity className="w-5 h-5 text-blue-600" />
              </div>
            </div>
            <div className="space-y-2">
              <motion.div
                className="text-3xl font-bold text-gray-900"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                {stats.revenuQuotidien} MAD
              </motion.div>
              <div className="flex items-center text-sm text-green-600">
                <TrendingUp className="w-4 h-4 mr-1" />
                <span>+8.5% aujourd'hui</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Revenu mensuel */}
        <motion.div
          {...fadeInUp}
          transition={{ delay: 0.3 }}
          className="h-[180px]"
        >
          <div className="h-full bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-shadow duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-600 text-sm font-medium">
                Revenu mensuel
              </h3>
              <div className="p-2 bg-green-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
            </div>
            <div className="space-y-2">
              <motion.div
                className="text-3xl font-bold text-gray-900"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                {stats.revenuMensuel} MAD
              </motion.div>
              <div className="flex items-center text-sm text-green-600">
                <TrendingUp className="w-4 h-4 mr-1" />
                <span>+12.3% ce mois</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Chambres disponibles */}
        <motion.div
          {...fadeInUp}
          transition={{ delay: 0.4 }}
          className="h-[180px]"
        >
          <div className="h-full bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-shadow duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-600 text-sm font-medium">
                Chambres disponibles
              </h3>
              <div className="p-2 bg-orange-100 rounded-lg">
                <BedDouble className="w-5 h-5 text-orange-600" />
              </div>
            </div>
            <div className="space-y-2">
              <motion.div
                className="text-3xl font-bold text-gray-900"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.5 }}
              >
                {stats.chambresDisponibles}
              </motion.div>
              <div className="text-sm text-gray-600">Chambres prêtes</div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">
              Statistiques des réservations
            </h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reservationStats}>
                  <defs>
                    <linearGradient
                      id="colorRevenue"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                      <stop
                        offset="95%"
                        stopColor="#6366f1"
                        stopOpacity={0.1}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="date"
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(255, 255, 255, 0.9)",
                      border: "none",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="url(#colorRevenue)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
        >
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">
              Évolution des revenus
            </h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueStats}>
                  <defs>
                    <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                      <stop
                        offset="95%"
                        stopColor="#6366f1"
                        stopOpacity={0.1}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="date"
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(255, 255, 255, 0.9)",
                      border: "none",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#6366f1"
                    strokeWidth={2}
                    dot={{ fill: "#6366f1" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Recent Reservations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
      >
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900">
                Réservations récentes
              </h3>
              <p className="text-gray-500 mt-1">
                Les dernières réservations effectuées
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left p-4 font-medium text-gray-600">
                    Client
                  </th>
                  <th className="text-left p-4 font-medium text-gray-600">
                    Chambre
                  </th>
                  <th className="text-left p-4 font-medium text-gray-600">
                    Date
                  </th>
                  <th className="text-left p-4 font-medium text-gray-600">
                    État
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentReservations.map((reservation, index) => (
                  <motion.tr
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center font-medium">
                          {reservation.nom?.[0]}
                        </div>
                        <div className="ml-3">
                          <div className="font-medium text-gray-900">
                            {reservation.nom}
                          </div>
                          <div className="text-sm text-gray-500">
                            {reservation.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                        {reservation.numeroChambre}
                      </span>
                    </td>
                    <td className="p-4 text-gray-600">
                      {reservation.dateDebut}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          reservation.etatReservation === "Confirmée"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {reservation.etatReservation}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>

      {/* Actions */}
      <motion.div
        className="flex justify-end space-x-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.9 }}
      >
        <Link to="/ReportManagement">
          <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors">
            Voir tous les rapports
          </button>
        </Link>
        <Link to="/ReservationManagement">
          <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
            Nouvelle réservation
          </button>
        </Link>
      </motion.div>
    </div>
  );
};

export default AdminDashboard;
