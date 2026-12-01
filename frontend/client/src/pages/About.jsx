import { motion } from "framer-motion";
import { Award, Clock, Users, Shield } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";

const About = () => {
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
              À Propos de Notre Hôtel
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="text-xl text-blue-100"
            >
              Découvrez notre histoire et notre engagement envers l'excellence
            </motion.p>
          </div>
        </div>
      </div>

      {/* Notre Histoire */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="lg:w-1/2"
            >
              <h2 className="text-3xl font-bold mb-6">Notre Histoire</h2>
              <div className="w-20 h-1 bg-gold mb-8"></div>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Fondé en 1985, l'Hôtel de Luxe est né de la vision d'un homme
                passionné par l'hospitalité et l'art de vivre à la française. Ce
                qui a commencé comme un petit établissement de charme s'est
                transformé au fil des décennies en une référence de l'hôtellerie
                de luxe.
              </p>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Après une rénovation majeure en 2015, notre établissement a été
                entièrement repensé pour offrir le meilleur du confort moderne
                tout en préservant son caractère historique et son élégance
                intemporelle.
              </p>
              <p className="text-gray-600 leading-relaxed">
                Aujourd'hui, l'Hôtel de Luxe est fier de perpétuer cette
                tradition d'excellence, en offrant à chaque client une
                expérience personnalisée et mémorable, où chaque détail compte.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="lg:w-1/2"
            >
              <img
                src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80"
                alt="Histoire de l'hôtel"
                className="rounded-xl shadow-lg w-full h-auto"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Nos Valeurs */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl font-bold mb-6">Nos Valeurs</h2>
            <div className="w-20 h-1 bg-gold mx-auto mb-8"></div>
            <p className="text-gray-600 max-w-3xl mx-auto">
              Notre philosophie repose sur des valeurs fondamentales qui guident
              chacune de nos actions et décisions.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <Award className="w-12 h-12" />,
                title: "Excellence",
                description:
                  "Nous visons l'excellence dans chaque aspect de notre service, sans compromis.",
              },
              {
                icon: <Users className="w-12 h-12" />,
                title: "Personnalisation",
                description:
                  "Chaque client est unique, et nous adaptons notre service à ses besoins spécifiques.",
              },
              {
                icon: <Shield className="w-12 h-12" />,
                title: "Intégrité",
                description:
                  "Nous agissons avec honnêteté et transparence dans toutes nos interactions.",
              },
              {
                icon: <Clock className="w-12 h-12" />,
                title: "Tradition",
                description:
                  "Nous honorons notre héritage tout en embrassant l'innovation.",
              },
            ].map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-white p-8 rounded-xl shadow-sm text-center"
              >
                <div className="text-gold mb-6 flex justify-center">
                  {value.icon}
                </div>
                <h3 className="text-xl font-semibold mb-4">{value.title}</h3>
                <p className="text-gray-600">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Notre Équipe */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl font-bold mb-6">
              Notre Équipe de Direction
            </h2>
            <div className="w-20 h-1 bg-gold mx-auto mb-8"></div>
            <p className="text-gray-600 max-w-3xl mx-auto">
              Rencontrez les personnes passionnées qui travaillent chaque jour
              pour rendre votre séjour exceptionnel.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                name: "Sophie Dubois",
                position: "Directrice Générale",
                image:
                  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
                description:
                  "Avec plus de 20 ans d'expérience dans l'hôtellerie de luxe, Sophie apporte sa vision et son leadership à notre établissement.",
              },
              {
                name: "Jean-Pierre Martin",
                position: "Chef Exécutif",
                image:
                  "https://images.unsplash.com/photo-1566554273541-37a9ca77b91f?auto=format&fit=crop&w=800&q=80",
                description:
                  "Formé dans les plus grandes maisons, notre chef étoilé Michelin crée des expériences culinaires inoubliables.",
              },
              {
                name: "Marie Laurent",
                position: "Directrice du Spa",
                image:
                  "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=800&q=80",
                description:
                  "Experte en bien-être, Marie a conçu des protocoles de soins exclusifs pour notre établissement.",
              },
            ].map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-gray-50 rounded-xl overflow-hidden shadow-sm"
              >
                <div className="h-64 overflow-hidden">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover transform hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold mb-2">{member.name}</h3>
                  <p className="text-gold mb-4">{member.position}</p>
                  <p className="text-gray-600">{member.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Nos Récompenses */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl font-bold mb-6">Nos Récompenses</h2>
            <div className="w-20 h-1 bg-gold mx-auto mb-8"></div>
            <p className="text-gray-600 max-w-3xl mx-auto">
              La reconnaissance de notre engagement envers l'excellence.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                year: "2023",
                award: "Meilleur Hôtel de Luxe",
                organization: "World Luxury Hotel Awards",
                description:
                  "Reconnaissance internationale de notre service exceptionnel et de nos installations de classe mondiale.",
              },
              {
                year: "2022",
                award: "Excellence Culinaire",
                organization: "Guide Michelin",
                description:
                  "Notre restaurant a obtenu sa deuxième étoile Michelin, célébrant l'innovation et la qualité de notre cuisine.",
              },
              {
                year: "2021",
                award: "Meilleur Spa d'Hôtel",
                organization: "European Spa Awards",
                description:
                  "Notre spa a été reconnu pour ses traitements innovants et son ambiance apaisante.",
              },
              {
                year: "2020",
                award: "Prix de la Durabilité",
                organization: "Green Hotel Association",
                description:
                  "Reconnaissance de nos initiatives écologiques et de notre engagement envers un tourisme responsable.",
              },
            ].map((award, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-white p-8 rounded-xl shadow-sm flex"
              >
                <div className="mr-6">
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-gold font-bold">
                    {award.year}
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">{award.award}</h3>
                  <p className="text-gold mb-4">{award.organization}</p>
                  <p className="text-gray-600">{award.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
