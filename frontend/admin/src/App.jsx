import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
} from "react-router-dom";
import axios from "axios";

import LoginPage from "./pages/LoginPage";
import AdminDashboard from "./pages/AdminDashboard";
import ReceptionistDashboard from "./pages/ReceptionistDashboard";
import RoomManagement from "./pages/RoomManagement";
import ClientManagement from "./pages/ClientManagement";
import ReservationManagement from "./pages/ReservationManagement";
import ServiceManagement from "./pages/ServiceManagement";
import UserManagement from "./pages/UserManagement";
import Sidebar from "./pages/Sidebar";
import LogoutInterface from "./pages/LogoutInterface";
import ReportManagement from "./pages/ReportManagement";
import Facturation from "./pages/Facturation";
import PaiementsEffectues from "./pages/PaiementsEffectues";

const API_URL = "http://127.0.0.1:8001/api/login";

function App() {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  useEffect(() => {
    const checkUserSession = async () => {
      const token = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      if (token && storedUser) {
        setUser(JSON.parse(storedUser));
      }
    };

    checkUserSession();
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginPage setUser={setUser} />} />
        {user ? (
          <Route
            path="/*"
            element={
              <div className="flex">
                <Sidebar role={user.role} /> {/* Passer le rôle au Sidebar */}
                <div className="flex-1 ml-64 p-6">
                  <Routes>
                    {user.role === "Administrateur" && (
                      <>
                        <Route
                          path="/AdminDashboard"
                          element={<AdminDashboard />}
                        />
                        <Route
                          path="/roomManagement"
                          element={<RoomManagement />}
                        />
                        <Route
                          path="/ReservationManagement"
                          element={<ReservationManagement />}
                        />
                        <Route
                          path="/clientManagement"
                          element={<ClientManagement />}
                        />
                        <Route
                          path="/ServiceManagement"
                          element={<ServiceManagement />}
                        />
                        <Route path="/Facturation" element={<Facturation />} />
                        <Route
                          path="/PaiementsEffectues"
                          element={<PaiementsEffectues />}
                        />
                        <Route
                          path="/ReportManagement"
                          element={<ReportManagement />}
                        />
                        <Route
                          path="/UserManagement"
                          element={<UserManagement />}
                        />
                      </>
                    )}
                    {user.role === "Réceptionniste" && (
                      <>
                        <Route
                          path="/ReceptionistDashboard"
                          element={<ReceptionistDashboard />}
                        />
                        <Route
                          path="/ReservationManagement"
                          element={<ReservationManagement />}
                        />
                        <Route
                          path="/clientManagement"
                          element={<ClientManagement />}
                        />
                        <Route path="/Facturation" element={<Facturation />} />
                      </>
                    )}
                    <Route
                      path="/LogoutInterface"
                      element={<LogoutInterface />}
                    />
                  </Routes>
                </div>
              </div>
            }
          />
        ) : (
          <Route path="/*" element={<Navigate to="/" />} />
        )}
      </Routes>
    </Router>
  );
}

export default App;
