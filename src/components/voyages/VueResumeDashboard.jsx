import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { CalendarDays, TrendingUp, Users, Eye, PlusCircle, RefreshCw } from 'lucide-react';

const VueResumeDashboard = ({ agenceId, voyages }) => {
  // Le composant gère désormais lui-même son état interne et son chargement local
  const [statistiques, setStatistiques] = useState({ recettes: { FC: 0, USD: 0 }, billets_vendus: 0 });
  const [loading, setLoading] = useState(false);

  const fetchStatsJournalieres = async () => {
    if (!agenceId) return;
    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      const res = await axios.get(`${apiUrl}/agence-dashboard/statistiques/${agenceId}`);
      setStatistiques(res.data);
    } catch (err) {
      console.error("Erreur de chargement des stats du dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  // Déclenchement automatique dès que le composant est affiché ou que la gare change
  useEffect(() => {
    fetchStatsJournalieres();
  }, [agenceId]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="p-4 text-white flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-1">
            Espace Billetterie & Voyage
          </h2>
          <p className="text-xs font-bold text-black/60 uppercase tracking-wide">
            Tableau de bord opérationnel de la gare.
          </p>
        </div>
        
        {/* Petit bouton global pour rafraîchir manuellement les données financières */}
        <button 
          onClick={fetchStatsJournalieres}
          disabled={loading}
          className={`bg-white/10 p-2 border border-white/10 hover:bg-white hover:text-[#1B8B9C] transition-all text-white shadow-sm cursor-pointer ${loading ? 'animate-spin' : ''}`}
          title="Rafraîchir les données"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* --- CARTES KPI STATISTIQUES (Multi-Devises Réel) --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* CARTE RECETTES */}
        <div className="bg-white/80 backdrop-blur-md p-6 shadow-xl border border-white/40 flex items-center justify-between group relative overflow-hidden">
          <div>
            <p className="text-xs font-black uppercase text-black/50 tracking-wider">Recettes Billetterie (Aujourd'hui)</p>
            <div className="mt-2 space-y-1">
              <p className="text-2xl font-black text-slate-900 tracking-tight">
                {Number(statistiques?.recettes?.FC || 0).toLocaleString('fr-FR')} <span className="text-xs font-bold text-[#1B8B9C]">FC</span>
              </p>
              <p className="text-xl font-black text-slate-700 tracking-tight border-t border-black/5 pt-1">
                {Number(statistiques?.recettes?.USD || 0).toLocaleString('fr-FR')} <span className="text-xs font-bold text-amber-600">USD</span>
              </p>
            </div>
          </div>
          <div className="bg-[#1B8B9C]/10 p-4 text-[#1B8B9C] rounded-sm transition-transform group-hover:scale-110">
            <TrendingUp size={24} />
          </div>
          
          <button 
            onClick={() => alert("Fonctionnalité future : Graphique d'analyse détaillé des recettes")}
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/5 hover:bg-[#1B8B9C] hover:text-white p-1 text-black/45"
            title="Détails des ventes"
          >
            <Eye size={14} />
          </button>
        </div>

        {/* CARTE PASSAGERS */}
        <div className="bg-white/80 backdrop-blur-md p-6 shadow-xl border border-white/40 flex items-center justify-between group relative overflow-hidden">
          <div>
            <p className="text-xs font-black uppercase text-black/50 tracking-wider">Billets Vendus (Aujourd'hui)</p>
            <p className="text-4xl font-black text-slate-900 mt-2 tracking-tight">
              {statistiques?.billets_vendus || 0} <span className="text-xs font-bold text-[#1B8B9C]">Passagers</span>
            </p>
          </div>
          <div className="bg-[#1B8B9C]/10 p-4 text-[#1B8B9C] rounded-sm transition-transform group-hover:scale-110">
            <Users size={24} />
          </div>

          <button 
            onClick={() => alert("Fonctionnalité future : Liste d'embarquement complète du jour")}
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/5 hover:bg-[#1B8B9C] hover:text-white p-1 text-black/45"
            title="Voir le manifeste du jour"
          >
            <Eye size={14} />
          </button>
        </div>
      </div>

      {/* --- TABLEAU DES VOYAGES PLANIFIÉS --- */}
      <div className="bg-white/40 backdrop-blur-sm p-6 border border-white/20 shadow-xl text-white">
        <h3 className="text-md font-black uppercase tracking-tight mb-4 flex items-center gap-2">
          <CalendarDays size={18} /> Voyages planifiés au départ de votre agence
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/20 text-white/80 text-[10px] uppercase font-black tracking-widest">
                <th className="pb-3">Réf Voyage</th>
                <th className="pb-3">Ligne / Itinéraire</th>
                <th className="pb-3">Date & Heure Départ</th>
                <th className="pb-3">Places Dispo</th>
                <th className="pb-3">Statut</th>
                <th className="pb-3 text-right">Actions Quick</th>
              </tr>
            </thead>
            <tbody className="text-sm font-semibold divide-y divide-white/10 text-slate-900">
              {voyages.map((v) => (
                <tr key={v.id} className="hover:bg-white/10 transition-colors text-white group">
                  <td className="py-3 font-mono text-xs font-black">{v.ref_voyage || v.id.substring(0, 8)}</td>
                  <td className="py-3 font-bold">{v.nom_ligne || "Ligne Spécifiée"}</td>
                  <td className="py-3 text-white/90">{new Date(v.date_depart).toLocaleString('fr-FR')}</td>
                  <td className="py-3">
                    <span className="bg-white/20 px-2 py-1 text-xs font-bold font-mono">
                      {v.places_restantes ?? v.capacite_passagers} / {v.capacite_passagers}
                    </span>
                  </td>
                  <td className="py-3">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] uppercase font-black tracking-wider ${
                      v.statut === 'en_cours' ? 'bg-amber-400 text-slate-955' :
                      v.statut === 'arrive' ? 'bg-emerald-500 text-white' : 'bg-blue-500 text-white'
                    }`}>
                      {v.statut || "Planifié"}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <div className="flex justify-end gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => alert(`Logique future : Assigner au voyage ${v.ref_voyage || v.id.substring(0,8)}`)}
                        className="bg-white/10 hover:bg-white text-slate-900 hover:text-[#1B8B9C] p-1.5 transition-all"
                        title="Assignation Rapide"
                      >
                        <PlusCircle size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {voyages.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-white/60 text-xs uppercase tracking-wide">
                    Aucun voyage planifié pour le moment.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default VueResumeDashboard;