import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import axios from "axios";
import {
  Home,
  Bed,
  Calendar,
  User,
  Settings,
  Package,
  LogOut,
  FileText,
  CreditCard,
  TrendingUp,
  Hotel,
} from "lucide-react";

import toast from "react-hot-toast";

// 👇 FONCTION HANDLE LOGOUT CORRIGÉE
const handleLogout = async () => {
  try {
    // 1. Récupérer le token
    const token = localStorage.getItem("token");

    // 2. Appeler la nouvelle API Laravel (Sanctum)
    await axios.post(
      "http://127.0.0.1:8001/api/logout",
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      },
    );

    toast.success("Déconnexion réussie");

    // 3. Nettoyer le stockage local (Token ET User)
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // 4. Rediriger
    setTimeout(() => {
      window.location.href = "/";
    }, 1000);
  } catch (error) {
    console.error("Erreur lors de la déconnexion", error);

    // Même si le serveur est injoignable, on nettoie le client
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    toast.success("Déconnecté");

    setTimeout(() => {
      window.location.href = "/";
    }, 1000);
  }
};

const Sidebar = ({ role }) => {
  const location = useLocation();
  const [isHovered, setIsHovered] = useState(null);

  const adminMenuItems = [
    { path: "/AdminDashboard", label: "Dashboard", icon: <Home size={20} /> },
    { path: "/roomManagement", label: "Chambres", icon: <Bed size={20} /> },
    {
      path: "/ReservationManagement",
      label: "Réservations",
      icon: <Calendar size={20} />,
    },
    { path: "/clientManagement", label: "Clients", icon: <User size={20} /> },
    {
      path: "/ServiceManagement",
      label: "Services",
      icon: <Package size={20} />,
    },
    {
      path: "/Facturation",
      label: "Facturation",
      icon: <FileText size={20} />,
    },
    {
      path: "/PaiementsEffectues",
      label: "Paiements",
      icon: <CreditCard size={20} />,
    },
    {
      path: "/ReportManagement",
      label: "Rapport",
      icon: <TrendingUp size={20} />,
    },
    {
      path: "/UserManagement",
      label: "Paramètres",
      icon: <Settings size={20} />,
    },
  ];

  const receptionistMenuItems = [
    {
      path: "/ReceptionistDashboard",
      label: "Dashboard",
      icon: <Home size={20} />,
    },
    {
      path: "/ReservationManagement",
      label: "Réservations",
      icon: <Calendar size={20} />,
    },
    { path: "/clientManagement", label: "Clients", icon: <User size={20} /> },
    {
      path: "/Facturation",
      label: "Facturation",
      icon: <FileText size={20} />,
    },
  ];

  const logoutItem = {
    label: "Déconnexion",
    icon: <LogOut size={20} />,
    onClick: handleLogout,
  };

  const menuItems =
    role === "Administrateur" ? adminMenuItems : receptionistMenuItems;

  return (
    <div className="h-screen w-72 bg-white fixed flex flex-col shadow-lg">
      {/* Logo Section */}
      <div className="p-6 text-center border-b">
        <div className="flex items-center justify-center gap-3 mb-2">
          <Hotel size={28} className="text-indigo-500" />
          <h1 className="text-2xl font-bold text-gray-800">Gestion Hôtel</h1>
        </div>
        <div className="text-xs text-gray-500 font-medium">
          {role === "Administrateur" ? "Administration" : "Réception"}
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-6 overflow-hidden hover:overflow-y-auto transition-all duration-300">
        <ul className="space-y-1.5">
          {menuItems.map((item, index) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`flex items-center px-4 py-3 rounded-lg transition-all duration-200 group relative ${
                  location.pathname === item.path
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-gray-600 hover:bg-gray-50 hover:text-indigo-600"
                }`}
                onMouseEnter={() => setIsHovered(index)}
                onMouseLeave={() => setIsHovered(null)}
              >
                <span
                  className={`mr-3 transition-transform duration-200 ${
                    isHovered === index ? "scale-110" : ""
                  }`}
                >
                  {item.icon}
                </span>
                <span className="font-medium">{item.label}</span>
                {location.pathname === item.path && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-indigo-500 rounded-r-full" />
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout Section */}
      <div className="px-4 py-4 border-t">
        <button
          className="flex w-full items-center px-4 py-3 rounded-lg text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors duration-200"
          onClick={handleLogout}
        >
          <span className="mr-3">{logoutItem.icon}</span>
          <span className="font-medium">{logoutItem.label}</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
