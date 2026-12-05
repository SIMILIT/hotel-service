import React, { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Calendar,
  User,
  FileText,
  CreditCard,
  Loader2,
  TrendingUp,
  Hotel,
  DollarSign,
} from "lucide-react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const ReceptionistDashboard = () => {
  const navigate = useNavigate();
  const [reservations, setReservations] = useState([]);
  const [clients, setClients] = useState([]);
  const [stats, setStats] = useState({
    reservationsToday: 0,
    activeClients: 0,
    occupiedRooms: 0,
    dailyRevenue: 0,
  });
  const [reservationChartData, setReservationChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const API_URL = "http://127.0.0.1:8002/api/admin/receptionist";
        const config = { headers: { Accept: "application/json" } };

        const [statsRes, reservationsRes, clientsRes, chartRes] =
          await Promise.all([
            axios.get(`${API_URL}/stats`, config),
            axios.get(`${API_URL}/recent-reservations`, config),
            axios.get(`${API_URL}/recent-clients`, config),
            axios.get(`${API_URL}/reservation-chart`, config),
          ]);

        setStats(statsRes.data);
        setReservations(reservationsRes.data);
        setClients(clientsRes.data);
        setReservationChartData(chartRes.data);
      } catch (error) {
        console.error("Erreur lors de la récupération des données:", error);
        toast.error("Erreur lors du chargement des données");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const StatCard = ({ title, value, icon: Icon, color, description }) => (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className={`h-4 w-4 ${color}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <Toaster position="top-right" />

      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-bold text-gray-800">Tableau de Bord</h1>
          <p className="text-gray-600">
            {new Date().toLocaleDateString("fr-FR", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Réservations Aujourd'hui"
            value={stats.reservationsToday}
            icon={Calendar}
            color="text-blue-500"
            description="Nouvelles réservations"
          />
          <StatCard
            title="Clients Actifs"
            value={stats.activeClients}
            icon={User}
            color="text-green-500"
            description="Clients enregistrés"
          />
          <StatCard
            title="Chambres Occupées"
            value={stats.occupiedRooms}
            icon={Hotel}
            color="text-purple-500"
            description="Taux d'occupation"
          />
          <StatCard
            title="Revenu Quotidien"
            value={`${stats.dailyRevenue} MAD`}
            icon={DollarSign}
            color="text-orange-500"
            description="Généré aujourd'hui"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-500" />
                Réservations par Jour (Cette semaine)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={reservationChartData}>
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    {/* Le backend renvoie 'reservations' sans accent */}
                    <Bar
                      dataKey="reservations"
                      fill="#6366f1"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-blue-500" />
                Clients Récents
              </CardTitle>
              <CardDescription>
                Les 5 derniers clients enregistrés
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {clients.map((client, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 rounded-lg bg-gray-50"
                  >
                    <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <User className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {client.nom} {client.prenom}
                      </p>
                      <p className="text-sm text-gray-500">{client.email}</p>
                    </div>
                  </div>
                ))}
                {clients.length === 0 && (
                  <p className="text-gray-500 text-sm">Aucun client récent.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-500" />
              Réservations Récentes
            </CardTitle>
            <CardDescription>Les 5 dernières réservations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Client</th>
                    <th className="text-left py-3 px-4">Chambre</th>
                    <th className="text-left py-3 px-4">Date</th>
                    <th className="text-left py-3 px-4">État</th>
                  </tr>
                </thead>
                <tbody>
                  {reservations.map((reservation, index) => (
                    <tr key={index} className="border-b last:border-0">
                      <td className="py-3 px-4">{reservation.nom}</td>
                      <td className="py-3 px-4">{reservation.numeroChambre}</td>
                      <td className="py-3 px-4">{reservation.dateDebut}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            reservation.etatReservation === "CONFIRMEE"
                              ? "bg-green-100 text-green-800"
                              : reservation.etatReservation === "EN_ATTENTE"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                          }`}
                        >
                          {reservation.etatReservation}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button
            variant="outline"
            className="flex flex-col items-center gap-2 p-6 h-auto hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200"
            onClick={() => navigate("/ReservationManagement")}
          >
            <Calendar className="h-6 w-6" />
            <span>Gérer les Réservations</span>
          </Button>
          <Button
            variant="outline"
            className="flex flex-col items-center gap-2 p-6 h-auto hover:bg-green-50 hover:text-green-600 hover:border-green-200"
            onClick={() => navigate("/clientManagement")}
          >
            <User className="h-6 w-6" />
            <span>Gérer les Clients</span>
          </Button>
          <Button
            variant="outline"
            className="flex flex-col items-center gap-2 p-6 h-auto hover:bg-purple-50 hover:text-purple-600 hover:border-purple-200"
            onClick={() => navigate("/Facturation")}
          >
            <FileText className="h-6 w-6" />
            <span>Gérer la Facturation</span>
          </Button>
          <Button
            variant="outline"
            className="flex flex-col items-center gap-2 p-6 h-auto hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200"
            onClick={() => navigate("/PaiementsEffectues")}
          >
            <CreditCard className="h-6 w-6" />
            <span>Voir les Paiements</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ReceptionistDashboard;
