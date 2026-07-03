import React, { useState } from 'react';
import { ArrowUpRight, ArrowDownLeft, Package, SearchX, X, Calendar, Phone, Scale } from 'lucide-react';

const ResultatsRecherche = ({ query, allColis, agenceId }) => {
  const [selectedColis, setSelectedColis] = useState(null);

  const filtered = allColis.filter(c => 
    c.tracking_code.toLowerCase().includes(query.toLowerCase()) ||
    c.expediteur_nom.toLowerCase().includes(query.toLowerCase()) ||
    c.destinataire_nom.toLowerCase().includes(query.toLowerCase()) ||
    c.destinataire_tel.includes(query)
  );

  const receptions = filtered.filter(c => c.id_agence_destination === agenceId);
  const envois = filtered.filter(c => c.id_agence_depart === agenceId);

  // --- COMPOSANT MINI CARD (Épuré, Angulaire, Fond Transparent) ---
  const ColisMiniCard = ({ item, type }) => (
    <div 
      onClick={() => setSelectedColis(item)}
      className="bg-transparent border-b border-zinc-800 py-5 transition-all cursor-pointer group flex items-center justify-between hover:bg-zinc-900/40 px-2"
    >
      <div className="flex items-center gap-4">
        {/* Symbole discret sans badge de couleur */}
        <div className="text-zinc-500 group-hover:text-white transition-colors">
          {type === 'in' ? <ArrowDownLeft size={18}/> : <ArrowUpRight size={18}/>}
        </div>
        <div>
          <h4 className="text-sm font-mono font-bold tracking-tight text-white group-hover:text-blue-400 transition-colors">
            {item.tracking_code}
          </h4>
          <p className="text-[10px] font-medium text-zinc-500 uppercase mt-0.5">
            {type === 'in' ? `De: ${item.expediteur_nom}` : `Pour: ${item.destinataire_nom}`}
          </p>
        </div>
      </div>

      <div className="text-right flex items-center gap-6">
        <div className="hidden sm:block">
          <p className="text-[10px] font-mono text-zinc-500 uppercase">{item.nature_contenu}</p>
        </div>
        <div>
          <p className="text-sm font-mono font-bold text-white">{item.prix_transport} $</p>
          <p className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest">{item.statut}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        
        {/* CÔTÉ GAUCHE : RÉCEPTIONS */}
        <div className="space-y-2">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Colis à recevoir</h3>
            {/* Compteur brut */}
            <span className="font-mono text-xs text-zinc-500">[{receptions.length}]</span>
          </div>
          <div className="divide-y divide-zinc-900">
            {receptions.length === 0 ? (
              <p className="text-xs text-zinc-600 py-4 italic">Aucun colis en attente</p>
            ) : (
              receptions.map(c => <ColisMiniCard key={c.id} item={c} type="in" />)
            )}
          </div>
        </div>

        {/* CÔTÉ DROIT : EXPÉDITIONS */}
        <div className="space-y-2 lg:border-l lg:border-zinc-800 lg:pl-12">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Colis envoyés</h3>
            <span className="font-mono text-xs text-zinc-500">[{envois.length}]</span>
          </div>
          <div className="divide-y divide-zinc-900">
            {envois.length === 0 ? (
              <p className="text-xs text-zinc-600 py-4 italic">Aucun envoi enregistré</p>
            ) : (
              envois.map(c => <ColisMiniCard key={c.id} item={c} type="out" />)
            )}
          </div>
        </div>
      </div>

      {/* --- MODAL DE DÉTAILS - PREMIUM MINIMALISTE --- */}
      {selectedColis && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          
          {/* CONTENEUR GLOBAL DU ROULEAU (Animation d'ouverture horizontale) */}
          <div className="relative w-full max-w-xl flex items-stretch origin-center animate-[scrollOpen_0.4s_ease-out]">
            
            {/* AXE GAUCHE DU ROULEAU (Le bois d'enroulement) */}
            <div className="w-4 bg-zinc-900 border-y-4 border-r border-zinc-700 flex flex-col justify-between shadow-2xl relative z-10">
              <div className="h-3 bg-red-800 border-b border-black"></div> {/* Extrémité supérieure */}
              <div className="h-3 bg-red-800 border-t border-black"></div> {/* Extrémité inférieure */}
            </div>

            {/* LE CORPS DU PARCHEMIN (Fond blanc, texte noir encre) */}
            <div className="flex-1 bg-[#fbfbf9] text-black p-8 md:p-10 relative border-y-2 border-zinc-900 shadow-xl flex flex-col justify-between">
              
              {/* Motif discret de sceau ninja en arrière-plan (Optionnel - filigrane textuel) */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none select-none font-black text-7xl uppercase tracking-widest text-black">
                SHINOBI
              </div>

              {/* Bouton Fermer - Style Sceau d'annulation (Kai) */}
              <button 
                onClick={() => setSelectedColis(null)}
                className="absolute top-6 right-6 text-zinc-400 hover:text-black border border-zinc-200 hover:border-black font-mono text-[10px] px-2 py-1 transition-colors uppercase font-bold"
              >
                [ FERMER ]
              </button>

              {/* En-tête du Manifeste */}
              <div className="mb-10 border-b-2 border-zinc-900 pb-6 relative">
                <p className="text-[10px] font-mono font-black text-red-700 uppercase tracking-widest mb-1">
                  // MANIFESTE_DE_FRET_N°
                </p>
                <h2 className="text-3xl font-mono font-black tracking-tighter text-black uppercase">
                  {selectedColis.tracking_code}
                </h2>
                {/* Un petit carré noir pour le style graphique "tampon officiel" */}
                <div className="absolute bottom-[-6px] left-0 w-3 h-3 bg-zinc-900"></div>
              </div>

              {/* Les Données (Écritures noires, structurées et nettes sur fond blanc) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                <div className="border-b border-zinc-200 pb-2">
                  <p className="text-[9px] font-mono font-black text-zinc-400 uppercase tracking-wider">01 // EXPÉDITEUR</p>
                  <p className="text-sm font-mono font-bold text-black uppercase mt-1">{selectedColis.expediteur_nom}</p>
                  <p className="text-[10px] font-mono text-zinc-500">{selectedColis.expediteur_tel}</p>
                </div>

                <div className="border-b border-zinc-200 pb-2">
                  <p className="text-[9px] font-mono font-black text-zinc-400 uppercase tracking-wider">02 // DESTINATAIRE</p>
                  <p className="text-sm font-mono font-bold text-black uppercase mt-1">{selectedColis.destinataire_nom}</p>
                  <p className="text-[10px] font-mono text-zinc-500">{selectedColis.destinataire_tel}</p>
                </div>

                <div className="border-b border-zinc-200 pb-2">
                  <p className="text-[9px] font-mono font-black text-zinc-400 uppercase tracking-wider">03 // NATURE_CARGAISON</p>
                  <p className="text-sm font-mono font-bold text-black uppercase mt-1">{selectedColis.nature_contenu}</p>
                </div>

                <div className="border-b border-zinc-200 pb-2">
                  <p className="text-[9px] font-mono font-black text-zinc-400 uppercase tracking-wider">04 // MASSE_NETTE</p>
                  <p className="text-sm font-mono font-bold text-black uppercase mt-1">{selectedColis.poids_kg || '0.00'} KG</p>
                </div>
              </div>

              {/* Pied du Parchemin */}
              <div className="mt-12 pt-6 border-t-2 border-zinc-900 flex flex-col sm:flex-row items-baseline sm:items-center justify-between gap-4">
                <div className="text-[9px] font-mono text-zinc-400 uppercase">
                  REG_TIMESTAMP: {new Date(selectedColis.created_at).toLocaleDateString()}
                </div>
                
                {/* Le bloc de Sceau - Prix et Statut en bloc noir massif écriture blanche */}
                <div className="bg-zinc-900 text-white px-5 py-3 text-xs font-mono font-black uppercase tracking-widest w-full sm:w-auto text-center">
                  {selectedColis.prix_transport} USD — {selectedColis.statut}
                </div>
              </div>

            </div>

            {/* AXE DROIT DU ROULEAU */}
            <div className="w-4 bg-zinc-900 border-y-4 border-l border-zinc-700 flex flex-col justify-between shadow-2xl relative z-10">
              <div className="h-3 bg-red-800 border-b border-black"></div>
              <div className="h-3 bg-red-800 border-t border-black"></div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

// Bloc d'information propre et sans fioritures (Pas d'icônes inutiles)
const InfoBlock = ({ label, value }) => (
  <div className="border-b border-zinc-900 pb-2">
    <p className="text-[9px] font-bold text-zinc-600 uppercase tracking-wider">{label}</p>
    <p className="text-xs font-medium text-zinc-300 mt-1 font-mono">{value || '---'}</p>
  </div>
);

export default ResultatsRecherche;