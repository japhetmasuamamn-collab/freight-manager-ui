import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Login from './components/auth/Login';
import Dashboard from './Dashboard'; 
import ScannerMobile from './components/ScannerMobile';
import SuiviPublic from './pages/SuiviPublic';

// Importations des dashboards d'administration et de gestion
import AdminDashboard from './AdminDashboard'; 
import AgenceVoyageDashboard from './AgenceVoyageDashboard'; // Nouveau composant pour gérer les voyages

const App = () => {
  const [session, setSession] = useState(JSON.parse(localStorage.getItem('auth_session')));
  const [loading, setLoading] = useState(true);

  // Simulation du chargement initial (Splash Screen)
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 3000); // 2 secondes de loading

    return () => clearTimeout(timer);
  }, []);

  const handleLogin = (data) => {
    setSession(data);
  };

  // ÉCRAN DE CHARGEMENT INITIAL (Style Logiciel)
  if (loading) {
    return (
      <div style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        background: "#111",
        color: "white",
        fontFamily: "sans-serif"
      }}>
        <h1 style={{ fontSize: "2.5rem", marginBottom: "10px", fontWeight: "bold" }}>Classic Coach</h1>
        <p style={{ color: "#aaa", fontSize: "1rem" }}>Chargement du système...</p>
      </div>
    );
  }

  // SI PAS DE SESSION
  if (!session) {
    return (
      <Router>
        <Routes>
          <Route path="/suivi/:code" element={<SuiviPublic />} />
          <Route path="*" element={<Login onLoginSuccess={handleLogin} />} />
        </Routes>
      </Router>
    );
  }

  // SI SESSION EXISTE
  // Extraction des informations essentielles de la session
  const userRole = session.role;
  const idAgence = session.id_agence; // Relie l'agent connecté à son agence spécifique

  return (
    <Router>
      <Routes>
        {/* 1. Si c'est l'ADMINISTRATEUR GÉNÉRAL (Le boss qui gère toutes les agences) */}
        {userRole === 'admin' && (
          <Route path="/" element={<AdminDashboard session={session} />} />
        )}

        {/* 2. Si c'est le GESTIONNAIRE DE VOYAGE d'une agence spécifique (Bus, Billets, Caisse) */}
        {userRole === 'chef_agence' && (
          <Route path="/" element={<AgenceVoyageDashboard session={session} />} />
        )}

        {/* 3. L'interface classique pour les COLIS (Ton Dashboard existant aux nombreuses lignes) */}
        {userRole === 'agent_colis' && (
          <Route path="/" element={<Dashboard session={session} />} />
        )}
        
        {/* Routes communes accessibles une fois connecté */}
        <Route path="/scanner" element={<ScannerMobile />} />
        <Route path="/suivi/:code" element={<SuiviPublic />} />
        
        {/* Redirection automatique si le rôle ne correspond à aucune condition ci-dessus ou si la route n'existe pas */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;