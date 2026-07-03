import React, { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Scan, User, Package, Calendar, Clock, Flag, AlertTriangle, Compass, Skull, Anchor, Eye, Milestone } from 'lucide-react';

const mapIcon = (iconName) => {
  switch (iconName) {
    case 'package': return Package;   
    case 'truck': return Milestone; // Remplacé par une borne/étape de route antique
    case 'map-pin': return Anchor;       
    case 'shield-check': return Compass;  
    default: return Skull;             
  }
};

function TraçabiliteColis() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeItemData, setActiveItemData] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');

  const lancerRechercheReelle = async (code) => {
    if (!code) return;
    setIsSearching(true);
    setError('');
    setActiveItemData(null);
    
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await axios.get(`${apiUrl}/api/traçabilite/${code.trim()}`);
      setActiveItemData(response.data);
    } catch (err) {
      console.error("Erreur d'audit:", err);
      if (err.response && err.response.status === 404) {
        setError("Ce sous-code de suivi n'est inscrit sur aucun de nos parchemins de bord.");
      } else {
        setError("Le phare de communication avec le serveur FastAPI s'est éteint.");
      }
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-4 text-[#3a220b] font-serif bg-stone-900/10 rounded-3xl pb-12">
      
      {/* ================= HEADER BARRE DE RECHERCHE : LE COMPTOIR DES CORSAIRES ================= */}
      <div 
        className="p-6 border-2 border-[#5c3a1a]/40 shadow-[0_10px_30px_rgba(0,0,0,0.15)] md:flex md:items-center md:gap-4 relative overflow-hidden"
        style={{
          backgroundColor: '#ebdcb9',
          backgroundImage: `radial-gradient(circle at 80% 20%, rgba(74,46,18,0.05) 0%, transparent 100%), url('https://www.transparenttextures.com/patterns/parchment.png')`,
          clipPath: 'polygon(0% 2%, 19% 0%, 45% 3%, 72% 1%, 100% 4%, 98% 41%, 100% 88%, 81% 97%, 49% 95%, 23% 100%, 0% 96%)'
        }}
      >
        <div className="absolute top-2 left-4 text-[9px] font-mono opacity-30 select-none">LAT. 4° 39' N / LONG. 11° 21' E</div>
        
        <div className="relative flex-1 mt-2 md:mt-0">
          <input 
            type="text" 
            placeholder="Gravez le code secret du butin à pister (ex: CC-XXXX)..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && lancerRechercheReelle(searchQuery)}
            className="w-full bg-transparent border-b-2 border-dashed border-[#5c3a1a]/60 py-3.5 px-4 pr-12 text-sm font-bold font-mono text-[#1a0f02] outline-none focus:border-[#1a0f02] transition-all placeholder-[#5c3a1a]/60"
          />
          <Search size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#5c3a1a]/70" />
        </div>

        <div className="flex gap-3 mt-4 md:mt-0">
          <button 
            onClick={() => lancerRechercheReelle(searchQuery)}
            className="bg-[#5c3a1a] hover:bg-[#3a220b] text-[#ebdcb9] text-xs font-mono font-black uppercase tracking-widest p-4 px-6 border-b-4 border-[#2c1a04] transition-all active:transform active:translate-y-1 cursor-pointer"
          >
            Déployer la Carte
          </button>
          
          <button 
            onClick={() => alert("Scanner QR Caméra actif.")}
            className="bg-[#1a0f02] text-[#e6d5b3] p-4 px-5 text-xs font-mono font-black uppercase tracking-widest hover:bg-black transition-all flex items-center gap-2 cursor-pointer border-b-4 border-black"
          >
            <Scan size={16} />
            <span className="hidden sm:inline">Viser le Sceau</span>
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isSearching && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-24 text-center bg-[#e6d5b3]/20 border-4 border-dashed border-[#5c3a1a]/30 rounded-3xl">
            <Compass size={48} className="animate-spin text-[#5c3a1a] mx-auto mb-4" style={{ animationDuration: '3s' }} />
            <p className="text-xs font-mono font-black uppercase tracking-[0.25em] text-[#5c3a1a] animate-pulse">Calcul de la trajectoire par les vents...</p>
          </motion.div>
        )}

        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-red-950/10 border-2 border-red-900/40 p-6 text-center flex flex-col items-center gap-2 text-red-950 rounded-2xl">
            <Skull size={32} className="text-red-900 animate-bounce" />
            <span className="text-xs font-mono font-black uppercase tracking-wider">{error}</span>
          </motion.div>
        )}

        {/* ================= LE PARCHEMIN DE VOYAGE ================= */}
        {!isSearching && activeItemData && (
          <motion.div initial={{ opacity: 0, scale: 0.99 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
            
            {/* MANIFESTE COMPTOIR (1 COLONNE) */}
            <div 
              className="lg:col-span-1 p-6 space-y-6 border border-[#5c3a1a]/30 relative shadow-2xl"
              style={{
                backgroundColor: '#ebdcb9',
                backgroundImage: `url('https://www.transparenttextures.com/patterns/parchment.png')`,
                clipPath: 'polygon(2% 0%, 100% 3%, 97% 40%, 100% 98%, 14% 96%, 0% 100%, 3% 53%)'
              }}
            >
              <div className="border-b border-[#5c3a1a]/30 pb-4">
                <span className="text-[10px] font-mono font-black uppercase tracking-wider text-[#ebdcb9] bg-[#5c3a1a] px-2 py-0.5 rounded-sm">
                  Cale Secrète
                </span>
                <h3 className="text-lg font-mono font-black text-black mt-2">{activeItemData.sub_tracking_code}</h3>
                <p className="text-xs italic text-[#5c3a1a] mt-1 font-sans">Contenu : <strong>{activeItemData.nature_contenu}</strong> ({activeItemData.poids_kg} kg)</p>
              </div>

              {/* CONTREMAÎTRES ET DESTINATAIRES */}
              <div className="space-y-4 text-xs font-sans">
                <div className="bg-[#f4eccf]/60 p-3 border-l-4 border-[#5c3a1a]">
                  <span className="text-[9px] font-mono font-bold text-[#5c3a1a]/60 uppercase tracking-wider block">Expéditeur Initial</span>
                  <p className="font-serif font-black text-[#1a0f02] text-sm mt-0.5">{activeItemData.colis_principal.expediteur_nom}</p>
                  <p className="font-mono text-[11px] text-stone-600">{activeItemData.colis_principal.expediteur_tel}</p>
                </div>
                
                <div className="bg-[#f4eccf]/60 p-3 border-l-4 border-[#3a220b]">
                  <span className="text-[9px] font-mono font-bold text-[#5c3a1a]/60 uppercase tracking-wider block">Destinataire Final</span>
                  <p className="font-serif font-black text-[#1a0f02] text-sm mt-0.5">{activeItemData.colis_principal.destinataire_nom}</p>
                  <p className="font-mono text-[11px] text-stone-600">{activeItemData.colis_principal.destinataire_tel}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-dashed border-[#5c3a1a]/30 space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="opacity-60">Liasse :</span>
                  <span className="font-bold">{activeItemData.colis_principal.tracking_code}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="opacity-60">Sols Versés :</span>
                  <span className="font-black text-sm text-[#4a2e12] underline decoration-double">{activeItemData.colis_principal.prix_transport} USD</span>
                </div>
              </div>
            </div>

            {/* LA VÉRITABLE CARTE AU TRÉSOR (3 COLONNES) */}
            <div 
              className="lg:col-span-3 p-6 md:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.3)] relative overflow-hidden border-2 border-[#4a2e12]/30 min-h-[500px]"
              style={{
                backgroundColor: '#f1e2c3',
                backgroundImage: `radial-gradient(circle at 50% 50%, transparent 30%, rgba(58,34,11,0.1) 100%), url('https://www.transparenttextures.com/patterns/parchment.png')`,
                clipPath: 'polygon(0% 1%, 23% 0%, 61% 2%, 100% 0%, 98% 23%, 100% 55%, 97% 89%, 100% 100%, 74% 97%, 38% 99%, 12% 96%, 0% 98%, 2% 43%)'
              }}
            >
              {/* ÉLÉMENTS GRAPHIQUES HISTORIQUES EN FILIGRANE */}
              <div className="absolute right-6 top-6 opacity-10 pointer-events-none select-none">
                <Compass size={140} className="text-[#3a220b] animate-spin-slow" style={{ animationDuration: '40s' }} />
              </div>
              <div className="absolute left-10 bottom-10 opacity-5 pointer-events-none select-none">
                <Anchor size={200} className="text-[#3a220b] -rotate-12" />
              </div>

              {/* EN-TÊTE DE LA CARTE */}
              <div className="relative z-10 flex flex-col sm:flex-row sm:justify-between sm:items-center border-b-2 border-[#5c3a1a]/30 pb-4 mb-12">
                <div>
                  <h4 className="font-black text-lg uppercase tracking-widest text-[#2c1a04] flex items-center gap-2">
                    <Flag size={20} className="text-[#5c3a1a]" /> Route de Transit Maritime
                  </h4>
                  <p className="text-xs font-mono tracking-tight text-[#5c3a1a] uppercase mt-1">
                    Expédition de <span className="underline font-bold">{activeItemData.parcours.ville_depart}</span> vers <span className="underline font-bold">{activeItemData.parcours.ville_destination}</span>
                  </p>
                </div>
                <div className="mt-3 sm:mt-0 font-mono text-xs border border-[#5c3a1a] px-3 py-1 bg-[#5c3a1a]/5 text-[#4a2e12] font-black tracking-widest uppercase">
                  Statut : {activeItemData.statut_individuel.replace('_', ' ')}
                </div>
              </div>

              {/* LE CHEMIN SINUEUX DE LA CARTE (Style Serpentin Alterné / Sans Badge) */}
              <div className="relative z-10 space-y-12 my-6">
                
                {/* Ligne pointillée centrale qui serpente sur grand écran */}
                <div className="absolute left-6 md:left-1/2 top-4 bottom-4 w-0.5 border-l-2 border-dashed border-[#5c3a1a]/40 md:-translate-x-1/2 hidden sm:block"></div>

                {activeItemData.etapes.map((etape, index) => {
                  const IconComponent = mapIcon(etape.icon);
                  const isCurrent = etape.status === 'current';
                  // Alterne le rendu à gauche ou à droite sur grand écran pour casser l'effet d'application web rectiligne
                  const isEven = index % 2 === 0;

                  return (
                    <motion.div 
                      key={etape.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.15 }}
                      className={`flex flex-col md:flex-row items-stretch relative w-full ${
                        isEven ? 'md:flex-row' : 'md:flex-row-reverse'
                      }`}
                    >
                      {/* BLOC DE CONTENU DE L'ESCALE */}
                      <div className="w-full md:w-[45%]">
                        <div 
                          className={`p-4 border-2 border-dashed transition-all relative ${
                            isCurrent 
                              ? 'bg-[#fffdf9] border-[#2c1a04] shadow-xl ring-2 ring-[#5c3a1a]/20' 
                              : 'bg-[#ebdcb9]/40 border-[#5c3a1a]/30 opacity-85 group-hover:opacity-100'
                          }`}
                          style={{
                            clipPath: 'polygon(1% 2%, 99% 0%, 100% 96%, 95% 100%, 0% 98%)'
                          }}
                        >
                          {/* En-tête de la note de bord */}
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-2">
                            <h5 className="text-xs font-mono font-black text-[#1a0f02] uppercase tracking-wide flex items-center gap-1.5">
                              <IconComponent size={14} className="text-[#5c3a1a] shrink-0" />
                              {etape.titre}
                            </h5>
                            
                            <div className="text-[10px] font-mono font-bold text-[#5c3a1a]/80 bg-[#4a2e12]/5 px-2 py-0.5 whitespace-nowrap flex items-center gap-1">
                              <Calendar size={11} /> <span>{etape.date}</span>
                              {etape.heure && <><Clock size={11} className="ml-1" /> <span>{etape.heure}</span></>}
                            </div>
                          </div>

                          {/* Le récit de l'étape */}
                          <p className="text-xs text-[#3a220b] leading-relaxed italic font-sans font-medium px-1">
                            "{etape.description}"
                          </p>

                          {/* Registres d'encre bas de carte */}
                          <div className="mt-3 pt-3 border-t border-dashed border-[#5c3a1a]/20 text-[10px] font-mono uppercase tracking-tighter text-[#5c3a1a] space-y-1">
                            <div className="flex justify-between flex-wrap gap-1">
                              <span>📜 Scribe: <strong className="text-black font-serif">{etape.agent}</strong></span>
                              {etape.agence && <span>Port: <strong>{etape.agence}</strong></span>}
                            </div>
                            {etape.bus_plaque && (
                              <div className="text-[9px] bg-[#4a2e12]/5 p-1 font-bold text-center border border-[#5c3a1a]/10 text-[#1a0f02]">
                                Convoi : {etape.bus_plaque} ({etape.bus_modele})
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* LE MARQUAGE 'X' QUI REPRÉSENTE LE POINT D'ARRÊT SUR LA CARTE (S'aligne au milieu) */}
                      <div className="absolute left-6 md:left-1/2 top-4 -translate-x-1/2 z-20 flex items-center justify-center">
                        <div 
                          className={`w-9 h-9 flex items-center justify-center font-mono font-black text-base shadow-md select-none transition-transform cursor-default ${
                            isCurrent 
                              ? 'bg-[#1a0f02] text-[#fff7ed] ring-4 ring-[#ebdcb9] scale-110' 
                              : 'bg-[#f4eccf] text-[#5c3a1a] border-2 border-[#5c3a1a]'
                          }`}
                          style={{
                            transform: `translate3d(${isCurrent ? '0px' : '0px'}, 0px, 0px) rotate(${isCurrent ? '0deg' : (index * 15 - 30) + 'deg'})`
                          }}
                        >
                          {isCurrent ? <Eye size={16} className="animate-pulse" /> : "X"}
                        </div>
                      </div>

                      {/* ESPACE DE REMPLISSAGE POUR L'ALTERNANCE SÉQUENTIELLE */}
                      <div className="hidden md:block w-[45%]"></div>

                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {/* ÉTAT INITIAL VIDE */}
        {!isSearching && !activeItemData && !error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-20 text-center bg-[#ebdcb9]/40 border-4 border-dashed border-[#5c3a1a]/20 rounded-3xl">
            <div className="w-16 h-16 bg-[#5c3a1a]/10 rounded-full flex items-center justify-center mx-auto mb-4 text-[#5c3a1a]">
              <Compass size={32} className="animate-spin-slow" style={{ animationDuration: '15s' }} />
            </div>
            <h4 className="text-base font-black uppercase tracking-widest text-[#2c1a04]">Le grand livre est clos</h4>
            <p className="text-xs text-[#5c3a1a] font-bold max-w-md mx-auto mt-2 uppercase tracking-wider leading-relaxed">
              Veuillez soumettre un sous-code de suivi ou passer un QR code devant la longue-vue pour cartographier le voyage du colis.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default TraçabiliteColis;