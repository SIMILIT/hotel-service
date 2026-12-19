-- Base de données : core_db
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

-- --------------------------------------------------------
-- Table `chambre`
-- --------------------------------------------------------
CREATE TABLE `chambre` (
  `numeroChambre` int(11) NOT NULL,
  `typeChambre` varchar(50) NOT NULL,
  `capacite` int(11) NOT NULL,
  `tarif` decimal(10,2) NOT NULL,
  `caracteristiques` text DEFAULT NULL,
  `disponibilite` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`numeroChambre`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
-- Table `reservation`
-- Note : La clé étrangère vers `client` a été retirée (le client est dans auth_db)
-- --------------------------------------------------------
CREATE TABLE `reservation` (
  `idReservation` int(11) NOT NULL AUTO_INCREMENT,
  `dateDebut` date NOT NULL,
  `dateFin` date NOT NULL,
  `etatReservation` enum('EN_ATTENTE','CONFIRMEE','EN_COURS','TERMINEE','ANNULEE') DEFAULT 'EN_ATTENTE',
  `idClient` int(11) NOT NULL, 
  `numeroChambre` int(11) NOT NULL,
  PRIMARY KEY (`idReservation`),
  KEY `reservation_ibfk_2` (`numeroChambre`),
  CONSTRAINT `reservation_ibfk_2` FOREIGN KEY (`numeroChambre`) REFERENCES `chambre` (`numeroChambre`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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

-- --------------------------------------------------------
-- Table `service`
-- --------------------------------------------------------
CREATE TABLE `service` (
  `idService` int(11) NOT NULL AUTO_INCREMENT,
  `nomService` varchar(50) NOT NULL,
  `description` text DEFAULT NULL,
  `tarif` decimal(10,2) NOT NULL,
  PRIMARY KEY (`idService`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `service` (`idService`, `nomService`, `description`, `tarif`) VALUES
(1, 'Petit Déjeuner Deluxe', 'Petit déjeuner amélioré avec plus d\'options', 20.00),
(2, 'Spa', 'Accès au spa toute la journée', 50.00),
(3, 'Room Service', 'Repas servis en chambre', 20.00);

-- --------------------------------------------------------
-- Table `service_reservation`
-- --------------------------------------------------------
CREATE TABLE `service_reservation` (
  `idServiceReservation` int(11) NOT NULL AUTO_INCREMENT,
  `idService` int(11) NOT NULL,
  `idReservation` int(11) NOT NULL,
  `quantite` int(11) DEFAULT 1,
  `montantTotal` decimal(10,2) NOT NULL,
  `dateService` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idServiceReservation`),
  CONSTRAINT `service_reservation_ibfk_1` FOREIGN KEY (`idService`) REFERENCES `service` (`idService`) ON DELETE CASCADE,
  CONSTRAINT `service_reservation_ibfk_2` FOREIGN KEY (`idReservation`) REFERENCES `reservation` (`idReservation`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `service_reservation` (`idServiceReservation`, `idService`, `idReservation`, `quantite`, `montantTotal`, `dateService`) VALUES
(42, 1, 152, 1, 20.00, '2025-02-17 22:25:03'),
(43, 2, 151, 1, 50.00, '2025-02-17 22:28:54'),
(44, 1, 136, 1, 20.00, '2025-02-17 22:46:17'),
(46, 1, 153, 1, 20.00, '2025-02-20 15:30:36'),
(57, 3, 166, 1, 20.00, '2025-03-04 12:09:09'),
(59, 1, 169, 1, 20.00, '2025-03-29 23:52:46'),
(60, 2, 169, 1, 50.00, '2025-03-29 23:52:49'),
(61, 3, 169, 1, 20.00, '2025-03-29 23:52:53');

COMMIT;