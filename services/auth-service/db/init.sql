-- Base de données : auth_db
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

-- --------------------------------------------------------
-- Table `utilisateur`
-- --------------------------------------------------------
CREATE TABLE `utilisateur` (
  `idUtilisateur` int(11) NOT NULL AUTO_INCREMENT,
  `nomUtilisateur` varchar(50) NOT NULL,
  `role` varchar(20) NOT NULL,
  `motDePasse` varchar(255) NOT NULL,
  PRIMARY KEY (`idUtilisateur`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `utilisateur` (`idUtilisateur`, `nomUtilisateur`, `role`, `motDePasse`) VALUES
(11, 'admin2', 'Administrateur', '$2y$10$OU6H4C3z4nsXbf4s4uJLLOAOj85LJgtyJxp67Xsws9oWKoSVr6N0i'),
(14, 'recep', 'Réceptionniste', '$2y$10$r6cQPTAN6jttqnP2XrdU1e0yWh5tEJPne9ljEEzvhYIGH7t1FCdp6'),
(15, 'admin', 'Administrateur', '$2y$10$nkoQvtlNuJ8oh7n3Y1wncOq4pqqLnKx60QkiFpjxrsVfostJpA6Xq');

-- --------------------------------------------------------
-- Table `client`
-- --------------------------------------------------------
CREATE TABLE `client` (
  `idClient` int(11) NOT NULL AUTO_INCREMENT,
  `nom` varchar(50) NOT NULL,
  `prenom` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `telephone` varchar(15) DEFAULT NULL,
  `preferences` text DEFAULT NULL,
  `pointsFidelite` int(11) DEFAULT 0,
  `identite` varchar(50) DEFAULT NULL,
  `dateEnregistrement` date DEFAULT (CURRENT_DATE),
  `nbSejours` int(11) DEFAULT 0,
  PRIMARY KEY (`idClient`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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

COMMIT;