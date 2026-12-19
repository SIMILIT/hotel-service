import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Rooms from "./pages/Rooms";
import Services from "./pages/Services";
import Contact from "./pages/contact";
import About from "./pages/About";
import Reservation from "./pages/Reservation";
import Profile from "./pages/Profile";
import ReservationDetails from "./pages/ReservationDetails";
import Payment from "./pages/Payment";
import Invoice from "./pages/Invoice";
import { Toaster } from "react-hot-toast";

function App() {
  return (
    <Router>
      <Toaster position="top-center" />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/services" element={<Services />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/about" element={<About />} />
        <Route path="/Reservation" element={<Reservation />} />
        <Route path="reservation/details" element={<ReservationDetails />} />
        <Route path="/reservation/payment" element={<Payment />} />
        <Route path="/reservation/invoice" element={<Invoice />} />
        <Route path="/account" element={<Profile />} />
      </Routes>
    </Router>
  );
}

export default App;
