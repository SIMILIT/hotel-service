import { motion } from "framer-motion";
import { Star, Users, Wifi, Coffee, Lock, Tv, Bath, Phone } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";

const roomCategories = [
  {
    id: 1,
    name: "Chambre Classique",
    description: "Une élégance intemporelle avec tout le confort moderne",
    price: 2500,
    size: "35m²",
    image:
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80",
    amenities: [
      { icon: <Wifi />, name: "Wi-Fi Haut Débit" },
      { icon: <Coffee />, name: "Machine Nespresso" },
      { icon: <Lock />, name: "Coffre-fort" },
      { icon: <Tv />, name: "TV 4K" },
    ],
  },
  {
    id: 2,
    name: "Suite Junior",
    description: "Un espace généreux avec salon séparé et vue privilégiée",
    price: 4500,
    size: "55m²",
    image:
      "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80",
    amenities: [
      { icon: <Wifi />, name: "Wi-Fi Haut Débit" },
      { icon: <Bath />, name: "Balnéothérapie" },
      { icon: <Coffee />, name: "Machine Nespresso" },
      { icon: <Phone />, name: "Ligne Directe" },
    ],
  },
  {
    id: 3,
    name: "Suite Présidentielle",
    description: "Le summum du luxe avec service de majordome 24/7",
    price: 12000,
    size: "120m²",
    image:
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80",
    amenities: [
      { icon: <Users />, name: "Service Majordome" },
      { icon: <Bath />, name: "Jacuzzi Privé" },
      { icon: <Coffee />, name: "Bar Privé" },
      { icon: <Lock />, name: "Sécurité Privée" },
    ],
  },
];

const Rooms = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Hero Section */}
      <div className="relative pt-20">
        <div className="h-[40vh] bg-gradient-to-r from-blue-900 to-blue-800 flex items-center justify-center">
          <div className="text-center text-white">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-4xl md:text-5xl font-bold mb-4"
            >
              Nos Chambres & Suites
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="text-xl text-blue-100"
            >
              Découvrez nos espaces de vie exceptionnels
            </motion.p>
          </div>
        </div>
      </div>

      {/* Catégories de Chambres */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 gap-12">
          {roomCategories.map((category, index) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: index * 0.2 }}
              className="bg-white rounded-2xl overflow-hidden shadow-lg"
            >
              <div className="flex flex-col lg:flex-row">
                <div className="lg:w-1/2 relative overflow-hidden">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-[300px] lg:h-full object-cover transform hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute top-4 right-4 bg-white px-4 py-2 rounded-full">
                    <div className="flex items-center gap-1">
                      <Star className="w-5 h-5 text-yellow-500 fill-current" />
                      <span className="text-gray-800 font-semibold">
                        {category.size}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="lg:w-1/2 p-8 lg:p-12">
                  <h2 className="text-3xl font-bold mb-4">{category.name}</h2>
                  <p className="text-gray-600 text-lg mb-6">
                    {category.description}
                  </p>
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    {category.amenities.map((amenity, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className="text-blue-600">{amenity.icon}</div>
                        <span className="text-gray-700">{amenity.name}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-3xl font-bold text-blue-900">
                        {category.price} MAD
                      </span>
                      <span className="text-gray-500 ml-2">/ nuit</span>
                    </div>
                    <Link to="/Reservation">
                      <button className="bg-blue-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-blue-700 transition-colors">
                        Réserver
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Rooms;
