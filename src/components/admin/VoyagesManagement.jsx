import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PlusCircle, Calendar, RefreshCw, Bus, Route, Clock, ShieldAlert } from 'lucide-react';

const VoyagesManagement = () => {
  const [voyages, setVoyages] = useState([]);
  const [lignes, setLignes] = useState([]);
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    id_ligne: '',
    id_bus: '',
    date_depart: '',
    date_arrivee_prevue: ''
  });

  // États d'enroulement / déroulement des parchemins
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isListOpen, setIsListOpen] = useState(false);

  const loadAllData = async () => {
    try {
      const [voyagesRes, lignesRes, busesRes] = await Promise.all([
        axios.get(`${import.meta.env.VITE_API_URL}/admin/voyages`),
        axios.get(`${import.meta.env.VITE_API_URL}/admin/lignes`),
        axios.get(`${import.meta.env.VITE_API_URL}/admin/bus`)
      ]);
      setVoyages(voyagesRes.data);
      setLignes(lignesRes.data);
      setBuses(busesRes.data);
    } catch (err) {
      console.error("Erreur lors du chargement des données de planification", err);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/admin/voyages`, {
        id_ligne: form.id_ligne,
        id_bus: form.id_bus,
        date_depart: form.date_depart,
        date_arrivee_prevue: form.date_arrivee_prevue || null
      });

      setForm({ id_ligne: '', id_bus: '', date_depart: '', date_arrivee_prevue: '' });
      loadAllData();
      alert("Voyage planifié et ouvert à la vente avec succès !");
    } catch (err) {
      alert(err.response?.data?.detail || "Erreur lors de la planification du voyage");
    } finally {
      setLoading(false);
    }
  };

  const formatStatut = (statut) => {
    const badges = {
      en_preparation: "text-amber-700 bg-amber-500/10 border-amber-600/30",
      en_cours: "text-blue-700 bg-blue-500/10 border-blue-600/30",
      termine: "text-emerald-700 bg-emerald-500/10 border-emerald-600/30",
      annule: "text-rose-700 bg-rose-500/10 border-rose-600/30"
    };
    return badges[statut] || "text-gray-600 bg-gray-500/10";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start animate-fade-in font-sans pb-12">
      
      {/* ================= PARCHEMIN 1 : SPACE-TIME JUTSU SCROLL (FORMULAIRE) ================= */}
      <div className="flex flex-col w-full transition-all duration-300">
        
        {/* ÉTAT FERMÉ */}
        {!isFormOpen && (
          <div 
            onClick={() => setIsFormOpen(true)}
            className="relative h-16 w-full bg-gradient-to-b from-[#1e1b4b] via-[#312e81] to-[#1e1b4b] border-t border-[#818cf8]/40 cursor-pointer rounded-sm shadow-xl flex items-center justify-center group select-none hover:scale-[1.02] transition-all"
          >
            {/* Embouts en Acier Noirci / Platine du Hiraishin */}
            <div className="absolute left-0 w-3 h-20 bg-gradient-to-b from-[#94a3b8] via-[#475569] to-[#1e293b] -translate-x-3 rounded-[3px] shadow-md border-l border-white/20"></div>
            <div className="absolute right-0 w-3 h-20 bg-gradient-to-b from-[#94a3b8] via-[#475569] to-[#1e293b] translate-x-3 rounded-[3px] shadow-md border-r border-white/20"></div>
            
            <div className="absolute left-0 w-2 h-12 bg-[#0f172a] -translate-x-5 rounded-l-sm"></div>
            <div className="absolute right-0 w-2 h-12 bg-[#0f172a] translate-x-5 rounded-r-sm"></div>

            <span className="text-[#e0e7ff] font-black uppercase tracking-[0.2em] text-xs italic drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)] flex items-center gap-2">
              <PlusCircle size={16} className="text-[#818cf8] group-hover:rotate-90 transition-all" /> 
              Déployer l'Axe Temporel
            </span>
          </div>
        )}

        {/* ÉTAT OUVERT */}
        <div className={`transition-all duration-500 ease-in-out overflow-hidden ${isFormOpen ? 'max-h-[850px] opacity-100' : 'max-h-0 opacity-0'}`}>
          {isFormOpen && (
            <div className="relative flex flex-col w-full filter drop-shadow(0 10px 15px rgba(0,0,0,0.2))">
              
              {/* Rouleau supérieur */}
              <div className="h-8 w-full bg-gradient-to-b from-[#1e1b4b] via-[#312e81] to-[#1e1b4b] border-t border-[#818cf8]/40 relative z-20 rounded-t-sm">
                <div className="absolute left-0 w-3 h-10 bg-gradient-to-b from-[#94a3b8] via-[#475569] to-[#1e293b] -translate-x-3 -top-1 rounded-[3px]"></div>
                <div className="absolute right-0 w-3 h-10 bg-gradient-to-b from-[#94a3b8] via-[#475569] to-[#1e293b] -translate-x-[-12px] -top-1 rounded-[3px]"></div>
              </div>

              {/* Corps Parchemin de Soie Éthérée */}
              <div className="flex-1 bg-gradient-to-r from-[#f8fafc]/95 via-[#eef2f6]/95 to-[#f8fafc]/95 text-indigo-950 p-6 border-x-[3px] border-double border-[#4f46e5]/50 border-b-[6px] border-b-[#4f46e5]/60 relative px-8 shadow-inner z-10">
                <div className="absolute top-2 bottom-2 left-2 right-2 border border-[#4f46e5]/10 pointer-events-none"></div>
                
                <div className="flex justify-between items-center mb-6 border-b-2 border-[#4f46e5]/20 pb-2">
                  <h3 className="font-black italic text-sm tracking-wider uppercase text-[#312e81] flex items-center gap-2">
                    <ShieldAlert size={16} className="text-[#6366f1]" /> Matrice de Planification
                  </h3>
                  <button 
                    onClick={() => setIsFormOpen(false)}
                    className="text-xs font-black uppercase tracking-wider text-indigo-900 hover:text-white transition-all bg-[#4f46e5]/10 hover:bg-indigo-800 px-3 py-1 border border-[#4f46e5]/30 rounded-sm"
                  >
                    Enrouler
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
                  {/* Sélection de l'axe routier */}
                  <div>
                    <label className="block text-[10px] font-black text-[#312e81] uppercase tracking-widest mb-1">Axe Routier (Ligne) *</label>
                    <select
                      className="w-full bg-indigo-900/5 text-slate-900 p-2.5 outline-none text-sm border-b-2 border-[#4f46e5]/30 focus:border-[#312e81] font-bold transition-all cursor-pointer"
                      value={form.id_ligne}
                      onChange={e => setForm({ ...form, id_ligne: e.target.value })}
                      required
                    >
                      <option value="" className="bg-[#f8fafc]">-- Choisir l'itinéraire --</option>
                      {lignes.map(ligne => (
                        <option key={ligne.id} value={ligne.id} className="bg-[#f8fafc]">
                          {ligne.agence_depart?.ville} ➔ {ligne.agence_destination?.ville} ({ligne.prix_ticket_passager}$)
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Sélection du Bus */}
                  <div>
                    <label className="block text-[10px] font-black text-[#312e81] uppercase tracking-widest mb-1">Bus Assigné *</label>
                    <select
                      className="w-full bg-indigo-900/5 text-slate-900 p-2.5 outline-none text-sm border-b-2 border-[#4f46e5]/30 focus:border-[#312e81] font-bold transition-all cursor-pointer"
                      value={form.id_bus}
                      onChange={e => setForm({ ...form, id_bus: e.target.value })}
                      required
                    >
                      <option value="" className="bg-[#f8fafc]">-- Sélectionner le matériel --</option>
                      {buses.map(bus => {
                        const estDisponible = bus.statut === 'disponible';
                        return (
                          <option 
                            key={bus.id} 
                            value={bus.id}
                            disabled={!estDisponible}
                            className="bg-[#f8fafc]"
                          >
                            {bus.modele || "Bus Classic"} [{bus.numero_plaque}] — {bus.capacite_passagers} pl. {!estDisponible ? `(${bus.statut})` : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {/* Date & Heure de Départ */}
                  <div>
                    <label className="block text-[10px] font-black text-[#312e81] uppercase tracking-widest mb-1">Date & Heure de Départ *</label>
                    <input
                      type="datetime-local"
                      className="w-full bg-indigo-900/5 text-slate-900 p-2.5 outline-none text-sm border-b-2 border-[#4f46e5]/30 focus:border-[#312e81] font-bold transition-all cursor-pointer"
                      value={form.date_depart}
                      onChange={e => setForm({ ...form, date_depart: e.target.value })}
                      required
                    />
                  </div>

                  {/* Date & Heure d'arrivée prévue */}
                  <div>
                    <label className="block text-[10px] font-black text-[#4f46e5]/80 uppercase tracking-widest mb-1">Arrivée Prévue (Optionnel)</label>
                    <input
                      type="datetime-local"
                      className="w-full bg-indigo-900/5 text-slate-900 p-2.5 outline-none text-sm border-b-2 border-[#4f46e5]/30 focus:border-[#312e81] font-bold transition-all cursor-pointer"
                      value={form.date_arrivee_prevue}
                      onChange={e => setForm({ ...form, date_arrivee_prevue: e.target.value })}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !form.id_ligne || !form.id_bus}
                    className="w-full bg-gradient-to-r from-[#1e1b4b] to-[#312e81] text-[#e0e7ff] hover:brightness-110 p-2.5 font-black text-xs uppercase tracking-widest transition-all mt-4 border border-[#4f46e5]/40 shadow-md active:scale-[0.98] cursor-pointer disabled:from-gray-400 disabled:to-gray-500 disabled:text-gray-200 disabled:cursor-not-allowed"
                  >
                    {loading ? "Invocation Spatiale..." : "Publier le programme"}
                  </button>
                </form>
              </div>

            </div>
          )}
        </div>
      </div>

      {/* ================= PARCHEMIN 2 : TOAD INVOCATION SCROLL (MYŌBOKU ERMITE LISTE) ================= */}
      <div className="lg:col-span-2 flex flex-col w-full transition-all duration-300">
        
        {/* ÉTAT FERMÉ */}
        {!isListOpen && (
          <div 
            onClick={() => setIsListOpen(true)}
            className="relative h-16 w-full bg-gradient-to-b from-[#7c2d12] via-[#ea580c] to-[#7c2d12] border-t border-[#fdba74]/50 cursor-pointer rounded-sm shadow-xl flex items-center justify-center group select-none hover:scale-[1.01] transition-all"
          >
            {/* Rouleaux massifs Or et Bois Sacré */}
            <div className="absolute left-0 w-3 h-20 bg-gradient-to-b from-[#eab308] via-[#ca8a04] to-[#854d0e] -translate-x-3 rounded-[2px] shadow-md border-l border-white/20"></div>
            <div className="absolute right-0 w-3 h-20 bg-gradient-to-b from-[#eab308] via-[#ca8a04] to-[#854d0e] translate-x-3 rounded-[2px] shadow-md border-r border-white/20"></div>
            
            <div className="absolute left-0 w-2 h-10 bg-[#431407] -translate-x-5"></div>
            <div className="absolute right-0 w-2 h-10 bg-[#431407] translate-x-5"></div>

            <span className="text-[#fff7ed] font-black uppercase tracking-[0.2em] text-xs italic drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] flex items-center gap-2">
              <Calendar size={16} className="text-[#fde047]" /> 
              Ouvrir le Grand Parchemin des Voyages ({voyages.length})
            </span>
          </div>
        )}

        {/* ÉTAT OUVERT */}
        <div className={`transition-all duration-500 ease-in-out overflow-hidden ${isListOpen ? 'max-h-[950px] opacity-100' : 'max-h-0 opacity-0'}`}>
          {isListOpen && (
            <div className="relative flex flex-col w-full filter drop-shadow(0 12px 25px rgba(0,0,0,0.22))">
              
              {/* Rouleau supérieur Sage Mode */}
              <div className="h-8 w-full bg-gradient-to-b from-[#7c2d12] via-[#ea580c] to-[#7c2d12] border-t border-[#fdba74]/40 relative z-20 rounded-t-sm">
                <div className="absolute left-0 w-3 h-10 bg-gradient-to-b from-[#eab308] via-[#ca8a04] to-[#854d0e] -translate-x-3 -top-1 rounded-[2px]"></div>
                <div className="absolute right-0 w-3 h-10 bg-gradient-to-b from-[#eab308] via-[#ca8a04] to-[#854d0e] -translate-x-[-12px] -top-1 rounded-[2px]"></div>
              </div>

              {/* Corps Parchemin Myōboku - Papier de riz ancestral lourd */}
              <div className="flex-1 bg-gradient-to-b from-[#fffaf1]/95 via-[#fdf2d7]/95 to-[#f7e3b3]/95 text-[#431407] p-6 border-x-2 border-dashed border-[#ca8a04] border-b-4 border-b-[#ca8a04] rounded-b-[14px_6px] relative px-8 overflow-x-auto shadow-inner z-10">
                
                <div className="flex justify-between items-center mb-6 border-b border-[#ca8a04]/40 pb-2">
                  <div className="flex items-center gap-4">
                    <h3 className="font-black italic text-sm tracking-wider uppercase text-[#7c2d12]">
                      Chronique des Convois Planifiés
                    </h3>
                    <button
                      onClick={(e) => { e.stopPropagation(); loadAllData(); }}
                      className="text-[#ca8a04] hover:text-[#7c2d12] transition-all p-1"
                      title="Flux de Chakra synchrone"
                    >
                      <RefreshCw size={14} />
                    </button>
                  </div>
                  <button 
                    onClick={() => setIsListOpen(false)}
                    className="text-xs font-black uppercase tracking-wider text-[#7c2d12] hover:text-black transition-all bg-[#7c2d12]/10 hover:bg-[#7c2d12]/20 px-3 py-1 border border-[#ca8a04]/40 rounded-sm"
                  >
                    Enrouler
                  </button>
                </div>

                <table className="w-full text-left border-collapse relative z-10">
                  <thead>
                    <tr className="text-[#7c2d12]/70 text-[10px] uppercase tracking-[0.15em] border-b border-[#ca8a04]/30">
                      <th className="pb-3 pl-2 font-black">Détails Voyage & Itinéraire</th>
                      <th className="pb-3 font-black">Véhicule</th>
                      <th className="pb-3 text-center font-black">Départ</th>
                      <th className="pb-3 text-center font-black">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ca8a04]/20">
                    {voyages.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="text-center py-12 text-[#7c2d12]/50 text-xs uppercase font-bold tracking-widest italic">
                          Aucun déplacement scellé dans ce manuscrit.
                        </td>
                      </tr>
                    ) : (
                      voyages.map((voyage) => (
                        <tr key={voyage.id} className="hover:bg-[#ea580c]/5 transition-all duration-200">
                          {/* Itinéraire */}
                          <td className="p-3">
                            <div className="flex items-center gap-2 text-slate-950 font-black font-mono text-sm uppercase">
                              <span>{voyage.ligne?.agence_depart?.ville}</span>
                              <Route size={14} className="text-[#ea580c]" />
                              <span>{voyage.ligne?.agence_destination?.ville}</span>
                            </div>
                            <span className="text-[10px] text-[#7c2d12]/70 font-bold block italic">
                              Billet : {voyage.ligne?.prix_ticket_passager}$ | Fret : {voyage.ligne?.prix_fret_par_kg}$/Kg
                            </span>
                          </td>

                          {/* Véhicule */}
                          <td className="p-3 text-gray-800">
                            <div className="flex items-center gap-1 text-xs font-black font-mono">
                              <Bus size={13} className="text-[#ca8a04]" />
                              <span>{voyage.bus?.numero_plaque}</span>
                            </div>
                            <span className="text-[11px] text-[#7c2d12]/60 font-semibold block">
                              {voyage.bus?.modele || 'Classic'} ({voyage.bus?.capacite_passagers} pl.)
                            </span>
                          </td>

                          {/* Départ */}
                          <td className="p-3 text-center">
                            <div className="flex items-center justify-center gap-1 text-slate-950 font-black text-xs font-mono">
                              <Clock size={13} className="text-[#ea580c]" />
                              {new Date(voyage.date_depart).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                            </div>
                            <span className="text-[11px] text-[#7c2d12]/60 font-bold block italic">
                              à {new Date(voyage.date_depart).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </td>

                          {/* Statut */}
                          <td className="p-3 text-center">
                            <span className={`px-2.5 py-1 rounded border text-[10px] font-black uppercase tracking-widest ${formatStatut(voyage.statut)}`}>
                              {voyage.statut === 'en_preparation' ? 'Préparation' : voyage.statut.replace('_', ' ')}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default VoyagesManagement;