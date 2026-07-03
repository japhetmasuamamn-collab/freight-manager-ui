import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PlusCircle, Route, RefreshCw, ArrowRight } from 'lucide-react';

const LignesManagement = () => {
  const [lignes, setLignes] = useState([]);
  const [agences, setAgences] = useState([]); 
  const [loading, setLoading] = useState(false);
  
  // Prise en charge des nouvelles colonnes de devises avec FC par défaut
  const [form, setForm] = useState({
    id_agence_depart: '',
    id_agence_destination: '',
    prix_ticket_passager: '',
    devise_ticket: 'FC',
    prix_fret_par_kg: '',
    devise_fret: 'FC'
  });

  // États pour gérer l'ouverture/fermeture des parchemins shinobi
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isListOpen, setIsListOpen] = useState(false);

  const loadData = async () => {
    try {
      const [lignesRes, agencesRes] = await Promise.all([
        axios.get(`${import.meta.env.VITE_API_URL}/admin/lignes`),
        axios.get(`${import.meta.env.VITE_API_URL}/admin/agences-options`)
      ]);
      setLignes(lignesRes.data);
      setAgences(agencesRes.data);
    } catch (err) {
      console.error("Erreur lors du chargement des données", err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/admin/lignes`, {
        id_agence_depart: form.id_agence_depart,
        id_agence_destination: form.id_agence_destination,
        prix_ticket_passager: parseFloat(form.prix_ticket_passager),
        devise_ticket: form.devise_ticket,
        prix_fret_par_kg: parseFloat(form.prix_fret_par_kg),
        devise_fret: form.devise_fret
      });
      
      setForm({ 
        id_agence_depart: '', 
        id_agence_destination: '', 
        prix_ticket_passager: '', 
        devise_ticket: 'FC', 
        prix_fret_par_kg: '', 
        devise_fret: 'FC' 
      });
      loadData();
      alert("Ligne de transport ajoutée avec succès !");
    } catch (err) {
      alert(err.response?.data?.detail || "Erreur lors de l'ajout de la ligne");
    } finally {
      loading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start animate-fade-in font-sans pb-12">
      
      {/* ================= PARCHEMIN 1 : STYLE JADE ÉRUDIT (FORMULAIRE) ================= */}
      <div className="flex flex-col w-full transition-all duration-300">
        
        {/* ÉTAT FERMÉ */}
        {!isFormOpen && (
          <div 
            onClick={() => setIsFormOpen(true)}
            className="relative h-16 w-full bg-gradient-to-b from-[#164e63] via-[#0e7490] to-[#155e75] border-t border-[#22d3ee]/40 cursor-pointer rounded-sm shadow-xl flex items-center justify-center group select-none hover:scale-[1.02] transition-all"
          >
            <div className="absolute left-0 w-3 h-20 bg-gradient-to-b from-[#854d0e] via-[#ca8a04] to-[#713f12] -translate-x-3 rounded-[3px] shadow-md border-l border-white/20"></div>
            <div className="absolute right-0 w-3 h-20 bg-gradient-to-b from-[#854d0e] via-[#ca8a04] to-[#713f12] translate-x-3 rounded-[3px] shadow-md border-r border-white/20"></div>
            <div className="absolute left-0 w-2 h-12 bg-[#713f12] -translate-x-5 rounded-l-sm"></div>
            <div className="absolute right-0 w-2 h-12 bg-[#713f12] translate-x-5 rounded-r-sm"></div>

            <span className="text-[#cffafe] font-black uppercase tracking-[0.2em] text-xs italic drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)] flex items-center gap-2">
              <PlusCircle size={16} className="text-[#22d3ee] group-hover:rotate-90 transition-all" /> 
              Tracer un Nouvel Axe
            </span>
          </div>
        )}

        {/* ÉTAT OUVERT */}
        <div className={`transition-all duration-500 ease-in-out overflow-hidden ${isFormOpen ? 'max-h-[850px] opacity-100' : 'max-h-0 opacity-0'}`}>
          {isFormOpen && (
            <div className="relative flex flex-col w-full filter drop-shadow(0 10px 15px rgba(0,0,0,0.15))">
              <div className="h-8 w-full bg-gradient-to-b from-[#164e63] via-[#0e7490] to-[#155e75] border-t border-[#22d3ee]/40 relative z-20 rounded-t-sm">
                <div className="absolute left-0 w-3 h-10 bg-gradient-to-b from-[#854d0e] via-[#ca8a04] to-[#713f12] -translate-x-3 -top-1 rounded-[3px]"></div>
                <div className="absolute right-0 w-3 h-10 bg-gradient-to-b from-[#854d0e] via-[#ca8a04] to-[#713f12] -translate-x-[-12px] -top-1 rounded-[3px]"></div>
              </div>

              <div className="flex-1 bg-gradient-to-r from-[#f0f9ff]/95 via-[#f8fafc]/95 to-[#f0f9ff]/95 text-cyan-950 p-6 border-x-[3px] border-double border-[#0e7490]/60 border-b-[6px] border-b-[#0e7490]/70 relative px-8 shadow-inner z-10">
                <div className="absolute top-2 bottom-2 left-2 right-2 border border-[#0e7490]/10 pointer-events-none"></div>
                
                <div className="flex justify-between items-center mb-6 border-b-2 border-[#0e7490]/20 pb-2">
                  <h3 className="font-black italic text-sm tracking-wider uppercase text-[#164e63] flex items-center gap-2">
                    <Route size={16} className="text-[#0e7490]" /> Décret de Cartographie
                  </h3>
                  <button 
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="text-xs font-black uppercase tracking-wider text-cyan-900 hover:text-white transition-all bg-[#0e7490]/10 hover:bg-cyan-800 px-3 py-1 border border-[#0e7490]/30 rounded-sm"
                  >
                    Enrouler
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
                  <div>
                    <label className="block text-[10px] font-black text-[#164e63] uppercase tracking-widest mb-1">Agence de Départ *</label>
                    <select
                      className="w-full bg-cyan-900/5 text-slate-900 p-2.5 outline-none text-sm border-b-2 border-[#0e7490]/40 focus:border-[#164e63] font-bold transition-all cursor-pointer"
                      value={form.id_agence_depart}
                      onChange={e => setForm({...form, id_agence_depart: e.target.value, id_agence_destination: ''})}
                      required
                    >
                      <option value="" className="bg-[#f8fafc]">-- Sélectionner une agence --</option>
                      {agences.map(agence => (
                        <option key={agence.id} value={agence.id} className="bg-[#f8fafc]">
                          {agence.ville} ({agence.nom_agence})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-[#164e63] uppercase tracking-widest mb-1">Agence de Destination *</label>
                    <select
                      className="w-full bg-cyan-900/5 text-slate-900 p-2.5 outline-none text-sm border-b-2 border-[#0e7490]/40 focus:border-[#164e63] font-bold transition-all cursor-pointer disabled:opacity-50"
                      value={form.id_agence_destination}
                      onChange={e => setForm({...form, id_agence_destination: e.target.value})}
                      disabled={!form.id_agence_depart}
                      required
                    >
                      <option value="" className="bg-[#f8fafc]">-- Sélectionner une agence --</option>
                      {agences
                        .filter(agence => agence.id !== form.id_agence_depart)
                        .map(agence => (
                          <option key={agence.id} value={agence.id} className="bg-[#f8fafc]">
                            {agence.ville} ({agence.nom_agence})
                          </option>
                        ))}
                    </select>
                  </div>

                  {/* Prix Billet avec Devise Dynamique */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="block text-[10px] font-black text-[#164e63] uppercase tracking-widest mb-1">Ticket Billet</label>
                      <input 
                        type="number" 
                        placeholder="Ex: 35" 
                        className="w-full bg-cyan-900/5 text-slate-900 p-2.5 outline-none text-sm border-b-2 border-[#0e7490]/40 focus:border-[#164e63] font-bold transition-all" 
                        value={form.prix_ticket_passager} 
                        onChange={e => setForm({...form, prix_ticket_passager: e.target.value})} 
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-[#164e63] uppercase tracking-widest mb-1">Devise</label>
                      <select
                        className="w-full bg-cyan-900/5 text-slate-900 p-2.5 outline-none text-sm border-b-2 border-[#0e7490]/40 focus:border-[#164e63] font-bold transition-all cursor-pointer"
                        value={form.devise_ticket}
                        onChange={e => setForm({...form, devise_ticket: e.target.value})}
                      >
                        <option value="FC">FC</option>
                        <option value="USD">USD</option>
                      </select>
                    </div>
                  </div>

                  {/* Prix Fret avec Devise Dynamique */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="block text-[10px] font-black text-[#164e63] uppercase tracking-widest mb-1">Fret / Kg</label>
                      <input 
                        type="number" 
                        step="0.01"
                        placeholder="Ex: 0.5" 
                        className="w-full bg-cyan-900/5 text-slate-900 p-2.5 outline-none text-sm border-b-2 border-[#0e7490]/40 focus:border-[#164e63] font-bold transition-all" 
                        value={form.prix_fret_par_kg} 
                        onChange={e => setForm({...form, prix_fret_par_kg: e.target.value})} 
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-[#164e63] uppercase tracking-widest mb-1">Devise</label>
                      <select
                        className="w-full bg-cyan-900/5 text-slate-900 p-2.5 outline-none text-sm border-b-2 border-[#0e7490]/40 focus:border-[#164e63] font-bold transition-all cursor-pointer"
                        value={form.devise_fret}
                        onChange={e => setForm({...form, devise_fret: e.target.value})}
                      >
                        <option value="FC">FC</option>
                        <option value="USD">USD</option>
                      </select>
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={loading || !form.id_agence_depart || !form.id_agence_destination} 
                    className="w-full bg-gradient-to-r from-[#164e63] to-[#0e7490] text-[#cffafe] hover:brightness-110 p-2.5 font-black text-xs uppercase tracking-widest transition-all mt-4 border border-[#0e7490]/40 shadow-md active:scale-[0.98] cursor-pointer disabled:from-gray-400 disabled:to-gray-500 disabled:text-gray-200 disabled:cursor-not-allowed"
                  >
                    {loading ? "Incrustation du Sceau..." : "Enregistrer l'axe routier"}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= PARCHEMIN 2 : STYLE CARNET DE L'EXPLORATEUR (LISTE) ================= */}
      <div className="lg:col-span-2 flex flex-col w-full transition-all duration-300">
        
        {/* ÉTAT FERMÉ */}
        {!isListOpen && (
          <div 
            onClick={() => setIsListOpen(true)}
            className="relative h-16 w-full bg-gradient-to-b from-[#5c3e21] via-[#452c16] to-[#2e1c0c] border-t border-[#8c6239] cursor-pointer rounded-sm shadow-xl flex items-center justify-center group select-none hover:scale-[1.01] transition-all"
          >
            <div className="absolute left-0 w-3 h-20 bg-gradient-to-b from-[#8c6239] to-[#2e1c0c] -translate-x-3 rounded-[2px] shadow-md border-l border-white/10"></div>
            <div className="absolute right-0 w-3 h-20 bg-gradient-to-b from-[#8c6239] to-[#2e1c0c] translate-x-3 rounded-[2px] shadow-md border-r border-white/10"></div>
            <div className="absolute left-0 w-2 h-10 bg-[#1f1105] -translate-x-5"></div>
            <div className="absolute right-0 w-2 h-10 bg-[#1f1105] translate-x-5"></div>

            <span className="text-[#ebdcb9] font-black uppercase tracking-[0.2em] text-xs italic drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] flex items-center gap-2">
              <Route size={16} className="text-[#d4b26f]" /> 
              Ouvrir le Registre des Voies Commerciales ({lignes.length})
            </span>
          </div>
        )}

        {/* ÉTAT OUVERT */}
        <div className={`transition-all duration-500 ease-in-out overflow-hidden ${isListOpen ? 'max-h-[900px] opacity-100' : 'max-h-0 opacity-0'}`}>
          {isListOpen && (
            <div className="relative flex flex-col w-full filter drop-shadow(0 12px 20px rgba(0,0,0,0.2))">
              <div className="h-8 w-full bg-gradient-to-b from-[#5c3e21] via-[#452c16] to-[#2e1c0c] border-t border-[#8c6239] relative z-20 rounded-t-sm">
                <div className="absolute left-0 w-3 h-10 bg-gradient-to-b from-[#8c6239] to-[#2e1c0c] -translate-x-3 -top-1 rounded-[2px]"></div>
                <div className="absolute right-0 w-3 h-10 bg-gradient-to-b from-[#8c6239] to-[#2e1c0c] -translate-x-[-12px] -top-1 rounded-[2px]"></div>
              </div>

              <div className="flex-1 bg-gradient-to-b from-[#fbf7ee]/95 via-[#f3e9d2]/95 to-[#ebd6a9]/95 text-[#4a3525] p-6 border-x-2 border-dashed border-[#bfa37a] border-b-4 border-b-[#bfa37a] relative px-8 overflow-x-auto shadow-inner z-10">
                <div className="flex justify-between items-center mb-6 border-b border-[#bfa37a]/40 pb-2">
                  <div className="flex items-center gap-4">
                    <h3 className="font-black italic text-sm tracking-wider uppercase text-[#5c3e21]">
                      Grand Livre des Axes Routiers
                    </h3>
                    <button 
                      onClick={(e) => { e.stopPropagation(); loadData(); }}
                      className="text-[#bfa37a] hover:text-[#5c3e21] transition-all p-1"
                      title="Synchroniser avec la boussole"
                    >
                      <RefreshCw size={14} />
                    </button>
                  </div>
                  <button 
                    onClick={() => setIsListOpen(false)}
                    className="text-xs font-black uppercase tracking-wider text-[#5c3e21] hover:text-black transition-all bg-[#5c3e21]/10 hover:bg-[#5c3e21]/20 px-3 py-1 border border-[#bfa37a]/40 rounded-sm"
                  >
                    Enrouler
                  </button>
                </div>

                <table className="w-full text-left border-collapse relative z-10">
                  <thead>
                    <tr className="text-[#5c3e21]/70 text-[10px] uppercase tracking-[0.15em] border-b border-[#bfa37a]/40">
                      <th className="pb-3 pl-2 font-black">Itinéraire (Villes & Agences)</th>
                      <th className="pb-3 text-center font-black">Prix Billet</th>
                      <th className="pb-3 text-center font-black">Prix Fret</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#bfa37a]/20">
                    {lignes.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="text-center py-12 text-[#5c3e21]/50 text-xs uppercase font-bold tracking-widest italic">
                          Aucun axe tracé dans ce manuscrit.
                        </td>
                      </tr>
                    ) : (
                      lignes.map((ligne) => {
                        // Tolérance aux schémas : Extraction des noms plats ou imbriqués
                        const vDep = ligne.id_agence_depart_nom || ligne.agence_depart?.ville || "Départ";
                        const nDep = ligne.agence_depart?.nom_agence || "Axe Initial";
                        
                        const vDest = ligne.id_agence_destination_nom || ligne.agence_destination?.ville || "Destination";
                        const nDest = ligne.agence_destination?.nom_agence || "Axe Final";

                        // Extraction des devises dynamiques ou fallback 'FC'
                        const devTicket = ligne.devise_ticket || 'FC';
                        const devFret = ligne.devise_fret || 'FC';

                        return (
                          <tr key={ligne.id} className="hover:bg-[#5c3e21]/5 transition-all duration-200">
                            <td className="p-3 text-gray-800">
                              <div className="flex items-center gap-2">
                                <div>
                                  <span className="text-slate-950 font-black font-mono text-sm uppercase">{vDep}</span>
                                  <span className="text-[10px] text-[#5c3e21]/60 font-bold block italic">{nDep}</span>
                                </div>
                                <ArrowRight size={14} className="text-[#bfa37a] mx-2 animate-pulse" /> 
                                <div>
                                  <span className="text-slate-950 font-black font-mono text-sm uppercase">{vDest}</span>
                                  <span className="text-[10px] text-[#5c3e21]/60 font-bold block italic">{nDest}</span>
                                </div>
                              </div>
                            </td>
                            <td className="p-3 text-center font-mono font-black text-emerald-800 text-sm">
                              {ligne.prix_ticket_passager} {devTicket}
                            </td>
                            <td className="p-3 text-center font-mono font-bold text-[#5c3e21] text-xs">
                              {ligne.prix_fret_par_kg} {devFret} / Kg
                            </td>
                          </tr>
                        );
                      })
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

export default LignesManagement;