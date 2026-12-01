import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  const isHomePage = location.pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Détermine si le header doit être transparent
  const isTransparent = isHomePage && !isScrolled;

  return (
    <motion.header
      className={`fixed w-full z-50 transition-all duration-300 ${
        isTransparent ? "bg-transparent" : "bg-white shadow-md"
      }`}
      initial={{ opacity: 0, y: -100 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link
            to="/"
            className={`text-2xl font-bold ${
              isTransparent ? "text-white" : "text-gray-800"
            }`}
          >
            Hôtel de Luxe
          </Link>
          <nav>
            <ul className="flex space-x-6">
              <li>
                <Link
                  to="/About"
                  className={`${
                    isTransparent ? "text-white" : "text-gray-800"
                  } hover:text-gray-300`}
                >
                  A propos
                </Link>
              </li>
              <li>
                <Link
                  to="/rooms"
                  className={`${
                    isTransparent ? "text-white" : "text-gray-800"
                  } hover:text-gray-300`}
                >
                  Chambres
                </Link>
              </li>
              <li>
                <Link
                  to="/services"
                  className={`${
                    isTransparent ? "text-white" : "text-gray-800"
                  } hover:text-gray-300`}
                >
                  Services
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className={`${
                    isTransparent ? "text-white" : "text-gray-800"
                  } hover:text-gray-300`}
                >
                  Contact
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </motion.header>
  );
};

export default Header;
