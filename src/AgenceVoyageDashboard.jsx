import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  LogOut, 
  LayoutDashboard, 
  Ticket, 
  CalendarDays, 
  TrendingUp, 
  Users,
  ShieldAlert
} from 'lucide-react';

import GestionVoyagesAgence from './components/voyages/GestionVoyagesAgence';
import GestionPersonnel from './components/personnel/GestionPersonnel'; 
import GuichetVente from './components/billetterie/GuichetVente';
import VueResumeDashboard from './components/voyages/VueResumeDashboard';

const AgenceVoyageDashboard = ({ session, onLogout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // --- ON SÉPARE LES DEUX TABLEAUX ICI ---
  const [voyages, setVoyages] = useState([]); // Pour le Dashboard et GestionVoyagesAgence
  const [voyagesBilletterie, setVoyagesBilletterie] = useState([]); // UNIQUEMENT pour GuichetVente
  
  const [busDisponibles, setBusDisponibles] = useState([]);
  const [lignesDisponibles, setLignesDisponibles] = useState([]);

  const agenceId = session?.agence_id || session?.id_agence;

  const loadAgenceData = async () => {
    if (!agenceId) return;
    
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';

      // 1. Route Opérations (Garde la structure brute d'origine pour GestionVoyagesAgence)
      const resVoyages = await axios.get(`${apiUrl}/agence-operations/voyages?id_agence=${agenceId}`);
      setVoyages(resVoyages.data);
        
      // 2. Route Billetterie (Nouvelle route avec Jointure SQL des prix/devises pour le Guichet)
      const resBilletterie = await axios.get(`${apiUrl}/agence-billetterie/voyages-actifs?id_agence=${agenceId}`);
      setVoyagesBilletterie(resBilletterie.data);

      // 3. Charger uniquement les bus garés physiquement dans cette agence
      const resBus = await axios.get(`${apiUrl}/agence-operations/bus-disponibles?id_agence=${agenceId}`);
      setBusDisponibles(resBus.data);

      // 4. Charger les lignes (itinéraires) dont le départ est cette agence
      const resLignes = await axios.get(`${apiUrl}/admin/lignes`); 
      const lignesFiltrees = resLignes.data.filter(l => l.id_agence_depart === agenceId);
      setLignesDisponibles(lignesFiltrees);

    } catch (err) {
      console.error("Erreur de chargement des données de l'agence:", err);
    }
  };

  useEffect(() => {
    if (agenceId) {
      loadAgenceData();
    }
  }, [session, agenceId]);

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem('auth_session');
      window.location.reload();
    }
  };

  const formatRole = (role) => {
    if (!role) return "Agent";
    return role.replace('_', ' ').toUpperCase();
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#25B4C7] via-[#4FD0DD] to-[#1B8B9C] p-4 md:p-6 font-sans text-white">
      
      {/* --- HEADER FLOTTANT TRANSPARENT --- */}
      <header className="w-full flex flex-wrap justify-between items-center mb-8 gap-4 p-4">
        <div className="flex items-center gap-6">
          <div className="bg-[#1B8B9C] text-white p-3 font-bold italic tracking-tighter shadow-md">
            CC
          </div>
          
          <nav className="flex flex-wrap gap-2 text-sm font-semibold">
            {[
              { id: 'dashboard', label: 'Tableau de bord', icon: <LayoutDashboard size={18} /> },
              { id: 'vendre', label: 'Vendre un Billet', icon: <Ticket size={18} /> },
              { id: 'liste_voyages', label: 'Gestion Voyages & Bus', icon: <CalendarDays size={18} /> },
              { id: 'gestion_personnel', label: 'Équipages & Chauffeurs', icon: <ShieldAlert size={18} /> }
            ].map((tab) => (
              <div key={tab.id} className="group relative">
                <button
                  onClick={() => setActiveTab(tab.id)}
                  className={`p-3 flex items-center justify-center transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? 'text-white bg-[#1B8B9C] shadow-md scale-110' 
                      : 'text-black/70 hover:text-black hover:bg-black/5'
                  }`}
                >
                  {tab.icon}
                </button>
                <span className="absolute bottom-[-40px] left-1/2 -translate-x-1/2 bg-[#1B8B9C] text-white text-[10px] px-3 py-1.5 opacity-0 group-hover:opacity-100 transition-all pointer-events-none shadow-xl z-50 font-bold whitespace-nowrap border border-white/20">
                  {tab.label}
                </span>
              </div>
            ))}
          </nav>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex flex-col items-end mr-2">
            <span className="text-[10px] font-black text-black/90 uppercase italic">
              Agent: {session?.agent_name || session?.nom_complet}
            </span>
            <span className="text-xs font-bold text-black/60 uppercase">
              {session?.agence_nom || session?.nom_agence || "Agence"} — {session?.agence_ville || "Réseau"}
            </span>
            <span className="text-[9px] font-black text-white uppercase tracking-widest bg-black/20 px-1.5 py-0.5 mt-1 border border-white/5">
              {formatRole(session?.role)}
            </span>
          </div>

          <button 
            onClick={handleLogout}
            className="bg-black/5 p-3 border border-black/5 hover:bg-red-500 hover:text-white hover:border-transparent transition-all text-black shadow-sm cursor-pointer"
            title="Déconnexion"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* --- ZONE DE TRAVAIL PRINCIPALE --- */}
      <main className="w-full max-w-7xl mx-auto space-y-6 text-black">
        
        {/* Modifie uniquement l'appel de la vue résumé comme ceci : */}
        {activeTab === 'dashboard' && (
          <VueResumeDashboard 
            agenceId={agenceId} 
            voyages={voyages} 
          />
        )}

        {/* VUE 3 : GESTION VOYAGES */}

        {/* VUE 3 : GESTION VOYAGES (Garde l'état d'origine intact, aucun bug !) */}
        {activeTab === 'liste_voyages' && (
          <GestionVoyagesAgence 
            session={session}
            agenceId={agenceId}
            voyages={voyages}
            busDisponibles={busDisponibles}
            lignesDisponibles={lignesDisponibles}
            refreshData={loadAgenceData}
          />
        )}

        {/* VUE 4 : GESTION PERSONNEL */}
        {activeTab === 'gestion_personnel' && (
          <GestionPersonnel 
            agenceId={agenceId} 
            nomAgenceLocale={session?.agence_nom || session?.nom_agence} 
          />
        )}

        {/* VUE 5 : GUICHET DE VENTE (Utilise l'état spécifique avec les prix) */}
        {activeTab === 'vendre' && (
          <GuichetVente 
            agenceId={agenceId}
            agentId={session?.agent_id || session?.id_agent} // <--- AJOUT CRITIQUE ICI
            nomAgenceLocale={session?.agence_nom || session?.nom_agence}
            voyages={voyagesBilletterie}
          />
        )}
      </main>
    </div>
  );
};

export default AgenceVoyageDashboard;