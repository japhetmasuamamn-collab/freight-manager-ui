import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, ScanQrCode, Package, Truck, CheckCircle, 
  MapPin, Bell, ChevronRight, ArrowUpRight, LogOut, User
} from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

// Imports des vues et composants
import Login from './components/auth/Login';
import ModalEnregistrement from './components/ModalEnregistrement';
// import Expeditions from './components/views/Expeditions';
import VueColis from './components/views/VueColis';
import Agences from './components/views/Agences';
import Voyages from './components/views/Voyages';
import ScannerMobile from './components/ScannerMobile';
import ResultatsRecherche from './components/ResultatsRecherche';
import TraçabiliteColis from './components/TraçabiliteColis'; // Ajuste le chemin selon ton dossier

import HistoriqueVoyages from './components/views/HistoriqueVoyages';

const Dashboard = () => {
  // 1. GESTION DE LA SESSION (On vérifie le localStorage au chargement)
  const [session, setSession] = useState(JSON.parse(localStorage.getItem('auth_session')));
  
  // --- ÉTATS ---
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [allColis, setAllColis] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [stats, setStats] = useState({ recu: 0, en_transit: 0, arrive: 0, livre: 0, suivi_envoi: 0 });

  // --- AJOUT ICI : Nouveaux états pour la liste ---
  const [selectedFilter, setSelectedFilter] = useState(null); 
  const [colisList, setColisList] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [selectedColis, setSelectedColis] = useState(null);

  const [selectedSubTrackingCode, setSelectedSubTrackingCode] = useState('');
  const [trackingData, setTrackingData] = useState(null);

  const [dashboardData, setDashboardData] = useState({
    activites: [],
    graphique: []
  });

  const fetchColisByFilter = async (filterType) => {
    setLoadingList(true);
    setSelectedFilter(filterType);
    try {
      const apiUrl = import.meta.env.VITE_API_URL;
      
      // Logique pour s'assurer que le filtre 'suivi_envoi' demande bien les 3 statuts
      let statusQuery = filterType;
      if (filterType === 'suivi_envoi') {
        // Si ton backend accepte une liste de statuts ou un mot-clé spécifique
        statusQuery = 'expeditions_globales'; 
      }

      const response = await axios.get(`${apiUrl}/colis/liste`, {
        params: { 
          id_agence: session.agence_id, 
          filtre: filterType // Vérifie que ton backend gère bien ce mot-clé
        }
      });
      setColisList(response.data);
    } catch (error) {
      console.error("Erreur liste:", error);
    } finally {
      setLoadingList(false);
    }
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.length > 0) setActiveTab('recherche');
    else setActiveTab('dashboard'); // On revient au dashboard si on efface tout
  };

  // --- LOGIQUE API ---
  // --- LOGIQUE API OPTIMISÉE ---
  const fetchStats = useCallback(async () => {
    // On vérifie que l'agence_id existe
    if (!session?.agence_id) {
        console.warn("Pas d'agence_id trouvé dans la session");
        return;
    }

    try {
      // On utilise l'URL de ton .env ou directement l'IP si tu préfères
      const apiUrl = import.meta.env.VITE_API_URL;
      
      const response = await axios.get(`${apiUrl}/colis/stats`, {
        params: { 
          id_agence: session.agence_id // L'ID envoyé à FastAPI
        }
      });

      console.log("Données reçues de l'API:", response.data);
      
      // Mise à jour de l'état avec les noms de clés exacts du backend
      setStats({
        recu: response.data.recu || 0,
        en_transit: response.data.en_transit || 0,
        arrive: response.data.arrive || 0,
        livre: response.data.livre || 0,
        suivi_envoi: response.data.suivi_envoi || 0
      });

    } catch (error) {
      console.error("Erreur lors de la récupération des stats:", error);
    }
  }, [session]);

  // --- REMPLACE TON USEEFFECT PAR CELUI-CI ---

  useEffect(() => {
    const fetchAllDashboardData = async () => {
      if (!session?.agence_id) return;

      try {
        const apiUrl = import.meta.env.VITE_API_URL;
        const params = { id_agence: session.agence_id };

        // On lance tous les appels en parallèle pour gagner du temps
        const [resStats, resDetails, resSearch] = await Promise.all([
          axios.get(`${apiUrl}/colis/stats`, { params }),
          axios.get(`${apiUrl}/colis/dashboard-details`, { params }),
          axios.get(`${apiUrl}/colis/recherche_globale`, { params }) // La nouvelle route
        ]);

        // 1. Mise à jour des stats (compteurs)
        setStats({
          recu: resStats.data.recu || 0,
          en_transit: resStats.data.en_transit || 0,
          arrive: resStats.data.arrive || 0,
          livre: resStats.data.livre || 0,
          suivi_envoi: resStats.data.suivi_envoi || 0
        });

        // 2. Mise à jour des détails (graphique et activités)
        setDashboardData(resDetails.data);

        // 3. Mise à jour de la liste complète pour le composant de recherche
        setAllColis(resSearch.data);

      } catch (error) {
        console.error("Erreur lors du rafraîchissement des données:", error);
      }
    };

    if (session?.agence_id) {
      fetchAllDashboardData();

      // Rafraîchissement automatique toutes les 30 secondes
      const interval = setInterval(fetchAllDashboardData, 30000);
      return () => clearInterval(interval);
    }
  }, [session?.agence_id, fetchStats]); 
  // Note : Garde fetchStats dans les dépendances si tu l'utilises ailleurs comme useCallback

  // LOGIQUE DE DÉCONNEXION
  const handleLogout = () => {
    localStorage.removeItem('auth_session');
    setSession(null);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    fetchStats();
  };

  const [subSearchQuery, setSubSearchQuery] = useState("");

  // 2. Crée la liste filtrée localement
  const filteredColisList = colisList.filter(colis => 
    colis.tracking_code.toLowerCase().includes(subSearchQuery.toLowerCase()) ||
    colis.expediteur_nom.toLowerCase().includes(subSearchQuery.toLowerCase()) ||
    colis.destinataire_nom.toLowerCase().includes(subSearchQuery.toLowerCase())
  );

  // --- PROTECTION : SI PAS DE SESSION, ON AFFICHE LE LOGIN ---
  if (!session) {
    return <Login onLoginSuccess={(data) => setSession(data)} />;
  }

  return (
    // 1. ARRIÈRE-PLAN GLOBAL UNIQUE
    <div className="min-h-screen w-full bg-gradient-to-br from-[#25B4C7] via-[#4FD0DD] to-[#1B8B9C] p-4 md:p-6 font-sans text-white">
      
      {/* --- HEADER FLOTTANT SUR TOUTE LA LARGEUR --- */}
      <header className="w-full flex flex-wrap justify-between items-center mb-8 gap-4 p-4">
        <div className="flex items-center gap-6">
            {/* Logo de l'application - On enlève sa bordure blanche inutile */}
            <div className="bg-[#1B8B9C] text-white p-3 rounded-2xl font-bold italic tracking-tighter shadow-md">
                CC
            </div>
            
            {/* Navigation principale */}
            <nav className="hidden md:flex gap-2 text-sm font-semibold">
              {['dashboard', 'agences', 'voyages', 'suivi-detail', 'vue', 'recherche'].map((tab) => {
                  if (tab === 'recherche' && activeTab !== 'recherche') return null;
                  if (tab === 'vue' && !selectedColis) return null;

                  // AUCUNE condition de masquage pour suivi-detail. Il reste fixe et visible.

                  return (
                      <button
                          key={tab}
                          onClick={() => {
                              setActiveTab(tab);
                              setSelectedFilter(null);
                          }}
                          className={`capitalize py-2 px-5 rounded-full transition-all ${
                              activeTab === tab && !selectedFilter
                                  /* Onglet Actif : Texte blanc sur fond de ta couleur principale */
                                  ? 'text-white bg-[#1B8B9C] shadow-md font-bold' 
                                  /* Onglet Inactif : Texte noir, hover discret en noir léger */
                                  : 'text-black/70 hover:text-black hover:bg-black/5 cursor-pointer'
                          }`}
                      >
                          {/* On affiche un joli nom pour l'onglet permanent */}
                          {tab === 'suivi-detail' ? 'Suivi Détail' : tab}
                      </button>
                  );
              })}
          </nav>
        </div>
        
        {/* Profil, Recherche et Déconnexion à droite */}
        <div className="flex items-center gap-3">
            <div className="hidden lg:flex flex-col items-end mr-2">
                <span className="text-[10px] font-black text-black/90 uppercase italic">Agent: {session.agent_name}</span>
                <span className="text-xs font-bold text-black/60 uppercase">{session.agence_nom} — {session.agence_ville}</span>
            </div>

            {/* Input de recherche : fond noir très subtil, icône et texte en noir */}
            <div className="bg-black/5 p-2 px-4 rounded-full border border-black/5 flex items-center gap-2">
                <Search size={18} className="text-black/40" />
                <input 
                    type="text" 
                    value={searchQuery}
                    onChange={handleSearchChange}
                    onFocus={() => activeTab !== 'recherche' && setActiveTab('recherche')}
                    placeholder="Rechercher un colis..." 
                    className="bg-transparent outline-none text-sm w-40 text-black placeholder-black/40 font-medium" 
                />
            </div>

            {/* Bouton déconnexion : fond noir léger, passe en rouge au survol */}
            <button 
                onClick={handleLogout}
                className="bg-black/5 p-3 rounded-full border border-black/5 hover:bg-red-500 hover:text-white hover:border-transparent transition-all text-black shadow-sm"
                title="Déconnexion"
            >
                <LogOut size={20} />
            </button>

            {/* Avatar : Bordure adaptée */}
            <div className="p-0.5 rounded-full border border-black/10 shadow-sm">
                <div className="w-8 h-8 bg-[#1B8B9C] rounded-full flex items-center justify-center text-white text-[10px] font-black uppercase">
                    {session.agent_name.substring(0, 2)}
                </div>
            </div>
        </div>
      </header>

      {/* --- AGENCEMENT EN DEUX COLONNES (SIDEBAR GAUCHE + ESPACE DE TRAVAIL DROITE) --- */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* ================= SIDEBAR FIXE À GAUCHE (3 COLONNES) ================= */}
        <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-6">
          
          {/* Bouton d'action principale */}
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full py-4 bg-white text-[#1B8B9C] hover:bg-white/90 active:scale-95 rounded-2xl font-black flex items-center justify-center gap-3 transition-all shadow-md text-xs uppercase tracking-wider border border-white/20"
          >
            <ScanQrCode size={18} />
            Nouvel Enregistrement
          </button>

          {/* Menu des statuts empilés verticalement */}
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-3 border border-white/20 shadow-sm space-y-2">
            <p className="text-[9px] font-black uppercase tracking-widest text-white/50 px-3 pt-2 pb-1">
              Filtres de statut
            </p>
            
            {/* À EXPÉDIER */}
            <div 
              onClick={() => { setActiveTab('dashboard'); fetchColisByFilter('recu'); }}
              className={`cursor-pointer transition-all p-3.5 rounded-xl flex items-center justify-between shadow-sm ${selectedFilter === 'recu' ? 'bg-orange-500 text-white shadow-orange-500/20' : 'bg-white/5 hover:bg-white/15 text-white'}`}
            >
              <div className="flex items-center gap-3">
                <Package size={16} className={selectedFilter === 'recu' ? 'text-white' : 'text-orange-400'} />
                <span className="text-xs font-bold uppercase tracking-wide">À expédier</span>
              </div>
              <span className="text-lg font-black">{stats.recu}</span>
            </div>

            {/* EN TRANSIT */}
            <div 
              onClick={() => { setActiveTab('dashboard'); fetchColisByFilter('en_transit'); }}
              className={`cursor-pointer transition-all p-3.5 rounded-xl flex items-center justify-between shadow-sm ${selectedFilter === 'en_transit' ? 'bg-yellow-500 text-slate-900 shadow-yellow-500/20' : 'bg-white/5 hover:bg-white/15 text-white'}`}
            >
              <div className="flex items-center gap-3">
                <Truck size={16} className={selectedFilter === 'en_transit' ? 'text-slate-900' : 'text-yellow-400'} />
                <span className="text-xs font-bold uppercase tracking-wide">En Transit</span>
              </div>
              <span className="text-lg font-black">{stats.en_transit}</span>
            </div>

            {/* EN AGENCE */}
            <div 
              onClick={() => { setActiveTab('dashboard'); fetchColisByFilter('arrive'); }}
              className={`cursor-pointer transition-all p-3.5 rounded-xl flex items-center justify-between shadow-sm ${selectedFilter === 'arrive' ? 'bg-blue-600 text-white shadow-blue-600/20' : 'bg-white/5 hover:bg-white/15 text-white'}`}
            >
              <div className="flex items-center gap-3">
                <MapPin size={16} className={selectedFilter === 'arrive' ? 'text-white' : 'text-blue-400'} />
                <span className="text-xs font-bold uppercase tracking-wide">En Agence</span>
              </div>
              <span className="text-lg font-black">{stats.arrive}</span>
            </div>

            {/* DELIVRÉS */}
            <div 
              onClick={() => { setActiveTab('dashboard'); fetchColisByFilter('livre'); }}
              className={`cursor-pointer transition-all p-3.5 rounded-xl flex items-center justify-between shadow-sm ${selectedFilter === 'livre' ? 'bg-green-600 text-white shadow-green-600/20' : 'bg-white/5 hover:bg-white/15 text-white'}`}
            >
              <div className="flex items-center gap-3">
                <CheckCircle size={16} className={selectedFilter === 'livre' ? 'text-white' : 'text-green-400'} />
                <span className="text-xs font-bold uppercase tracking-wide">Délivrés</span>
              </div>
              <span className="text-lg font-black">{stats.livre}</span>
            </div>

            {/* COLIS ENVOYÉS */}
            <div 
              onClick={() => { setActiveTab('dashboard'); fetchColisByFilter('suivi_envoi'); }}
              className={`cursor-pointer transition-all p-3.5 rounded-xl flex items-center justify-between shadow-sm ${selectedFilter === 'suivi_envoi' ? 'bg-slate-900 text-white shadow-black/20' : 'bg-white/5 hover:bg-white/15 text-white'}`}
            >
              <div className="flex items-center gap-3">
                <ArrowUpRight size={16} className="text-white/70" />
                <span className="text-xs font-bold uppercase tracking-wide">Colis envoyés</span>
              </div>
              <span className="text-lg font-black">{stats.suivi_envoi}</span>
            </div>
          </div>
        </aside>

        {/* ================= COLONNE DROITE (9 COLONNES) : ZONE DE TRAVAIL PRINCIPALE ================= */}
        <main className="lg:col-span-9 w-full space-y-6">
          
          {/* CONDITION 1 : Si un filtre de statut est actif, on affiche UNIQUEMENT le tableau correspondant à droite */}
          {activeTab === 'dashboard' && selectedFilter && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              /* Suppression complète de bg-white/10, backdrop-blur-xl, shadow et border */
              className="p-6"
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  {/* Titre et sous-titre convertis en noir */}
                  <h3 className="text-2xl font-black italic uppercase tracking-tighter text-black">
                    Exploration : {selectedFilter.replace('_', ' ')}
                  </h3>
                  <p className="text-[10px] font-bold text-black/60 uppercase tracking-widest">
                    {colisList.length} résultat(s) trouvé(s) pour votre agence
                  </p>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                  <div className="relative flex-1 md:w-64">
                    {/* Input de filtre interne : adapté avec un fond noir très subtil */}
                    <input 
                      type="text"
                      placeholder="Filtrer dans la liste..."
                      value={subSearchQuery}
                      onChange={(e) => setSubSearchQuery(e.target.value)}
                      className="w-full bg-black/5 border border-black/5 py-2 px-4 pr-10 rounded-xl text-xs font-bold text-black outline-none focus:ring-2 ring-black/20 transition-all placeholder-black/40"
                    />
                    <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-black/40" />
                  </div>

                  {/* Bouton de retour : inversé pour prendre ta couleur principale au lieu du blanc pur */}
                  <button 
                    onClick={() => {
                      setSelectedFilter(null);
                      setSubSearchQuery("");
                    }} 
                    className="bg-[#1B8B9C] text-white p-3 px-6 rounded-2xl text-xs font-bold hover:bg-[#156d7a] transition-all shadow-md whitespace-nowrap"
                  >
                    Retour au Dashboard
                  </button>
                </div>
              </div>

              {/* Rendu du tableau des colis filtrés */}
              <div className="overflow-x-auto px-2">
                <table className="w-full text-left border-separate border-spacing-y-2">
                  <thead>
                    {/* En-têtes du tableau en noir atténué */}
                    <tr className="text-black/50 text-[10px] uppercase tracking-[0.2em]">
                      <th className="pb-2 pl-6 font-black">Code de Suivi</th>
                      <th className="pb-2 font-black">Expéditeur</th>
                      <th className="pb-2 font-black">Destinataire</th>
                      <th className="pb-2 text-right pr-6 font-black"></th>
                    </tr>
                  </thead>
                  <tbody className="before:block before:h-2">
                    {loadingList ? (
                      <tr>
                        <td colSpan="4" className="py-20 text-center">
                          <span className="text-xs font-bold text-black/40 animate-pulse uppercase tracking-widest">
                            Chargement des flux...
                          </span>
                        </td>
                      </tr>
                    ) : (
                      colisList
                        .filter(c => 
                          c.tracking_code.toLowerCase().includes(subSearchQuery.toLowerCase()) ||
                          c.expediteur_nom.toLowerCase().includes(subSearchQuery.toLowerCase())
                        )
                        .map((colis) => (
                          /* Les lignes passent d'un fond blanc transparent à un fond noir ultra-léger */
                          <tr 
                            key={colis.id} 
                            className="group bg-black/5 hover:bg-black/10 transition-all duration-300 rounded-2xl"
                          >
                            <td className="py-4 pl-6 rounded-l-2xl">
                              <div className="flex flex-col">
                                <span className="text-[9px] font-bold text-black/40 uppercase">Tracking</span>
                                <span className="font-black text-black tracking-tighter">
                                  {colis.tracking_code}
                                </span>
                              </div>
                            </td>
                            <td className="py-4">
                              <p className="text-sm font-bold text-black">{colis.expediteur_nom}</p>
                              <p className="text-[10px] text-black/60">{colis.expediteur_tel}</p>
                            </td>
                            <td className="py-4">
                              <p className="text-sm font-bold text-black">{colis.destinataire_nom}</p>
                              <p className="text-[10px] text-black/60 italic">{colis.destination_ville || 'En attente'}</p>
                            </td>
                            <td className="py-4 text-right pr-6 rounded-r-2xl">
                              {/* Bouton Détails au survol : fond couleur principale et texte blanc */}
                              <button 
                                onClick={() => {
                                  setSelectedColis(colis);
                                  setActiveTab('vue');
                                }} 
                                className="opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all duration-300 bg-[#1B8B9C] text-white p-2 rounded-xl shadow-md"
                              >
                                <div className="flex items-center gap-2 px-2">
                                  <span className="text-[10px] font-black uppercase tracking-tighter">Détails</span>
                                  <ChevronRight size={16} />
                                </div>
                              </button>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* CONDITION 2 : Si AUCUN filtre n'est sélectionné, on affiche l'interface classique du Dashboard (Graphique + Activité) */}
          {activeTab === 'dashboard' && !selectedFilter && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <div className="px-2">
                {/* Le titre principal passe en noir pur et le reste de la session en noir atténué */}
                <h1 className="text-3xl font-black tracking-tighter text-black">
                    Tableau de bord — <span className="text-black/60 font-medium">{session.agence_nom} ({session.agence_ville})</span>
                </h1>
            </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Le Graphique */}
                <div className="p-6"> {/* Aucun fond, aucune bordure : le composant est transparent */}
                  <div className="flex justify-between items-center mb-6">
                      {/* Titre passé en noir */}
                      <h3 className="font-black text-xs uppercase tracking-widest text-black/90">
                          Flux {session.agence_ville}
                      </h3>
                      {/* Badge adapté avec un fond noir très léger et texte noir */}
                      <span className="text-[9px] bg-black/5 text-black/80 px-2.5 py-1 rounded-full font-black tracking-wide">
                          7 DERNIERS JOURS
                      </span>
                  </div>
                  
                  <div className="flex items-end justify-between h-48 gap-2 pt-4">
                      {dashboardData.graphique?.map((day, i) => {
                          const maxVal = Math.max(...dashboardData.graphique.map(d => d.valeur), 1);
                          const height = (day.valeur / maxVal) * 100;
                          
                          return (
                              <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                                  <div className="relative w-full flex items-end justify-center h-full">
                                      {/* Tooltip inversé : fond noir et texte blanc pour le contraste au survol */}
                                      <div className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-all bg-black text-white text-[10px] px-2 py-0.5 rounded-md font-bold shadow-md whitespace-nowrap">
                                          {day.valeur}
                                      </div>
                                      {/* Barres du graphique passées en nuances de noir */}
                                      <div 
                                          style={{ height: `${height}%` }} 
                                          className={`w-full max-w-[12px] rounded-full transition-all duration-300 ${
                                              i === 6 
                                              ? 'bg-black shadow-lg shadow-black/10' // Barre principale en noir pur
                                              : 'bg-black/10 group-hover:bg-black/30' // Autres barres en noir transparent
                                          }`}
                                      ></div>
                                  </div>
                                  {/* Libellé du jour passé en noir atténué */}
                                  <span className="text-[9px] font-black text-black/60 uppercase">{day.jour}</span>
                              </div>
                          );
                      })}
                  </div>
                </div>

                {/* Activité Locale */}
                <div className="p-6"> {/* Totalement transparent, se superpose sur ton fond */}
                  <h3 className="font-black text-xs uppercase tracking-widest mb-4 flex items-center gap-2 text-black/90">
                      {/* Le point vert reste vert mais on ajuste l'animation si besoin */}
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      Activité Locale
                  </h3>
                  
                  <div className="space-y-2.5 max-h-[200px] overflow-y-auto pr-1">
                      {dashboardData.activites?.map((item, idx) => (
                          /* Lignes d'activité : fond noir ultra-léger et bordure très fine en noir */
                          <div key={idx} className="flex items-center justify-between p-3 bg-black/5 rounded-xl border border-black/5 hover:bg-black/10 transition-all">
                              <div className="flex items-center gap-3">
                                  {/* Conteneur de l'icône : fond noir léger et couleurs d'icônes adaptées pour fond clair */}
                                  <div className={`p-2 rounded-lg bg-black/5 ${item.type === 'Départ' ? 'text-blue-600' : 'text-orange-600'}`}>
                                      <Package size={14} />
                                  </div>
                                  <div>
                                      {/* Textes passés en noir */}
                                      <p className="text-xs font-black text-black">{item.id}</p>
                                      <p className="text-[10px] text-black/60 font-medium">{item.type} • {item.client}</p>
                                  </div>
                              </div>
                              {/* Temps passé en noir très atténué */}
                              <p className="text-[10px] font-mono font-bold text-black/40">{item.time}</p>
                          </div>
                      ))}
                  </div>

                  <button
                    onClick={() => setActiveTab('historique-voyages')} // 🌟 On change la cible ici
                    className="w-full mt-4 py-3 bg-black/5 hover:bg-black/10 active:scale-[0.98] rounded-xl border border-black/5 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-sm"
                  >
                    <Truck size={14} className="text-black/70" />
                    Voir l'historique des voyages
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* --- VUES SUPPLÉMENTAIRES CONDITIONNELLES EN PLEIN ÉCRAN --- */}
          {activeTab === 'agences' && <Agences />}
          {activeTab === 'voyages' && <Voyages />}
          
          {activeTab === 'vue' && selectedColis && (
            <VueColis 
              colis={selectedColis} 
              onClose={() => {
                setActiveTab('dashboard');
                // Conserve le filtre de statut si un filtrage était en cours
              }} 
              onRefresh={() => {
                fetchStats();
                fetchColisByFilter(selectedFilter);
              }}
            />
          )}

          {activeTab === 'recherche' && (
            <ResultatsRecherche 
              query={searchQuery} 
              allColis={allColis} 
              agenceId={session.agence_id} 
            />
          )}

          {/* 🌟 TU AJOUTES CE BLOC JUSTE ICI */}
          {activeTab === 'historique-voyages' && (
            <HistoriqueVoyages idAgence={session.agence_id} />
          )}

          {activeTab === 'suivi-detail' && (
            <TraçabiliteColis 
              trackingCode={selectedSubTrackingCode}
              trackingData={trackingData}
              onBack={() => {
                setActiveTab('dashboard'); // Ramène l'agent au dashboard quand il clique sur Retour
                setTrackingData(null);
              }}
            />
          )}
        </main>

      </div>

      {/* INTÉGRATION DE LA MODALE EXISTANTE */}
      <ModalEnregistrement 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        agenceActive={session}
      />
    </div>
  );
};
export default Dashboard;