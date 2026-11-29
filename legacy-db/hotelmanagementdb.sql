-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : dim. 06 avr. 2025 à 22:31
-- Version du serveur : 10.4.32-MariaDB
-- Version de PHP : 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `hotelmanagementdb`
--

-- --------------------------------------------------------

--
-- Structure de la table `chambre`
--

CREATE TABLE `chambre` (
  `numeroChambre` int(11) NOT NULL,
  `typeChambre` varchar(50) NOT NULL,
  `capacite` int(11) NOT NULL,
  `tarif` decimal(10,2) NOT NULL,
  `caracteristiques` text DEFAULT NULL,
  `disponibilite` tinyint(1) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `chambre`
--

INSERT INTO `chambre` (`numeroChambre`, `typeChambre`, `capacite`, `tarif`, `caracteristiques`, `disponibilite`) VALUES
(107, 'simple', 0, 200.00, 'asdada', 1),
(108, 'double', 0, 300.00, 'dadada', 1),
(109, 'simple', 2, 900.00, 'daadad', 1),
(110, 'Suite Junior', 1, 350.00, 'daaddd', 1),
(111, 'Chambre Classique', 2, 500.00, 'DAGHJKL', 1),
(112, 'Appartement', 5, 1000.00, 'dada', 1),
(114, 'simple', 2, 300.00, 'hadhda', 1),
(115, 'hdz', 3, 400.00, 'qjnjq', 1),
(116, 'ndzaj', 1, 600.00, 'dkzdjz', 1),
(120, 'Suite Junior', 1, 300.00, 'hdaidao', 1);

-- --------------------------------------------------------

--
-- Structure de la table `client`
--

CREATE TABLE `client` (
  `idClient` int(11) NOT NULL,
  `nom` varchar(50) NOT NULL,
  `prenom` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `telephone` varchar(15) DEFAULT NULL,
  `preferences` text DEFAULT NULL,
  `pointsFidelite` int(11) DEFAULT 0,
  `identite` varchar(50) DEFAULT NULL,
  `dateEnregistrement` date DEFAULT curdate(),
  `nbSejours` int(11) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `client`
--

INSERT INTO `client` (`idClient`, `nom`, `prenom`, `email`, `telephone`, `preferences`, `pointsFidelite`, `identite`, `dateEnregistrement`, `nbSejours`) VALUES
(1, 'sada', 'Doe', 'john.doe@example.com', '+2126000000012', 'Vue sur mer', 1001, '1441516', NULL, 3),
(7, 'Salah', 'Erroumani', 'safdafafa@gmail.com', '09819823172', NULL, 3, 'P262832832', '2025-02-13', 2),
(32, 'fffhygj', 'hjhjjk', 'vhgjjgg@gguh.com', '1222222222', NULL, NULL, NULL, '2025-02-15', 0),
(33, 'SAAHBAD', 'dajdijda', 'jadadj@gdajadhad.com', '16172621', NULL, NULL, NULL, '2025-02-15', 0),
(36, 'salah eddine', 'deijfezo', 'jcezjkc@jckezjc.com', '082082', NULL, NULL, NULL, '2025-02-17', 2),
(39, 'ERROUMANI ', 'SALAH EDDINE ', 'salaherrou@gmail.com', '076427246281', NULL, 0, NULL, '2025-03-02', 0),
(40, 'ERROUMANI ', 'SALAH EDDINE ', 'Salaherrou@gail.com', '076427246281', NULL, 0, NULL, '2025-03-04', 0),
(41, 'ERROUMANI ', 'SALAH EDDINE ', 'salaherrou@gmail.com', '07668948574', NULL, 0, '1212RTY1UI', '2025-03-04', 1),
(42, 'SALAH EDDINE', 'ERROUMANI', 'Salaherrou@gmail.com', '0766899460', NULL, 0, '1213341', '2025-03-12', 1),
(43, 'SALAH EDDINE ', 'ERROUMANI', 'Salaherrou@gmail.com', '0766899460', NULL, 0, '2873290', '2025-04-02', 0);

-- --------------------------------------------------------

--
-- Structure de la table `facture`
--

CREATE TABLE `facture` (
  `id` int(11) NOT NULL,
  `idClient` int(11) DEFAULT NULL,
  `idReservation` int(11) DEFAULT NULL,
  `montant_total` decimal(10,2) DEFAULT NULL,
  `date_facture` datetime DEFAULT current_timestamp(),
  `statut` enum('En attente','Payée','Annulée') DEFAULT 'En attente'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `facture`
--

INSERT INTO `facture` (`id`, `idClient`, `idReservation`, `montant_total`, `date_facture`, `statut`) VALUES
(52, 1, 136, 220.00, '2025-02-20 15:49:57', 'Payée'),
(64, 1, 166, 370.00, '2025-03-04 12:09:09', 'Payée'),
(65, 41, 167, 300.00, '2025-03-04 15:24:06', 'Payée'),
(66, 42, 168, 350.00, '2025-03-12 10:28:08', 'Payée'),
(67, 1, 136, 220.00, '2025-03-29 21:55:59', 'Payée'),
(68, 7, 169, 490.00, '2025-03-29 23:53:02', 'Payée');

-- --------------------------------------------------------

--
-- Structure de la table `paiement`
--

CREATE TABLE `paiement` (
  `id` int(11) NOT NULL,
  `id_facture` int(11) DEFAULT NULL,
  `montant` decimal(10,2) DEFAULT NULL,
  `methode` enum('Carte','Espèces','PayPal') DEFAULT NULL,
  `date_paiement` datetime DEFAULT current_timestamp(),
  `statut` enum('Réussi','Échoué','En attente') DEFAULT 'En attente'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `paiement`
--

INSERT INTO `paiement` (`id`, `id_facture`, `montant`, `methode`, `date_paiement`, `statut`) VALUES
(42, 52, 220.00, 'Carte', '2025-02-20 15:50:05', 'Réussi'),
(50, 64, 370.00, 'Carte', '2025-03-04 12:09:09', 'Réussi'),
(51, 65, 300.00, 'Carte', '2025-03-04 15:24:06', 'Réussi'),
(52, 66, 350.00, 'Carte', '2025-03-12 10:28:08', 'Réussi'),
(54, 67, 220.00, 'Carte', '2025-03-30 00:02:47', 'Réussi');

-- --------------------------------------------------------

--
-- Structure de la table `rapport`
--

CREATE TABLE `rapport` (
  `idRapport` int(11) NOT NULL,
  `typeRapport` varchar(50) NOT NULL,
  `contenu` text DEFAULT NULL,
  `idUtilisateur` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure de la table `reservation`
--

CREATE TABLE `reservation` (
  `idReservation` int(11) NOT NULL,
  `dateDebut` date NOT NULL,
  `dateFin` date NOT NULL,
  `etatReservation` enum('EN_ATTENTE','CONFIRMEE','EN_COURS','TERMINEE','ANNULEE') DEFAULT 'EN_ATTENTE',
  `idClient` int(11) NOT NULL,
  `numeroChambre` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `reservation`
--

INSERT INTO `reservation` (`idReservation`, `dateDebut`, `dateFin`, `etatReservation`, `idClient`, `numeroChambre`) VALUES
(136, '2025-02-15', '2025-02-16', 'TERMINEE', 1, 107),
(151, '2025-02-17', '2025-02-18', 'CONFIRMEE', 1, 107),
(152, '2025-02-17', '2025-02-19', 'CONFIRMEE', 36, 108),
(153, '2025-02-20', '2025-02-25', 'CONFIRMEE', 36, 107),
(166, '2025-03-04', '2025-03-05', 'CONFIRMEE', 1, 110),
(167, '2025-03-04', '2025-03-05', 'CONFIRMEE', 41, 120),
(168, '2025-03-12', '2025-03-13', 'CONFIRMEE', 42, 110),
(169, '2025-03-29', '2025-03-31', 'CONFIRMEE', 7, 107),
(170, '2025-03-30', '2025-04-01', 'EN_ATTENTE', 7, 109);

--
-- Déclencheurs `reservation`
--
DELIMITER $$
CREATE TRIGGER `maj_nbSejours_apres_delete` AFTER DELETE ON `reservation` FOR EACH ROW BEGIN
    UPDATE Client 
    SET nbSejours = (SELECT COUNT(*) FROM Reservation WHERE idClient = OLD.idClient)
    WHERE idClient = OLD.idClient;
END
$$
DELIMITER ;
DELIMITER $$
CREATE TRIGGER `maj_nbSejours_apres_insert` AFTER INSERT ON `reservation` FOR EACH ROW BEGIN
    UPDATE Client 
    SET nbSejours = (SELECT COUNT(*) FROM Reservation WHERE idClient = NEW.idClient)
    WHERE idClient = NEW.idClient;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Structure de la table `service`
--

CREATE TABLE `service` (
  `idService` int(11) NOT NULL,
  `nomService` varchar(50) NOT NULL,
  `description` text DEFAULT NULL,
  `tarif` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `service`
--

INSERT INTO `service` (`idService`, `nomService`, `description`, `tarif`) VALUES
(1, 'Petit Déjeuner Deluxe', 'Petit déjeuner amélioré avec plus d\'options', 20.00),
(2, 'Spa', 'Accès au spa toute la journée', 50.00),
(3, 'Room Service', 'Repas servis en chambre', 20.00);

-- --------------------------------------------------------

--
-- Structure de la table `service_reservation`
--

CREATE TABLE `service_reservation` (
  `idServiceReservation` int(11) NOT NULL,
  `idService` int(11) NOT NULL,
  `idReservation` int(11) NOT NULL,
  `quantite` int(11) DEFAULT 1,
  `montantTotal` decimal(10,2) NOT NULL,
  `dateService` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `service_reservation`
--

INSERT INTO `service_reservation` (`idServiceReservation`, `idService`, `idReservation`, `quantite`, `montantTotal`, `dateService`) VALUES
(42, 1, 152, 1, 20.00, '2025-02-17 22:25:03'),
(43, 2, 151, 1, 50.00, '2025-02-17 22:28:54'),
(44, 1, 136, 1, 20.00, '2025-02-17 22:46:17'),
(46, 1, 153, 1, 20.00, '2025-02-20 15:30:36'),
(57, 3, 166, 1, 20.00, '2025-03-04 12:09:09'),
(59, 1, 169, 1, 20.00, '2025-03-29 23:52:46'),
(60, 2, 169, 1, 50.00, '2025-03-29 23:52:49'),
(61, 3, 169, 1, 20.00, '2025-03-29 23:52:53');

-- --------------------------------------------------------

--
-- Structure de la table `utilisateur`
--

CREATE TABLE `utilisateur` (
  `idUtilisateur` int(11) NOT NULL,
  `nomUtilisateur` varchar(50) NOT NULL,
  `role` varchar(20) NOT NULL,
  `motDePasse` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `utilisateur`
--

INSERT INTO `utilisateur` (`idUtilisateur`, `nomUtilisateur`, `role`, `motDePasse`) VALUES
(11, 'admin2', 'Administrateur', '$2y$10$OU6H4C3z4nsXbf4s4uJLLOAOj85LJgtyJxp67Xsws9oWKoSVr6N0i'),
(14, 'recep', 'Réceptionniste', '$2y$10$r6cQPTAN6jttqnP2XrdU1e0yWh5tEJPne9ljEEzvhYIGH7t1FCdp6'),
(15, 'admin', 'Administrateur', '$2y$10$nkoQvtlNuJ8oh7n3Y1wncOq4pqqLnKx60QkiFpjxrsVfostJpA6Xq');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `chambre`
--
ALTER TABLE `chambre`
  ADD PRIMARY KEY (`numeroChambre`);

--
-- Index pour la table `client`
--
ALTER TABLE `client`
  ADD PRIMARY KEY (`idClient`);

--
-- Index pour la table `facture`
--
ALTER TABLE `facture`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_client` (`idClient`),
  ADD KEY `id_reservation` (`idReservation`);

--
-- Index pour la table `paiement`
--
ALTER TABLE `paiement`
  ADD PRIMARY KEY (`id`),
  ADD KEY `paiement_ibfk_1` (`id_facture`);

--
-- Index pour la table `rapport`
--
ALTER TABLE `rapport`
  ADD PRIMARY KEY (`idRapport`),
  ADD KEY `idUtilisateur` (`idUtilisateur`);

--
-- Index pour la table `reservation`
--
ALTER TABLE `reservation`
  ADD PRIMARY KEY (`idReservation`),
  ADD KEY `idClient` (`idClient`),
  ADD KEY `reservation_ibfk_2` (`numeroChambre`);

--
-- Index pour la table `service`
--
ALTER TABLE `service`
  ADD PRIMARY KEY (`idService`);

--
-- Index pour la table `service_reservation`
--
ALTER TABLE `service_reservation`
  ADD PRIMARY KEY (`idServiceReservation`),
  ADD KEY `idService` (`idService`),
  ADD KEY `idReservation` (`idReservation`);

--
-- Index pour la table `utilisateur`
--
ALTER TABLE `utilisateur`
  ADD PRIMARY KEY (`idUtilisateur`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `client`
--
ALTER TABLE `client`
  MODIFY `idClient` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=44;

--
-- AUTO_INCREMENT pour la table `facture`
--
ALTER TABLE `facture`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=70;

--
-- AUTO_INCREMENT pour la table `paiement`
--
ALTER TABLE `paiement`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=56;

--
-- AUTO_INCREMENT pour la table `rapport`
--
ALTER TABLE `rapport`
  MODIFY `idRapport` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `reservation`
--
ALTER TABLE `reservation`
  MODIFY `idReservation` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=172;

--
-- AUTO_INCREMENT pour la table `service`
--
ALTER TABLE `service`
  MODIFY `idService` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT pour la table `service_reservation`
--
ALTER TABLE `service_reservation`
  MODIFY `idServiceReservation` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=65;

--
-- AUTO_INCREMENT pour la table `utilisateur`
--
ALTER TABLE `utilisateur`
  MODIFY `idUtilisateur` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `facture`
--
ALTER TABLE `facture`
  ADD CONSTRAINT `facture_ibfk_1` FOREIGN KEY (`idClient`) REFERENCES `client` (`idClient`),
  ADD CONSTRAINT `facture_ibfk_2` FOREIGN KEY (`idReservation`) REFERENCES `reservation` (`idReservation`);

--
-- Contraintes pour la table `paiement`
--
ALTER TABLE `paiement`
  ADD CONSTRAINT `paiement_ibfk_1` FOREIGN KEY (`id_facture`) REFERENCES `facture` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `rapport`
--
ALTER TABLE `rapport`
  ADD CONSTRAINT `rapport_ibfk_1` FOREIGN KEY (`idUtilisateur`) REFERENCES `utilisateur` (`idUtilisateur`);

--
-- Contraintes pour la table `reservation`
--
ALTER TABLE `reservation`
  ADD CONSTRAINT `reservation_ibfk_1` FOREIGN KEY (`idClient`) REFERENCES `client` (`idClient`),
  ADD CONSTRAINT `reservation_ibfk_2` FOREIGN KEY (`numeroChambre`) REFERENCES `chambre` (`numeroChambre`) ON DELETE CASCADE;

--
-- Contraintes pour la table `service_reservation`
--
ALTER TABLE `service_reservation`
  ADD CONSTRAINT `service_reservation_ibfk_1` FOREIGN KEY (`idService`) REFERENCES `service` (`idService`) ON DELETE CASCADE,
  ADD CONSTRAINT `service_reservation_ibfk_2` FOREIGN KEY (`idReservation`) REFERENCES `reservation` (`idReservation`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
