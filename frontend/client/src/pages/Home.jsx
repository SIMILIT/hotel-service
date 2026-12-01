import { motion } from "framer-motion";
import { Star, Users, Utensils, Space as Spa } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import EnhancedHero from "../components/EnhancedHero";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
};

const Home = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <EnhancedHero />

      {/* Section Services */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Nos Services de Luxe
            </h2>
            <div className="w-24 h-1 bg-gold mx-auto mb-6" />
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Découvrez notre sélection de services haut de gamme, conçus pour
              rendre votre séjour exceptionnel.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              {
                icon: <Star className="w-8 h-8" />,
                title: "Suites Élégantes",
                description:
                  "Profitez de nos suites spacieuses avec vue panoramique sur la ville.",
                image: "/images/chambre-luxe.jpg",
              },
              {
                icon: <Utensils className="w-8 h-8" />,
                title: "Gastronomie Étoilée",
                description:
                  "Savourez une cuisine raffinée dans notre restaurant étoilé Michelin.",
                image: "/images/restaurant-gourmet.jpg",
              },
              {
                icon: <Spa className="w-8 h-8" />,
                title: "Spa & Bien-être",
                description:
                  "Détendez-vous dans notre spa de classe mondiale avec des soins personnalisés.",
                image: "/images/spa-luxe.jpg",
              },
            ].map((service, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="group"
              >
                <div className="relative overflow-hidden rounded-xl mb-6">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="w-full h-64 object-cover transform group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-40 group-hover:bg-opacity-30 transition-all duration-300" />
                  <div className="absolute top-4 right-4 bg-white p-3 rounded-full text-gold">
                    {service.icon}
                  </div>
                </div>
                <h3 className="text-2xl font-semibold mb-4">{service.title}</h3>
                <p className="text-gray-600 leading-relaxed">
                  {service.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Section À Propos avec Galerie */}
      <section className="py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="lg:w-1/2"
            >
              <h2 className="text-4xl font-bold mb-6">Découvrez Notre Hôtel</h2>
              <div className="w-24 h-1 bg-gold mb-8" />
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                L'Hôtel de Luxe est un joyau architectural au cœur de la ville,
                offrant une expérience incomparable de confort et d'élégance.
                Avec notre service personnalisé et nos installations de classe
                mondiale, nous nous engageons à faire de votre séjour un moment
                inoubliable.
              </p>
              <div className="flex items-center gap-8">
                <div className="text-center">
                  <div className="text-4xl font-bold text-gold mb-2">50+</div>
                  <div className="text-gray-600">Suites de Luxe</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-gold mb-2">3</div>
                  <div className="text-gray-600">Restaurants Étoilés</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-gold mb-2">24/7</div>
                  <div className="text-gray-600">Service Conciergerie</div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="lg:w-1/2 grid grid-cols-2 gap-4"
            >
              {[
                "/images/hotel-exterieur.jpg",
                "/images/hotel-lobby.jpg",
                "/images/hotel-piscine.jpg",
                "/images/hotel-bar.jpg",
              ].map((image, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="relative overflow-hidden rounded-xl group"
                >
                  <img
                    src={image}
                    alt={`Vue de l'hôtel ${index + 1}`}
                    className="w-full h-48 object-cover transform group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section Témoignages */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-6">
              L'Expérience de Nos Clients
            </h2>
            <div className="w-24 h-1 bg-gold mx-auto" />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {[
              {
                text: "Un séjour exceptionnel ! Le service est impeccable et les installations sont à couper le souffle. Je recommande vivement cet hôtel pour une expérience de luxe inégalée.",
                author: "Sophie Dubois",
                location: "Paris",
              },
              {
                text: "Le restaurant gastronomique est une véritable révélation culinaire. Chaque plat est une œuvre d'art. Le spa est un havre de paix, parfait pour se détendre après une journée de réunions.",
                author: "Marc Lambert",
                location: "Lyon",
              },
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="bg-gray-50 p-8 rounded-2xl"
              >
                <div className="text-gold mb-6">
                  <Star className="w-8 h-8 fill-current" />
                </div>
                <p className="text-lg text-gray-600 italic mb-6 leading-relaxed">
                  "{testimonial.text}"
                </p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                    <Users className="w-6 h-6 text-gray-500" />
                  </div>
                  <div>
                    <p className="font-semibold">{testimonial.author}</p>
                    <p className="text-gray-500">{testimonial.location}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Section Appel à l'Action */}
      <section className="py-24 bg-gradient-to-r from-blue-900 to-blue-700 relative overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-30" />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="container mx-auto px-4 relative z-10 text-center"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Prêt pour une Expérience de Luxe Inoubliable ?
          </h2>
          <p className="text-xl text-blue-100 mb-12 max-w-3xl mx-auto">
            Réservez dès maintenant et profitez de nos offres exclusives pour un
            séjour de rêve.
          </p>
          <motion.a
            href="/reservation"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white text-blue-900 px-10 py-4 rounded-full font-semibold text-lg hover:bg-opacity-90 transition-all duration-300 inline-block"
          >
            Réserver Votre Suite
          </motion.a>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
