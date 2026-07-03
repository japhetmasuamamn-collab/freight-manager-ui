import React, { useState, useEffect } from 'react';
import axios from 'axios';
// Ajout de l'icône Users pour la gestion du personnel
import { LogOut, LayoutDashboard, Route, Truck, Search, Calendar, Warehouse, Users } from 'lucide-react';

// Importation de tes composants externes
import BusManagement from './components/admin/BusManagement';
import LignesManagement from './components/admin/LignesManagement';
import VoyagesManagement from './components/admin/VoyagesManagement';
import ConfigurationMagasin from './components/admin/ConfigurationMagasin';
import AgentsManagement from './components/admin/AgentsManagement'; // <-- Nouveau composant à créer
import AdminLignesConfig from './components/admin/AdminLignesConfig';

// Composant interne temporaire Vue Dashboard (Résumé)
const DashboardOverview = () => (
  <div className="p-6 animate-fade-in">
    <h2 className="text-2xl font-black italic uppercase tracking-tighter text-black mb-2">
      Tableau de bord Général
    </h2>
    <p className="text-xs font-bold text-black/60 uppercase tracking-wide max-w-2xl leading-relaxed">
      Bienvenue dans l'espace d'administration de la Direction Générale. 
      Utilisez les onglets ci-dessus pour gérer la flotte, le personnel des agences et les configurations de transport de tout le réseau.
    </p>
  </div>
);

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    numero_plaque: '',
    modele: '',
    capacite_colis_kg: '',
    capacite_passagers: '',
    statut: 'disponible'
  });

  const fetchBuses = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/admin/bus`);
      setBuses(res.data);
    } catch (err) {
      console.error("Erreur lors de la récupération des bus", err);
    }
  };

  useEffect(() => {
    fetchBuses();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/admin/bus`, {
        ...form,
        capacite_colis_kg: form.capacite_colis_kg ? parseFloat(form.capacite_colis_kg) : null,
        capacite_passagers: form.capacite_passagers ? parseInt(form.capacite_passagers, 10) : 0
      });
      
      setForm({ numero_plaque: '', modele: '', capacite_colis_kg: '', capacite_passagers: '', statut: 'disponible' });
      fetchBuses();
      alert("Bus ajouté avec succès !");
    } catch (err) {
      alert(err.response?.data?.detail || "Erreur lors de l'ajout du bus");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_session');
    window.location.reload();
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#25B4C7] via-[#4FD0DD] to-[#1B8B9C] p-4 md:p-6 font-sans text-white">
      
      {/* --- HEADER FLOTTANT TRANSPARENT --- */}
      <header className="w-full flex flex-wrap justify-between items-center mb-8 gap-4 p-4">
        <div className="flex items-center gap-6">
          <div className="bg-[#1B8B9C] text-white p-3 rounded-2xl font-bold italic tracking-tighter shadow-md">
            CC
          </div>
          
          {/* Menu de navigation principale en mode pilules */}
          <nav className="hidden md:flex flex-wrap gap-2 text-sm font-semibold">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={14} /> },
              { id: 'lignes', label: 'Lignes', icon: <Route size={14} /> },
              { id: 'bus', label: 'Bus', icon: <Truck size={14} /> },
              { id: 'voyages', label: 'Voyages', icon: <Calendar size={14} /> },
              { id: 'magasin', label: 'Magasins', icon: <Warehouse size={14} /> },
              { id: 'agents', label: 'Personnel', icon: <Users size={14} /> }, // <-- Nouvel onglet ajouté ici
              { id: 'tarif', label: 'tarif', icon: <Route size={14} /> }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`capitalize py-2 px-5 rounded-full flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'text-white bg-[#1B8B9C] shadow-md font-bold' 
                    : 'text-black/70 hover:text-black hover:bg-black/5'
                }`}
              >
                {tab.icon}
                <span className="text-xs uppercase tracking-wider">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex flex-col items-end mr-2">
            <span className="text-[10px] font-black text-black/90 uppercase italic">Direction Générale</span>
            <span className="text-xs font-bold text-black/60 uppercase">Admin Central</span>
          </div>

          <button 
            onClick={handleLogout}
            className="bg-black/5 p-3 rounded-full border border-black/5 hover:bg-red-500 hover:text-white hover:border-transparent transition-all text-black shadow-sm"
            title="Déconnexion"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* --- ZONE DE TRAVAIL PRINCIPALE --- */}
      <main className="w-full max-w-7xl mx-auto space-y-6 text-black">
        {activeTab === 'dashboard' && <DashboardOverview />}        
        {activeTab === 'lignes' && <LignesManagement />}
        {activeTab === 'voyages' && <VoyagesManagement />}
        {activeTab === 'tarif' && <AdminLignesConfig />}
        
        {activeTab === 'bus' && (
          <div className="animate-fade-in text-white">
            <BusManagement 
              buses={buses} 
              fetchBuses={fetchBuses}
              form={form} 
              setForm={setForm} 
              handleSubmit={handleSubmit} 
              loading={loading} 
            />
          </div>
        )}

        {activeTab === 'magasin' && (
          <div className="animate-fade-in">
            <ConfigurationMagasin />
          </div>
        )}

        {/* Affichage du panneau de gestion des agents */}
        {activeTab === 'agents' && (
          <div className="animate-fade-in">
            <AgentsManagement />
          </div>
        )}
      </main>

    </div>
  );
};

export default AdminDashboard;