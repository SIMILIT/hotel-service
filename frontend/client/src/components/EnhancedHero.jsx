"use client";
import { motion } from "framer-motion";

const EnhancedHero = () => {
  return (
    <div className="relative h-screen">
      {/* Vidéo de présentation en arrière-plan */}
      <video
        autoPlay
        loop
        muted
        className="absolute top-0 left-0 w-full h-full object-cover"
      >
        <source src="/videos/hotel-presentation.mp4" type="video/mp4" />
        Votre navigateur ne prend pas en charge la balise vidéo.
      </video>

      {/* Superposition pour améliorer la lisibilité du texte */}
      <div className="absolute inset-0 bg-black bg-opacity-50" />

      {/* Contenu */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full text-white">
        <motion.h1
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-5xl font-bold mb-4 text-center"
        >
          Bienvenue à l'Hôtel de Luxe
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="text-xl mb-8 text-center max-w-2xl"
        >
          Découvrez un séjour inoubliable dans un cadre luxueux et paisible au
          cœur de la ville.
        </motion.p>
        <motion.a
          href="/reservation"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1, duration: 0.5 }}
          className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition duration-300"
        >
          Réserver Maintenant
        </motion.a>
      </div>
    </div>
  );
};

export default EnhancedHero;
