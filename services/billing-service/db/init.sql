-- Base de données : billing_db
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

-- --------------------------------------------------------
-- Table `facture`
-- Note : Les FOREIGN KEY vers client et reservation sont retirées.
-- --------------------------------------------------------
CREATE TABLE `facture` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `idClient` int(11) DEFAULT NULL,
  `idReservation` int(11) DEFAULT NULL,
  `montant_total` decimal(10,2) DEFAULT NULL,
  `date_facture` datetime DEFAULT CURRENT_TIMESTAMP,
  `statut` enum('En attente','Payée','Annulée') DEFAULT 'En attente',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `facture` (`id`, `idClient`, `idReservation`, `montant_total`, `date_facture`, `statut`) VALUES
(52, 1, 136, 220.00, '2025-02-20 15:49:57', 'Payée'),
(64, 1, 166, 370.00, '2025-03-04 12:09:09', 'Payée'),
(65, 41, 167, 300.00, '2025-03-04 15:24:06', 'Payée'),
(66, 42, 168, 350.00, '2025-03-12 10:28:08', 'Payée'),
(67, 1, 136, 220.00, '2025-03-29 21:55:59', 'Payée'),
(68, 7, 169, 490.00, '2025-03-29 23:53:02', 'Payée');

-- --------------------------------------------------------
-- Table `paiement`
-- --------------------------------------------------------
CREATE TABLE `paiement` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `id_facture` int(11) DEFAULT NULL,
  `montant` decimal(10,2) DEFAULT NULL,
  `methode` enum('Carte','Espèces','PayPal') DEFAULT NULL,
  `date_paiement` datetime DEFAULT CURRENT_TIMESTAMP,
  `statut` enum('Réussi','Échoué','En attente') DEFAULT 'En attente',
  PRIMARY KEY (`id`),
  CONSTRAINT `paiement_ibfk_1` FOREIGN KEY (`id_facture`) REFERENCES `facture` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `paiement` (`id`, `id_facture`, `montant`, `methode`, `date_paiement`, `statut`) VALUES
(42, 52, 220.00, 'Carte', '2025-02-20 15:50:05', 'Réussi'),
(50, 64, 370.00, 'Carte', '2025-03-04 12:09:09', 'Réussi'),
(51, 65, 300.00, 'Carte', '2025-03-04 15:24:06', 'Réussi'),
(52, 66, 350.00, 'Carte', '2025-03-12 10:28:08', 'Réussi'),
(54, 67, 220.00, 'Carte', '2025-03-30 00:02:47', 'Réussi');

-- --------------------------------------------------------
-- Table `rapport`
-- Note : La FOREIGN KEY vers utilisateur est retirée.
-- --------------------------------------------------------
CREATE TABLE `rapport` (
  `idRapport` int(11) NOT NULL AUTO_INCREMENT,
  `typeRapport` varchar(50) NOT NULL,
  `contenu` text DEFAULT NULL,
  `idUtilisateur` int(11) NOT NULL,
  PRIMARY KEY (`idRapport`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

COMMIT;