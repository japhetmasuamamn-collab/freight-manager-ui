import React, { useState, useEffect } from 'react';
import { MapPin, Trash2, Building2, Phone, Lock, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const Agences = () => {
  const [agences, setAgences] = useState([]);
  const [showLockModal, setShowLockModal] = useState(false);

  useEffect(() => {
    fetchAgences();
  }, []);

  const fetchAgences = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/agences`);
      setAgences(res.data);
    } catch (e) { 
      console.error("Erreur lors de la récupération des agences", e); 
    }
  };

  return (
    <div className="animate-in fade-in duration-300 space-y-6 p-2 text-zinc-900">
      
      {/* --- MODAL DE VERROUILLAGE ULTRA-ÉPURÉ --- */}
      <AnimatePresence>
        {showLockModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 unique-modal-container">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLockModal(false)}
              className="absolute inset-0 bg-zinc-950/40 backdrop-blur-xs" 
            />
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              className="relative bg-white border border-zinc-200 p-6 max-w-sm w-full text-left rounded-none shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3 mb-4">
                <h3 className="text-[10px] font-mono font-bold tracking-widest text-zinc-400 uppercase flex items-center gap-2">
                  <Lock size={12} className="text-zinc-400" /> restriction_accès
                </h3>
                <button 
                  onClick={() => setShowLockModal(false)}
                  className="text-zinc-400 hover:text-zinc-900 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>

              <p className="text-zinc-600 font-mono text-xs leading-relaxed mb-6">
                Cette fonctionnalité n'est pas encore activée sur votre instance. <br/>
                <span className="font-bold text-zinc-400 uppercase text-[9px] tracking-wider block mt-1">
                  // Contactez votre administrateur réseau
                </span>
              </p>

              <button 
                onClick={() => setShowLockModal(false)}
                className="w-full bg-zinc-900 text-white py-2.5 rounded-none font-mono font-bold text-xs uppercase tracking-wider hover:bg-black transition-colors"
              >
                Fermer
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- HEADER --- */}
      <div className="flex justify-between items-end border-b border-zinc-200/80 pb-4">
        <div className="space-y-0.5">
          <h2 className="text-xs font-mono font-bold tracking-widest text-zinc-400 uppercase">
            [réseau] base_agences
          </h2>
          <p className="text-zinc-900 font-mono text-lg font-bold tracking-tight uppercase">
            Points de collecte actifs
          </p>
        </div>
        
        {/* <button 
          onClick={() => setShowLockModal(true)}
          className="bg-transparent text-zinc-900 border border-zinc-300 hover:border-zinc-900 px-3 py-1.5 rounded-none font-mono font-bold text-[11px] uppercase tracking-wider flex items-center gap-2 transition-colors"
        >
          <Lock size={12} className="text-zinc-400" /> Ajouter une agence
        </button> */}
      </div>

      {/* --- LISTE DES AGENCES (Design en lignes horizontales modernes, pas de boîtes carrées) --- */}
      <div className="divide-y divide-zinc-200/60 border-b border-zinc-200/60">
        {agences.map((agence) => (
          <div 
            key={agence.id} 
            className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors hover:bg-zinc-50/50 px-2"
          >
            {/* Colonne Gauche : Statut & Nom principal */}
            <div className="flex items-start gap-4 min-w-[200px]">
              <div className="mt-1 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 bg-zinc-900 rounded-full animate-pulse" />
                <span className="text-[9px] font-mono font-bold text-zinc-400 tracking-wider uppercase">ON</span>
              </div>
              
              <div>
                <h3 className="text-sm font-mono font-bold text-zinc-900 uppercase tracking-wide">
                  {agence.nom_agence}
                </h3>
                <div className="flex items-center gap-1.5 text-zinc-500 font-mono text-[11px] mt-0.5">
                  <Phone size={10} className="text-zinc-400" />
                  <span>{agence.telephone}</span>
                </div>
              </div>
            </div>

            {/* Colonne Centrale : Localisation géographique */}
            <div className="flex items-start gap-2 max-w-md flex-1 sm:px-4">
              <MapPin size={12} className="text-zinc-400 mt-0.5 shrink-0" />
              <div className="font-mono text-xs text-zinc-600">
                <span className="font-bold text-zinc-900 uppercase text-[11px]">{agence.ville}</span>
                <span className="text-zinc-400 mx-1.5">/</span>
                <span className="text-zinc-900 lowercase italic">{agence.adresse}</span>
              </div>
            </div>

            {/* Colonne Droite : Outils d'action */}
            <div className="flex items-center justify-end gap-4 shrink-0">
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest border border-zinc-200 px-2 py-0.5 rounded-none bg-zinc-50/50">
                node_{agence.id}
              </span>
              
              {/* <button 
                onClick={() => setShowLockModal(true)}
                className="text-zinc-300 hover:text-red-600 transition-colors p-1"
              >
                <Trash2 size={13} />
              </button> */}
            </div>

          </div>
        ))}
      </div>
    </div>
  );
};

export default Agences;