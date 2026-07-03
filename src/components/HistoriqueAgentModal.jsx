import React, { useState, useEffect } from 'react';
import { X, Calendar, Package, Bus, Clock, ShieldCheck, Loader2, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import axios from 'axios';

const HistoriqueAgentModal = ({ isOpen, onClose, agentId, initialMode = "reception" }) => {
  // Gestion de l'état du mode en local pour permettre le basculement par onglets
  const [mode, setMode] = useState(initialMode);
  const [historiqueGroupé, setHistoriqueGroupé] = useState({});
  const [loading, setLoading] = useState(false);

  // Réinitialise le mode par défaut à chaque ouverture du modal
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
    }
  }, [isOpen, initialMode]);

  // Recharge les données dès que le modal s'ouvre, que l'agent change ou que l'onglet change
  useEffect(() => {
    if (isOpen && agentId) {
      chargerHistoriqueComplet();
    }
  }, [isOpen, agentId, mode]);

  const chargerHistoriqueComplet = async () => {
    setLoading(true);
    setHistoriqueGroupé({}); // Nettoyage de l'ancien affichage pendant le chargement
    try {
      const API_URL = import.meta.env.VITE_API_URL;
      
      // Sélection dynamique de l'endpoint selon l'onglet actif
      const endpoint = mode === "reception"
        ? `${API_URL}/agents/${agentId}/historique-receptions`
        : `${API_URL}/agents/${agentId}/historique-scans`;
        
      const response = await axios.get(endpoint);
      
      const groupes = extraireEtGrouperParDate(response.data);
      setHistoriqueGroupé(groupes);
    } catch (error) {
      console.error(`Erreur chargement historique (${mode}):`, error);
    } finally {
      setLoading(false);
    }
  };

  const extraireEtGrouperParDate = (donnees) => {
    const aujourdhui = new Date().toLocaleDateString('fr-FR');
    const hier = new Date();
    hier.setDate(hier.getDate() - 1);
    const hierString = hier.toLocaleDateString('fr-FR');

    return donnees.reduce((acc, voyage) => {
      let dateLabel = voyage.date_voyage || "Historique général";
      
      if (dateLabel === aujourdhui) {
        dateLabel = "Aujourd'hui";
      } else if (dateLabel === hierString) {
        dateLabel = "Hier";
      }

      if (!acc[dateLabel]) acc[dateLabel] = [];
      acc[dateLabel].push(voyage);
      return acc;
    }, {});
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4">
      <div className="bg-[#121212] w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl border border-zinc-800 text-zinc-100 flex flex-col h-[85vh] sm:h-[75vh] overflow-hidden shadow-2xl">
        
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-[#1a1a1a]">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2 text-blue-400">
              <ShieldCheck size={16} /> Archives & Responsabilité
            </h3>
            <p className="text-zinc-500 text-xs">
              {mode === "reception" 
                ? "Traçabilité complète de vos scans à la réception (Déchargement)" 
                : "Traçabilité complète de vos scans au départ (Chargement)"}
            </p>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all"
          >
            <X size={18} />
          </button>
        </div>

        {/* 🆕 Onglets de Navigation Premium (Tabs) */}
        <div className="grid grid-cols-2 bg-[#161616] p-1 border-b border-zinc-850">
          <button
            onClick={() => setMode("reception")}
            className={`flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all ${
              mode === "reception"
                ? "bg-blue-600 text-white shadow"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
            }`}
          >
            <ArrowDownLeft size={14} /> Réceptions Arrivée
          </button>
          <button
            onClick={() => setMode("expedition")}
            className={`flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all ${
              mode === "expedition"
                ? "bg-zinc-700 text-white shadow"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
            }`}
          >
            <ArrowUpRight size={14} /> Expéditions Départ
          </button>
        </div>

        {/* Liste défilante de l'historique */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center gap-2 text-zinc-500 text-sm">
              <Loader2 size={24} className="animate-spin text-blue-500" />
              Chargement des archives logistiques...
            </div>
          ) : Object.keys(historiqueGroupé).length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-zinc-500 text-xs gap-2">
              <Package size={32} className="text-zinc-600" />
              Aucune activité de {mode === "reception" ? "réception" : "chargement"} enregistrée sur ce compte.
            </div>
          ) : (
            Object.entries(historiqueGroupé).map(([dateSection, voyages], gIdx) => (
              <div key={gIdx} className="space-y-2">
                
                {/* Séparateur de Date Visuel */}
                <div className="flex items-center gap-2 sticky top-0 bg-[#121212] py-1 z-10">
                  <span className={`text-[11px] font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-full ${
                    dateSection === "Aujourd'hui" 
                      ? "bg-blue-500/20 text-blue-400 border border-blue-500/30" 
                      : "bg-zinc-800 text-zinc-400"
                  }`}>
                    {dateSection}
                  </span>
                  <div className="h-[1px] bg-zinc-800 flex-1"></div>
                </div>

                {/* Voyages listés */}
                {voyages.map((voyage, vIdx) => (
                  <div key={vIdx} className="border border-zinc-800 rounded-xl bg-[#161616] overflow-hidden shadow-sm">
                    
                    {/* Infos du Bus / Provenance ou Destination */}
                    <div className="p-3 bg-zinc-900/40 border-b border-zinc-800 flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Bus size={14} className="text-zinc-400" />
                        <span className="font-bold text-xs font-mono text-zinc-200">{voyage.bus_plaque}</span>
                      </div>
                      <span className="text-[10px] text-zinc-400 font-medium bg-zinc-800/60 px-2 py-0.5 rounded">
                        {voyage.destination}
                      </span>
                    </div>

                    {/* Liste des colis associés */}
                    <div className="divide-y divide-zinc-850">
                      {voyage.colis.map((c, cIdx) => (
                        <div key={cIdx} className="p-2.5 flex justify-between items-center text-xs hover:bg-zinc-900/20 transition-colors">
                          <div className="flex items-center gap-2">
                            <Package size={13} className="text-zinc-500" />
                            <span className="font-mono text-zinc-300 font-medium">{c.tracking_code}</span>
                          </div>
                          <span className="text-[10px] text-zinc-500 font-mono flex items-center gap-1">
                            <Clock size={10} /> {c.heure_scan}
                          </span>
                        </div>
                      ))}
                    </div>

                  </div>
                ))}
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};

export default HistoriqueAgentModal;