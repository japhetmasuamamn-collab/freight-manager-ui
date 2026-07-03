import React, { useState } from 'react';
import { PlusCircle, Truck, RefreshCw, Users, ShieldAlert } from 'lucide-react';

const BusManagement = ({ buses, fetchBuses, form, setForm, handleSubmit, loading }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isListOpen, setIsListOpen] = useState(false);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start animate-fade-in font-sans pb-12">
      
      {/* ================= PARCHEMIN 1 : STYLE IMPÉRIAL (AJOUT) ================= */}
      <div className="flex flex-col w-full transition-all duration-300">
        
        {/* ÉTAT FERMÉ */}
        {!isFormOpen && (
          <div 
            onClick={() => setIsFormOpen(true)}
            className="relative h-16 w-full bg-gradient-to-b from-[#b82e2e] via-[#861616] to-[#4d0a0a] border-t border-[#e65c5c] cursor-pointer rounded-sm shadow-xl flex items-center justify-center group select-none hover:scale-[1.02] transition-all"
          >
            {/* Embouts Dorés Royaux */}
            <div className="absolute left-0 w-3 h-20 bg-gradient-to-b from-[#ffe07d] via-[#cca025] to-[#6e540b] -translate-x-3 rounded-[3px] shadow-md border-l border-white/20"></div>
            <div className="absolute right-0 w-3 h-20 bg-gradient-to-b from-[#ffe07d] via-[#cca025] to-[#6e540b] translate-x-3 rounded-[3px] shadow-md border-r border-white/20"></div>
            
            {/* Petites pointes d'axes */}
            <div className="absolute left-0 w-2 h-12 bg-[#cca025] -translate-x-5 rounded-l-sm"></div>
            <div className="absolute right-0 w-2 h-12 bg-[#cca025] translate-x-5 rounded-r-sm"></div>

            <span className="text-[#ffe07d] font-black uppercase tracking-[0.2em] text-xs italic drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)] flex items-center gap-2">
              <PlusCircle size={16} className="text-[#ffe07d] group-hover:rotate-90 transition-all" /> 
              Dérouler le Sceau d'Ajout
            </span>
          </div>
        )}

        {/* ÉTAT OUVERT */}
        <div className={`transition-all duration-500 ease-in-out overflow-hidden ${isFormOpen ? 'max-h-[700px] opacity-100' : 'max-h-0 opacity-0'}`}>
          {isFormOpen && (
            <div className="relative flex flex-col w-full filter drop-shadow(0 10px 15px rgba(0,0,0,0.2))">
              
              {/* Rouleau supérieur */}
              <div className="h-8 w-full bg-gradient-to-b from-[#b82e2e] via-[#861616] to-[#4d0a0a] border-t border-[#e65c5c] relative z-20 rounded-t-sm">
                <div className="absolute left-0 w-3 h-10 bg-gradient-to-b from-[#ffe07d] via-[#cca025] to-[#6e540b] -translate-x-3 -top-1 rounded-[3px]"></div>
                <div className="absolute right-0 w-3 h-10 bg-gradient-to-b from-[#ffe07d] via-[#cca025] to-[#6e540b] -translate-x-[-12px] -top-1 rounded-[3px]"></div>
              </div>

              {/* Corps Impérial - Fond s'adaptant à l'index */}
              <div className="flex-1 bg-gradient-to-r from-[#f4ecd8]/95 via-[#fffbf2]/95 to-[#f4ecd8]/95 text-amber-950 p-6 border-x-[3px] border-double border-[#cca025] border-b-[6px] border-b-[#cca025] relative px-8 shadow-inner z-10">
                <div className="absolute top-2 bottom-2 left-2 right-2 border border-[#cca025]/30 pointer-events-none"></div>
                
                <div className="flex justify-between items-center mb-6 border-b-2 border-[#cca025]/40 pb-2">
                  <h3 className="font-black italic text-sm tracking-wider uppercase text-[#861616] flex items-center gap-2">
                    <ShieldAlert size={16} className="text-[#cca025]" /> Parchemin d'Ajout
                  </h3>
                  <button 
                    onClick={() => setIsFormOpen(false)}
                    className="text-xs font-black uppercase tracking-wider text-red-800 hover:text-white transition-all bg-[#ffe07d]/40 hover:bg-red-800 px-3 py-1 border border-[#cca025]/50 rounded-sm"
                  >
                    Enrouler
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
                  <div>
                    <label className="block text-[10px] font-black text-[#861616] uppercase tracking-widest mb-1">Sceau de Plaque *</label>
                    <input 
                      type="text" 
                      placeholder="EX: 1234AB05" 
                      className="w-full bg-amber-900/5 text-slate-900 placeholder-amber-950/40 p-2 outline-none text-sm font-mono border-b-2 border-[#cca025]/60 focus:border-[#861616] font-bold transition-all" 
                      value={form.numero_plaque} 
                      onChange={e => setForm({...form, numero_plaque: e.target.value})} 
                      required 
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-[#4d0a0a]/80 uppercase tracking-widest mb-1">Modèle de l'Engin</label>
                    <input 
                      type="text" 
                      placeholder="EX: MERCEDES, KING LONG" 
                      className="w-full bg-amber-900/5 text-slate-900 placeholder-amber-950/40 p-2 outline-none text-sm border-b-2 border-[#cca025]/60 focus:border-[#861616] font-bold transition-all uppercase" 
                      value={form.modele} 
                      onChange={e => setForm({...form, modele: e.target.value})} 
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-[#4d0a0a]/80 uppercase tracking-widest mb-1">Fret (Kg)</label>
                      <input 
                        type="number" 
                        placeholder="5000" 
                        className="w-full bg-amber-900/5 text-slate-900 placeholder-amber-950/40 p-2 outline-none text-sm border-b-2 border-[#cca025]/60 focus:border-[#861616] font-bold transition-all" 
                        value={form.capacite_colis_kg} 
                        onChange={e => setForm({...form, capacite_colis_kg: e.target.value})} 
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-[#4d0a0a]/80 uppercase tracking-widest mb-1">Escouade (Sièges)</label>
                      <input 
                        type="number" 
                        placeholder="55" 
                        className="w-full bg-amber-900/5 text-slate-900 placeholder-amber-950/40 p-2 outline-none text-sm border-b-2 border-[#cca025]/60 focus:border-[#861616] font-bold transition-all" 
                        value={form.capacite_passagers} 
                        onChange={e => setForm({...form, capacite_passagers: e.target.value})} 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-[#4d0a0a]/80 uppercase tracking-widest mb-1">État de Disponibilité</label>
                    <select 
                      className="w-full bg-amber-900/5 text-slate-900 p-2 outline-none text-sm border-b-2 border-[#cca025]/60 focus:border-[#861616] font-bold transition-all cursor-pointer" 
                      value={form.statut} 
                      onChange={e => setForm({...form, statut: e.target.value})}
                    >
                      <option value="disponible" className="bg-[#f4ecd8]">DISPONIBLE</option>
                      <option value="en_voyage" className="bg-[#f4ecd8]">EN VOYAGE</option>
                      <option value="maintenance" className="bg-[#f4ecd8]">MAINTENANCE</option>
                    </select>
                  </div>

                  <button 
                    type="submit" 
                    disabled={loading} 
                    className="w-full bg-gradient-to-r from-[#b82e2e] to-[#861616] text-[#ffe07d] hover:brightness-110 p-2.5 font-black text-xs uppercase tracking-widest transition-all mt-4 border border-[#cca025]/50 shadow-md active:scale-[0.98] cursor-pointer"
                  >
                    {loading ? "Sceau en cours..." : "Valider l'Inscription"}
                  </button>
                </form>
              </div>

            </div>
          )}
        </div>
      </div>

      {/* ================= PARCHEMIN 2 : STYLE VIEUX GRIMOIRE (REGISTRE) ================= */}
      <div className="lg:col-span-2 flex flex-col w-full transition-all duration-300">
        
        {/* ÉTAT FERMÉ */}
        {!isListOpen && (
          <div 
            onClick={() => setIsListOpen(true)}
            className="relative h-16 w-full bg-gradient-to-b from-[#422d1b] via-[#291a0e] to-[#150d07] border-t border-[#614631] cursor-pointer rounded-sm shadow-xl flex items-center justify-center group select-none hover:scale-[1.01] transition-all"
          >
            {/* Embouts en vieux bois */}
            <div className="absolute left-0 w-3 h-20 bg-gradient-to-b from-[#614631] to-[#291a0e] -translate-x-3 rounded-[2px] shadow-md border-l border-white/5"></div>
            <div className="absolute right-0 w-3 h-20 bg-gradient-to-b from-[#614631] to-[#291a0e] translate-x-3 rounded-[2px] shadow-md border-r border-white/5"></div>
            
            <div className="absolute left-0 w-2 h-10 bg-[#150d07] -translate-x-5"></div>
            <div className="absolute right-0 w-2 h-10 bg-[#150d07] translate-x-5"></div>

            <span className="text-[#c5ae82] font-black uppercase tracking-[0.2em] text-xs italic drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] flex items-center gap-2">
              <Truck size={16} className="text-[#c5ae82]" /> 
              Ouvrir le Registre de la Flotte ({buses.length})
            </span>
          </div>
        )}

        {/* ÉTAT OUVERT */}
        <div className={`transition-all duration-500 ease-in-out overflow-hidden ${isListOpen ? 'max-h-[900px] opacity-100' : 'max-h-0 opacity-0'}`}>
          {isListOpen && (
            <div className="relative flex flex-col w-full filter drop-shadow(0 12px 20px rgba(0,0,0,0.25))">
              
              {/* Rouleau supérieur */}
              <div className="h-8 w-full bg-gradient-to-b from-[#422d1b] via-[#291a0e] to-[#150d07] border-t border-[#614631] relative z-20 rounded-t-sm">
                <div className="absolute left-0 w-3 h-10 bg-gradient-to-b from-[#614631] to-[#291a0e] -translate-x-3 -top-1 rounded-[2px]"></div>
                <div className="absolute right-0 w-3 h-10 bg-gradient-to-b from-[#614631] to-[#291a0e] -translate-x-[-12px] -top-1 rounded-[2px]"></div>
              </div>

              {/* Corps Grimoire Antique - Fond parchemin jauni transparent aux extrêmes */}
              <div className="flex-1 bg-gradient-to-b from-[#f5ecd7]/95 via-[#e4d3b2]/95 to-[#c5ae82]/95 text-[#3d2d1f] p-6 border-x-2 border-dashed border-[#9c8357] border-b-2 border-b-[#9c8357] rounded-b-[12px_4px] relative px-8 overflow-x-auto shadow-inner z-10">
                
                <div className="flex justify-between items-center mb-6 border-b border-[#9c8357]/40 pb-2">
                  <div className="flex items-center gap-4">
                    <h3 className="font-black italic text-sm tracking-wider uppercase text-[#422d1b]">
                      Registre Général des Véhicules
                    </h3>
                    <button 
                      onClick={(e) => { e.stopPropagation(); fetchBuses(); }}
                      className="text-[#9c8357] hover:text-[#422d1b] transition-all p-1"
                      title="Rafraîchir les sceaux"
                    >
                      <RefreshCw size={14} />
                    </button>
                  </div>
                  <button 
                    onClick={() => setIsListOpen(false)}
                    className="text-xs font-black uppercase tracking-wider text-[#422d1b] hover:text-black transition-all bg-[#422d1b]/10 hover:bg-[#422d1b]/20 px-3 py-1 border border-[#9c8357]/40 rounded-sm"
                  >
                    Enrouler
                  </button>
                </div>

                <table className="w-full text-left border-collapse relative z-10">
                  <thead>
                    <tr className="text-[#422d1b]/70 text-[10px] uppercase tracking-[0.15em] border-b border-[#9c8357]/30">
                      <th className="pb-3 pl-2 font-black">Sceau de Plaque</th>
                      <th className="pb-3 font-black">Spécification</th>
                      <th className="pb-3 font-black">Fret Charge</th>
                      <th className="pb-3 font-black">Escouade</th>
                      <th className="pb-3 text-center font-black">État</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#9c8357]/20">
                    {buses.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-12 text-[#3d2d1f]/50 text-xs uppercase font-bold tracking-widest italic">
                          Aucune invocation active dans le grimoire.
                        </td>
                      </tr>
                    ) : (
                      buses.map((bus) => (
                        <tr key={bus.id} className="hover:bg-[#422d1b]/5 transition-all duration-200">
                          <td className="py-3.5 pl-2 font-mono font-black text-slate-950 text-sm">
                            {bus.numero_plaque}
                          </td>
                          <td className="py-3.5 text-xs font-bold text-slate-900 uppercase italic">
                            {bus.modele || "—"}
                          </td>
                          <td className="py-3.5 text-xs font-semibold text-slate-800">
                            {bus.capacite_colis_kg ? `${bus.capacite_colis_kg} Kg` : "0 Kg"}
                          </td>
                          <td className="py-3.5 text-xs font-bold text-slate-800">
                            <div className="flex items-center gap-1">
                              <Users size={12} className="text-[#9c8357]" />
                              {bus.capacite_passagers} Places
                            </div>
                          </td>
                          <td className="py-3.5 text-center">
                            <span className={`text-[10px] font-black uppercase tracking-widest ${
                              bus.statut === 'disponible' ? 'text-green-800' :
                              bus.statut === 'en_voyage' ? 'text-blue-800' : 'text-amber-900'
                            }`}>
                              📜 {bus.statut.replace('_', ' ')}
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

export default BusManagement;