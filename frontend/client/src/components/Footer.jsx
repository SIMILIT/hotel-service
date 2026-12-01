import {
  Facebook,
  Instagram,
  Twitter,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const Footer = () => {
  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 },
  };

  return (
    <footer className="bg-gray-900 text-gray-300">
      {/* Section principale du footer */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* À propos */}
          <motion.div {...fadeInUp}>
            <h3 className="text-2xl font-semibold text-white mb-6">
              L'Hôtel de Luxe
            </h3>
            <p className="text-gray-400 mb-6 leading-relaxed">
              Une expérience unique de luxe et de raffinement au cœur de la
              ville, où chaque détail est pensé pour votre confort absolu.
            </p>
            <div className="flex space-x-4">
              <a
                href="#"
                className="text-gray-400 hover:text-gold transition-colors duration-300"
              >
                <Facebook className="w-6 h-6" />
              </a>
              <a
                href="#"
                className="text-gray-400 hover:text-gold transition-colors duration-300"
              >
                <Instagram className="w-6 h-6" />
              </a>
              <a
                href="#"
                className="text-gray-400 hover:text-gold transition-colors duration-300"
              >
                <Twitter className="w-6 h-6" />
              </a>
            </div>
          </motion.div>

          {/* Contact */}
          <motion.div {...fadeInUp} className="lg:ml-8">
            <h3 className="text-xl font-semibold text-white mb-6">Contact</h3>
            <ul className="space-y-4">
              <li className="flex items-center space-x-3">
                <MapPin className="w-5 h-5 text-gold" />
                <span>123 Avenue du Luxe, 75008 Paris</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-gold" />
                <span>+33 (0)1 23 45 67 89</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-gold" />
                <span>contact@hoteldeluxe.com</span>
              </li>
            </ul>
          </motion.div>

          {/* Services */}
          <motion.div {...fadeInUp}>
            <h3 className="text-xl font-semibold text-white mb-6">Services</h3>
            <ul className="space-y-3">
              <li>
                <Link
                  to="/rooms"
                  className="hover:text-gold transition-colors duration-300"
                >
                  Chambres & Suites
                </Link>
              </li>
              {[
                "Restaurant Gastronomique",
                "Spa & Bien-être",
                "Salle de Fitness",
                "Événements",
                "Conciergerie",
              ].map((service, index) => (
                <li key={index}>
                  <a
                    href="#"
                    className="hover:text-gold transition-colors duration-300"
                  >
                    {service}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Newsletter */}
          <motion.div {...fadeInUp}>
            <h3 className="text-xl font-semibold text-white mb-6">
              Newsletter
            </h3>
            <p className="text-gray-400 mb-4">
              Inscrivez-vous pour recevoir nos offres exclusives
            </p>
            <form className="space-y-4">
              <div className="relative">
                <input
                  type="email"
                  placeholder="Votre email"
                  className="w-full bg-gray-800 border border-gray-700 rounded-full py-3 px-6 text-white placeholder-gray-500 focus:outline-none focus:border-gold transition-colors duration-300"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-gold text-gray-900 rounded-full py-3 px-6 font-medium hover:bg-opacity-90 transition-all duration-300"
              >
                S'inscrire
              </button>
            </form>
          </motion.div>
        </div>
      </div>

      {/* Barre de copyright */}
      <div className="border-t border-gray-800">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-gray-400">
              &copy; {new Date().getFullYear()} L'Hôtel de Luxe. Tous droits
              réservés.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a
                href="#"
                className="text-sm text-gray-400 hover:text-gold transition-colors duration-300"
              >
                Mentions Légales
              </a>
              <a
                href="#"
                className="text-sm text-gray-400 hover:text-gold transition-colors duration-300"
              >
                Politique de Confidentialité
              </a>
              <a
                href="#"
                className="text-sm text-gray-400 hover:text-gold transition-colors duration-300"
              >
                CGV
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
