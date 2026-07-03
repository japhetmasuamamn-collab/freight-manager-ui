import React, { useState, useEffect } from 'react';
import { Bus, MapPin, Calendar, CheckCircle, AlertCircle, UserCheck, BarChart2, Scan, Play, ShieldCheck, ArrowUpRight, ArrowDownLeft, Printer } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

// Import du composant externe pour le manifeste pirate 📜
import ColisEmbarques from './ColisEmbarques';

const Voyages = () => {
  // 1. RECUPERATION ET VERIFICATION DE LA SESSION
  const getSessionData = () => {
    try {
      const sessionString = localStorage.getItem('auth_session');
      if (sessionString) {
        const sessionData = JSON.parse(sessionString);
        const id = sessionData.id_agence || sessionData.agence_id || sessionData.user?.id_agence || sessionData.user?.agence_id;
        const nom = sessionData.nom_agence || sessionData.agence_nom || sessionData.user?.nom_agence || sessionData.user?.agence_nom || sessionData.agence;

        return {
          agenceId: id,
          agenceNom: nom ? (nom.startsWith("Agence") ? nom : `Agence Principale de ${nom}`) : "Mon Agence"
        };
      }
    } catch (error) {
      console.error("Erreur session:", error);
    }
    return { agenceId: null, agenceNom: "Agence non identifiée" };
  };

  const currentAgentAgence = getSessionData();

  // États pour les données de la base
  const [voyagesActifs, setVoyagesActifs] = useState([]);
  const [agentsLocaux, setAgentsLocaux] = useState([]);

  // NOUVEL ÉTAT POUR LA NAVIGATION DES ONGLETS (départs vs arrivées)
  const [activeTab, setActiveTab] = useState('departs'); // 'departs' ou 'arrivees'

  // NOUVEAUX ÉTATS POUR LE SCANNER ET LE VOYAGE SÉLECTIONNÉ
  const [selectedVoyage, setSelectedVoyage] = useState(null);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [fretStats, setFretStats] = useState({ charge_actuelle: 0, capacite_max: 1000 });

  // État pour contrôler l'ouverture du modal pirate 📜
  const [isColisModalOpen, setIsColisModalOpen] = useState(false);

  // États pour l'UI
  const [notification, setNotification] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL;
      const agenceId = currentAgentAgence.agenceId;

      // 💡 On passe désormais 'id_agence' au lieu de 'id_agence_depart'
      const urlVoyages = agenceId 
        ? `${API_URL}/voyages/actifs?id_agence=${agenceId}`
        : `${API_URL}/voyages/actifs`;

      const [resVoyages, resAgents] = await Promise.all([
        axios.get(urlVoyages),
        agenceId 
          ? axios.get(`${API_URL}/agents/agence/${agenceId}`)
          : { data: [] }
      ]);
      
      setVoyagesActifs(resVoyages.data);
      setAgentsLocaux(resAgents.data);
      
      // Synchronisation : Si un voyage était déjà sélectionné, on rafraîchit ses données locales de fret
      if (selectedVoyage) {
        const currentUpdated = resVoyages.data.find(v => v.id === selectedVoyage.id);
        if (currentUpdated) {
          setFretStats({
            charge_actuelle: currentUpdated.poids_actuel ?? 0,
            capacite_max: currentUpdated.capacite_colis_kg || 1000
          });
        }
      }
      
    } catch (error) {
      showNotif("Erreur lors du chargement des données locales", "error");
    }
  };

  const showNotif = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Gère la sélection d'un voyage au clic et initialise la jauge correspondante
  const handleSelectVoyage = (voyage) => {
    setSelectedVoyage(voyage);
    setFretStats({
      charge_actuelle: voyage.poids_actuel ?? 0,
      capacite_max: voyage.capacite_colis_kg || 1000
    });
  };

  // Fonction pour assigner un convoyeur/agent au voyage
  const handleAssignerAgent = async (voyageId, agentId) => {
    if (!agentId) return;
    try {
      const API_URL = import.meta.env.VITE_API_URL;
      await axios.patch(`${API_URL}/voyages/${voyageId}/assigner-agent`, {
        id_agent: agentId
      });
      showNotif("Convoyeur assigné au bus avec succès !");
      fetchInitialData();
      
      if (selectedVoyage && selectedVoyage.id === voyageId) {
        setSelectedVoyage(prev => ({ ...prev, id_chauffeur: agentId }));
      }
    } catch (error) {
      showNotif("Impossible d'assigner l'agent", "error");
    }
  };

  // ACTION DE SCAN SOUMISE AU BACKEND AVEC MISE À JOUR DE LA JAUGE
  const handleScanSubmit = async (e) => {
    e.preventDefault();
    if (!barcodeInput.trim() || !selectedVoyage) return;

    setIsLoading(true);
    try {
      const API_URL = import.meta.env.VITE_API_URL;
      const response = await axios.post(`${API_URL}/voyages/${selectedVoyage.id}/scanner-item`, {
        sub_tracking_code: barcodeInput.trim()
      });

      showNotif(response.data.message || "Colis embarqué avec succès !");
      setBarcodeInput('');
      
      if (response.data.poids_actuel !== undefined) {
        const newWeight = response.data.poids_actuel;
        
        // 1. On met à jour l'état de la jauge active
        setFretStats(prev => ({ ...prev, charge_actuelle: newWeight }));
        
        // 2. On met à jour l'état dans la liste globale pour éviter tout décalage visuel
        setVoyagesActifs(prevList => 
          prevList.map(v => v.id === selectedVoyage.id ? { ...v, poids_actuel: newWeight } : v)
        );
      } else {
        fetchInitialData();
      }

    } catch (error) {
      const errorMsg = error.response?.data?.detail || "Erreur lors du scan du colis";
      showNotif(errorMsg, "error");
    } finally {
      setIsLoading(false);
    }
  };

  // NOUVELLE FONCTION LOGISTIQUE COMMUNE POUR LE CHANGEMENT DE STATUT SECURISE
  const handleChangerStatutVoyage = async (voyageId, nouveauStatut) => {
    try {
      const API_URL = import.meta.env.VITE_API_URL;
      await axios.patch(`${API_URL}/admin/voyages/${voyageId}/statut?statut=${nouveauStatut}`);
      showNotif(`Statut mis à jour avec succès : Bus en mode ${nouveauStatut.replace('_', ' ')}`);
      fetchInitialData();
      
      if (selectedVoyage && selectedVoyage.id === voyageId) {
        setSelectedVoyage(prev => ({ ...prev, statut_voyage: nouveauStatut, statut: nouveauStatut }));
      }
    } catch (error) {
      showNotif("Erreur lors de la mise à jour du statut du bus", "error");
    }
  };

  // Fonction locale pour charger les données et imprimer le manifeste depuis le Dashboard
  const gererImpressionManifesteDashboard = (e, voyageId) => {
    e.stopPropagation(); // Évite de sélectionner la ligne en arrière-plan
    
    // 1. Trouver le voyage dans la liste locale pour mettre à jour le scanner au besoin
    const voyageSelectionne = voyagesActifs.find(v => v.id === voyageId);
    if (voyageSelectionne) {
      setSelectedVoyage(voyageSelectionne);
    }
    
    // 2. Ouvrir immédiatement le modal qui va gérer l'appel API proprement
    setIsColisModalOpen(true);
  };

  // 🔍 FILTRAGE SÉPARÉ DES VOYAGES SELON L'ONGLET ACTIF
  const voyagesFiltres = voyagesActifs.filter(v => {
    const estDepart = String(v.id_agence_depart) === String(currentAgentAgence.agenceId);
    const estArrivee = String(v.id_agence_destination) === String(currentAgentAgence.agenceId);
    
    if (activeTab === 'departs') {
      return estDepart; // Uniquement les bus qui partent de notre agence
    } else {
      return estArrivee && (v.statut_voyage === 'en_cours' || v.statut === 'en_cours'); // Bus en route vers chez nous
    }
  });

  return (
    <div className="w-full space-y-6">
      
      {/* TOAST NOTIFICATION */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-5 right-5 z-[100] flex items-center gap-3 p-4 shadow-md text-white font-bold text-sm ${notification.type === 'error' ? 'bg-red-600' : 'bg-green-600'}`}
          >
            {notification.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* ZONE DYNAMIQUE : SUIVI DU SCANNER ET CHARGEMENT DE FRET */}
        <div className="lg:col-span-1 h-fit bg-white border border-gray-200 p-5 space-y-6 shadow-sm">
          <div>
            <h2 className="text-xl font-bold tracking-tight flex items-center gap-2 text-gray-900">
              <Scan size={20} className="text-blue-600" /> Scanner d'Embarquement
            </h2>
            <p className="text-gray-500 text-xs">{currentAgentAgence.agenceNom}</p>
          </div>

          {selectedVoyage ? (
            <div className="space-y-5">
              {/* Infos du bus sélectionné */}
              <div className="p-3 bg-gray-50 border border-gray-200 text-sm space-y-1">
                <div className="font-bold text-gray-900 flex justify-between">
                  <span>Bus : {selectedVoyage.bus_plaque}</span>
                  <span className="text-blue-600">➔ {selectedVoyage.agence_destination || selectedVoyage.destination_nom}</span>
                </div>
                <div className="text-xs text-gray-500">Modèle : {selectedVoyage.bus_modele}</div>
                <div className="text-xs text-gray-600 font-medium">
                  Statut logistique : <span className="text-blue-700 capitalize">{(selectedVoyage.statut_voyage || selectedVoyage.statut)?.replace('_', ' ')}</span>
                </div>
              </div>

              {/* Jauge visuelle de capacité Fret */}
              <div 
                onClick={() => setIsColisModalOpen(true)}
                className="space-y-2 cursor-pointer p-2 rounded-lg border border-transparent hover:border-blue-200 hover:bg-blue-50/20 transition-all group"
                title="Cliquez pour voir le manifeste pirate des colis embarqués"
              >
                <div className="flex justify-between text-xs font-semibold text-gray-700">
                  <span className="font-mono text-blue-600">
                    {fretStats.charge_actuelle} / {fretStats.capacite_max} Kg
                  </span>
                </div>
                <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden border border-gray-200 shadow-inner">
                  <div 
                    className={`h-full transition-all duration-500 ${
                      (fretStats.charge_actuelle / fretStats.capacite_max) >= 0.95 ? 'bg-amber-500' : 'bg-blue-600'
                    }`} 
                    style={{ width: `${Math.min((fretStats.charge_actuelle / fretStats.capacite_max) * 100, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-gray-400 font-medium">
                  <span>Reste : {Math.max(0, fretStats.capacite_max - fretStats.charge_actuelle)} Kg dispos</span>
                  <span>{Math.round((fretStats.charge_actuelle / fretStats.capacite_max) * 100)}%</span>
                </div>
              </div>

              {/* Formulaire de Scan : Uniquement pour les départs en préparation depuis notre agence */}
              {(selectedVoyage.statut_voyage === 'en_preparation' || selectedVoyage.statut === 'en_preparation') && 
               String(selectedVoyage.id_agence_depart) === String(currentAgentAgence.agenceId) && (
                <form onSubmit={handleScanSubmit} className="space-y-2 pt-2 border-t border-gray-100">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Code-barres du sous-colis</label>
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      className="flex-1 bg-gray-50 border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-600 font-mono transition-all"
                      placeholder="Ex: CL-XYZ-01"
                      value={barcodeInput}
                      onChange={(e) => setBarcodeInput(e.target.value)}
                      disabled={isLoading}
                    />
                    <button 
                      type="submit"
                      disabled={isLoading || !barcodeInput.trim()}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 text-xs font-bold uppercase tracking-wider disabled:bg-gray-300 transition-all"
                    >
                      {isLoading ? '...' : 'Scanner'}
                    </button>
                  </div>
                </form>
              )}

            </div>
          ) : (
            <div className="p-6 border border-dashed border-gray-300 rounded text-center text-gray-400 text-sm flex flex-col items-center justify-center gap-2">
              <Bus size={32} className="text-gray-300" />
              Sélectionnez un voyage dans le tableau pour activer le scanner ou voir son manifeste.
            </div>
          )}
        </div>

        {/* TABLEAU DES MOUVEMENTS AVEC SYSTEME D'ONGLETS */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* BARRE D'ONGLETS SÉPARATRICE */}
          <div className="flex border-b border-gray-200 bg-gray-50/50 p-1 rounded-t-lg">
            <button
              onClick={() => { setActiveTab('departs'); setSelectedVoyage(null); }}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all flex-1 justify-center ${
                activeTab === 'departs' 
                  ? 'bg-white text-blue-600 border border-gray-200 border-b-transparent shadow-sm' 
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <ArrowUpRight size={16} className={activeTab === 'departs' ? 'text-blue-600' : 'text-gray-400'} />
              Départs de l'Agence
            </button>
            <button
              onClick={() => { setActiveTab('arrivees'); setSelectedVoyage(null); }}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all flex-1 justify-center ${
                activeTab === 'arrivees' 
                  ? 'bg-white text-green-600 border border-gray-200 border-b-transparent shadow-sm' 
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <ArrowDownLeft size={16} className={activeTab === 'arrivees' ? 'text-green-600' : 'text-gray-400'} />
              Arrivées Attendues En Cours
            </button>
          </div>

          {voyagesFiltres.length === 0 ? (
            <div className="p-8 border border-dashed border-gray-300 text-center text-gray-400 text-sm">
              {activeTab === 'departs' 
                ? "Aucun bus n'est planifié au départ aujourd'hui." 
                : "Aucun bus en route vers votre agence pour le moment."}
            </div>
          ) : (
            <div className="space-y-2">
              {voyagesFiltres.map((v) => {
                const isSelected = selectedVoyage?.id === v.id;
                const currentStatut = v.statut_voyage || v.statut;
                
                const estAgenceDepart = String(v.id_agence_depart) === String(currentAgentAgence.agenceId);
                const estAgenceArrivee = String(v.id_agence_destination) === String(currentAgentAgence.agenceId);

                return (
                  <div 
                    key={v.id} 
                    onClick={() => handleSelectVoyage(v)}
                    className={`p-4 border cursor-pointer flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all ${
                      isSelected ? 'border-blue-600 bg-blue-50/30 ring-1 ring-blue-600' : 'border-gray-200 hover:bg-gray-50/50'
                    }`}
                  >
                    
                    {/* Gauche : Infos Bus & Trajet */}
                    <div className="flex items-center gap-3">
                      <div className={`${isSelected ? 'text-blue-600' : 'text-gray-700'}`}><Bus size={18} /></div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-base text-gray-900">{v.bus_plaque}</span>
                          <span className="text-xs text-gray-500">({v.bus_modele})</span>
                          
                          <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-bold ${
                            ((v.poids_actuel ?? 0) / (v.capacite_colis_kg || 1000)) >= 0.9 ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {v.poids_actuel ?? 0} kg embarqués
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600 font-medium">
                          <MapPin size={12} className="text-gray-400" /> {v.agence_depart || "Départ"} 
                          <span className="text-blue-600">➔</span> 
                          {v.agence_destination || v.destination_nom}
                        </div>
                      </div>
                    </div>

                    {/* Droite : Actions contextuelles */}
                    <div 
                      className="text-left md:text-right w-full md:w-auto border-t md:border-t-0 pt-2 md:pt-0 flex flex-wrap md:flex-row justify-between items-center md:items-center gap-4"
                      onClick={(e) => e.stopPropagation()} 
                    >
                      <div className="flex flex-col items-start md:items-end gap-1">
                        {/* Sélecteur de Convoyeur */}
                        <div className="flex items-center gap-1 bg-white border border-gray-300 px-2 py-1 rounded text-xs shadow-sm">
                          <UserCheck size={14} className="text-gray-500" />
                          <select
                            value={v.id_chauffeur || ""} 
                            onChange={(e) => handleAssignerAgent(v.id, e.target.value)}
                            disabled={!estAgenceDepart} 
                            className="bg-transparent outline-none text-gray-700 font-medium cursor-pointer text-[11px] disabled:cursor-not-allowed"
                          >
                            <option value="">-- Convoyeur --</option>
                            {agentsLocaux.map(agent => (
                              <option key={agent.id} value={agent.id} className="bg-white text-gray-900">
                                {agent.nom_complet}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Date de départ */}
                        <span className="text-[11px] text-gray-500 font-medium flex items-center gap-1 mt-1">
                          <Calendar size={12} /> {new Date(v.date_depart).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
                        </span>
                      </div>

                      {/* STATUT ET ACTIONS CONTEXTUELLES (Bouton Manifeste intégré) */}
                      <div className="flex items-center gap-2">
                        {/* Nouveau Bouton Manifeste pour le Bureau */}
                        <button
                          onClick={(e) => gererImpressionManifesteDashboard(e, v.id)}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-gray-300 text-gray-700 hover:text-blue-600 hover:border-blue-500 rounded text-[10px] font-bold uppercase tracking-wider shadow-sm transition-colors"
                          title="Imprimer ou consulter le manifeste de chargement"
                        >
                          <Printer size={12} />
                          Manifeste
                        </button>

                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1.5 rounded ${
                          currentStatut === 'en_cours' ? 'bg-blue-100 text-blue-700' :
                          currentStatut === 'termine' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {currentStatut?.replace('_', ' ')}
                        </span>

                        {/* Bouton "Faire Partir" */}
                        {currentStatut === 'en_preparation' && estAgenceDepart && activeTab === 'departs' && (
                          <button
                            onClick={() => handleChangerStatutVoyage(v.id, 'en_cours')}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] uppercase tracking-wider px-2.5 py-1.5 shadow-sm transition-all flex items-center gap-1 active:scale-95"
                          >
                            <Play size={12} /> Faire Partir
                          </button>
                        )}

                        {/* Bouton "Confirmer Arrivée" */}
                        {currentStatut === 'en_cours' && estAgenceArrivee && activeTab === 'arrivees' && (
                          <button
                            onClick={() => handleChangerStatutVoyage(v.id, 'termine')}
                            className="bg-green-600 hover:bg-green-700 text-white font-bold text-[10px] uppercase tracking-wider px-2.5 py-1.5 shadow-sm transition-all flex items-center gap-1 active:scale-95"
                          >
                            <ShieldCheck size={12} /> Confirmer Arrivée
                          </button>
                        )}
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* 📜 LE PARCHEMIN DES COLIS EMBARQUÉS */}
      <ColisEmbarques 
        isOpen={isColisModalOpen}
        onClose={() => setIsColisModalOpen(false)}
        voyageId={selectedVoyage?.id}
        busPlaque={selectedVoyage?.bus_plaque}
      />

    </div>
  );
};

export default Voyages;