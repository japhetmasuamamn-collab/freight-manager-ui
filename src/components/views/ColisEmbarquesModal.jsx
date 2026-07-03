import React, { useState, useEffect } from 'react';
import { X, Skull, Anchor, Weight, QrCode, Tag, Package, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

const ColisEmbarquesModal = ({ isOpen, onClose, voyageId, busPlaque }) => {
  const [colis, setColis] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && voyageId) {
      fetchColisEmbarques();
    }
  }, [isOpen, voyageId]);

  const fetchColisEmbarques = async () => {
    setLoading(true);
    setError(null);
    try {
      const API_URL = import.meta.env.VITE_API_URL;
      const response = await axios.get(`${API_URL}/voyages/${voyageId}/colis-embarques`);
      setColis(response.data);
    } catch (err) {
      console.error("Erreur colis embarqués:", err);
      setError("Impossible de déterrer le manifeste des cargaisons...");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
      
      {/* STRUCTURE DU PARCHEMIN FLOTTANT COMME DANS 1000837054.jpg */}
      <div className="relative w-full max-w-4xl flex items-center justify-center px-4 md:px-8">
        
        {/* ROULEAU DE BOIS GAUCHE (Axe cylindrique) */}
        <div className="absolute left-0 top-4 bottom-4 w-5 bg-gradient-to-r from-[#2c1a04] via-[#5c3a1a] to-[#2c1a04] rounded-sm shadow-[2px_0_10px_rgba(0,0,0,0.5)] z-30 hidden md:block">
          {/* Poignées de l'axe */}
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-3 h-4 bg-[#1a0f02] rounded-t-full border-t border-white/10" />
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-3 h-4 bg-[#1a0f02] rounded-b-full border-b border-white/10" />
        </div>

        {/* CONTENEUR PRINCIPAL DU CORPS DU PARCHEMIN */}
        <motion.div 
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 180 }}
          className="relative w-full max-h-[85vh] overflow-hidden bg-[#e6d5b3] text-[#3a220b] font-serif shadow-[0_0_60px_rgba(0,0,0,0.9)] flex flex-col z-20"
          style={{
            backgroundImage: `radial-gradient(circle at center, transparent 20%, rgba(74,46,18,0.15) 100%)`,
            // Rendu des bordures dentelées/usées imitant le papier déchiré de l'image 1000837054.jpg
            clipPath: 'polygon(0% 2%, 3% 0%, 7% 2%, 15% 1%, 22% 3%, 30% 1%, 38% 2%, 49% 0%, 56% 2%, 67% 1%, 74% 3%, 86% 1%, 93% 3%, 100% 1%, 98% 12%, 100% 24%, 99% 38%, 100% 51%, 98% 66%, 100% 79%, 99% 91%, 100% 98%, 94% 96%, 85% 98%, 79% 97%, 69% 99%, 58% 97%, 50% 98%, 41% 96%, 32% 98%, 23% 96%, 12% 99%, 4% 97%, 0% 98%, 1% 86%, 0% 71%, 2% 58%, 0% 44%, 1% 31%, 0% 16%)',
            border: '1px solid rgba(74,46,18,0.2)'
          }}
        >
          {/* Superposition de texture papier de riz ancien */}
          <div className="absolute inset-0 pointer-events-none opacity-10 mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/parchment.png')]" />

          {/* BRÛLURE ET SOMBREUR DES BORDURES DE CARTE AU TRÉSOR */}
          <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_50px_rgba(92,58,26,0.5)] border-4 border-[#5c3a1a]/20" />

          {/* HEADER STYLE CORSAIRE / VIEUX MANUSCRIT */}
          <div className="p-5 bg-gradient-to-b from-[#4a2e12] to-[#3a220b] text-[#f4eccf] flex justify-between items-center border-b-2 border-dashed border-[#b58353]/40 relative z-10">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#2c1a04] rounded-sm border border-[#b58353]/30 shadow-inner">
                <Skull size={26} className="text-[#d4b26f] animate-pulse" />
              </div>
              <div>
                <h3 className="text-xl font-black tracking-wider uppercase font-mono text-[#e6d5b3] drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] flex items-center gap-2">
                  Manifeste de la Flotte 📜
                </h3>
                <p className="text-xs text-[#b58353] font-sans italic">
                  Cargaison scellée dans la cale : <span className="font-mono font-bold text-[#e6d5b3] underline bg-black/20 px-1 py-0.5 rounded">{busPlaque}</span>
                </p>
              </div>
            </div>
            
            <button 
              onClick={onClose}
              className="p-1.5 rounded-sm bg-[#2c1a04] border border-[#b58353]/40 text-[#b58353] hover:text-red-400 hover:border-red-400/50 transition-all cursor-pointer active:scale-95"
            >
              <X size={20} />
            </button>
          </div>

          {/* CORPS DU MANUSCRIT CONTENANT LES COFFRES / COLIS */}
          <div className="p-6 overflow-y-auto max-h-[calc(85vh-110px)] space-y-4 relative z-10 scrollbar-thin scrollbar-thumb-[#5c3a1a]">
            
            {loading && (
              <div className="flex flex-col items-center justify-center py-24 gap-3 font-sans text-[#5c3a1a]">
                <Loader2 size={40} className="animate-spin text-[#3a220b]" />
                <p className="text-sm italic font-black uppercase tracking-widest animate-pulse">Décryptage du livre de bord...</p>
              </div>
            )}

            {error && (
              <div className="p-4 bg-red-950/20 border-2 border-red-900/40 text-red-900 rounded-sm text-center text-sm font-sans font-black uppercase tracking-wider flex items-center justify-center gap-2">
                <Anchor size={18} className="animate-bounce text-red-800" /> {error}
              </div>
            )}

            {!loading && !error && colis.length === 0 && (
              <div className="p-16 text-center border-2 border-dashed border-[#5c3a1a]/30 rounded-sm flex flex-col items-center justify-center gap-3">
                <Package size={54} className="text-[#5c3a1a]/40" />
                <p className="text-base font-bold italic text-[#5c3a1a]/80 max-w-md">
                  "La cale est parfaitement vide, capitaine ! Aucun butin n'a encore été enregistré sur ce convoi."
                </p>
              </div>
            )}

            {/* GRILLE DES CARTES DE BUTIN / COLIS */}
            {!loading && !error && colis.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {colis.map((c, index) => (
                  <div 
                    key={c.id || index}
                    className="relative p-4 bg-[#ebdcb9] border border-[#b58353]/60 rounded-sm shadow-[2px_2px_5px_rgba(0,0,0,0.08)] hover:bg-[#e6d5b3] transition-all border-l-4 border-l-[#5c3a1a] flex items-center gap-4 overflow-hidden group"
                  >
                    {/* Filigrane d'ancre marine en fond de cellule */}
                    <Anchor size={85} className="absolute -right-5 -bottom-5 text-[#5c3a1a]/5 pointer-events-none group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300" />

                    {/* QR Code Style Encre Noire */}
                    <div className="bg-[#f4eccf] p-2 border border-[#b58353]/50 rounded-sm flex flex-col items-center justify-center shadow-inner group-hover:bg-[#5c3a1a]/5 transition-colors">
                      <QrCode size={52} className="text-[#3a220b]/90" />
                      <span className="text-[9px] font-mono font-black mt-1 bg-[#3a220b]/10 text-[#3a220b] px-1 rounded-sm">SCANNÉ</span>
                    </div>

                    {/* Métadonnées du Colis */}
                    <div className="flex-1 space-y-1 text-xs font-sans">
                      {/* Code ID */}
                      <div className="flex items-center gap-1.5">
                        <Tag size={13} className="text-[#5c3a1a]/70 flex-shrink-0" />
                        <span className="font-mono font-bold text-[#3a220b]/60">Sceau :</span>
                        <span className="font-mono font-black text-stone-900 bg-[#f4eccf] px-1.5 py-0.5 rounded-sm border border-[#b58353]/30 tracking-wide">
                          {c.sub_tracking_code}
                        </span>
                      </div>

                      {/* Description / Nature */}
                      <div className="flex items-start gap-1.5">
                        <Package size={13} className="text-[#5c3a1a]/70 mt-0.5 flex-shrink-0" />
                        <span className="font-bold text-[#3a220b]/60">Nature :</span>
                        <span className="font-serif font-black text-[#2c1a04] leading-tight capitalize truncate max-w-[160px]">
                          {c.nature_contenu || c.libelle || "Marchandises"}
                        </span>
                      </div>

                      {/* Poids à la balance */}
                      <div className="flex items-center gap-1.5 pt-1 border-t border-[#b58353]/20">
                        <Weight size={13} className="text-[#5c3a1a]/70 flex-shrink-0" />
                        <span className="font-bold text-[#3a220b]/60">Lestage :</span>
                        <span className="font-mono font-black text-emerald-950 bg-emerald-700/10 border border-emerald-800/20 px-1.5 rounded-sm">
                          {c.poids_kg ?? 0} Kg
                        </span>
                      </div>
                    </div>

                    {/* Indexation de la pièce d'or */}
                    <div className="absolute top-2 right-3 font-mono text-[10px] font-black text-[#5c3a1a]/40 bg-black/5 px-1 rounded-sm">
                      LOT N°{index + 1}
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>

          {/* FOOTER DU PARCHEMIN */}
          <div className="p-3 bg-[#e0ceaa] border-t border-dashed border-[#b58353]/50 flex justify-between items-center text-[10px] font-mono text-[#5c3a1a] px-6 font-black uppercase tracking-wider relative z-10">
            <span className="flex items-center gap-1">⚓ Quartier-maître : {colis.length} cargaisons vérifiées</span>
            <span className="font-serif italic font-bold normal-case text-xs text-[#3a220b]/70">Classic Coach Freight System</span>
          </div>

        </motion.div>

        {/* ROULEAU DE BOIS DROIT (Axe cylindrique) */}
        <div className="absolute right-0 top-4 bottom-4 w-5 bg-gradient-to-r from-[#2c1a04] via-[#5c3a1a] to-[#2c1a04] rounded-sm shadow-[-2px_0_10px_rgba(0,0,0,0.5)] z-30 hidden md:block">
          {/* Poignées de l'axe */}
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-3 h-4 bg-[#1a0f02] rounded-t-full border-t border-white/10" />
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-3 h-4 bg-[#1a0f02] rounded-b-full border-b border-white/10" />
        </div>

      </div>
    </div>
  );
};

export default ColisEmbarquesModal;