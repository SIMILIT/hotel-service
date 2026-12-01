"use client";

import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Globe, User } from "lucide-react";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0">
              <img
                className="h-12 w-auto"
                src="/logo.png"
                alt="Timoulay Hotel"
              />
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-4">
            <Link
              to="/rooms"
              className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md"
            >
              Chambres
            </Link>
            <Link
              to="/services"
              className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md"
            >
              Services
            </Link>
            <Link
              to="/booking"
              className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md"
            >
              Réservation
            </Link>
            <div className="flex items-center space-x-2 ml-4">
              <button className="flex items-center space-x-1 px-3 py-2 border rounded-md hover:bg-gray-100">
                <Globe className="h-4 w-4" />
                <span>FR</span>
              </button>
              <button className="px-3 py-2 border rounded-md hover:bg-gray-100">
                MAD
              </button>
              <Link
                to="/account"
                className="flex items-center space-x-1 px-3 py-2 border rounded-md hover:bg-gray-100"
              >
                <User className="h-4 w-4" />
                <span>Compte</span>
              </Link>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100"
            >
              {isOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1">
            <Link
              to="/rooms"
              className="block px-3 py-2 rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100"
            >
              Chambres
            </Link>
            <Link
              to="/services"
              className="block px-3 py-2 rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100"
            >
              Services
            </Link>
            <Link
              to="/booking"
              className="block px-3 py-2 rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100"
            >
              Réservation
            </Link>
            <div className="flex flex-col space-y-2 px-3 py-2">
              <button className="flex items-center space-x-1 px-3 py-2 border rounded-md hover:bg-gray-100">
                <Globe className="h-4 w-4" />
                <span>FR</span>
              </button>
              <button className="px-3 py-2 border rounded-md hover:bg-gray-100">
                MAD
              </button>
              <Link
                to="/account"
                className="flex items-center space-x-1 px-3 py-2 border rounded-md hover:bg-gray-100"
              >
                <User className="h-4 w-4" />
                <span>Compte</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
