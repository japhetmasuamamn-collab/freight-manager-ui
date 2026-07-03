import React, { useState } from 'react';
import { Box, CheckCircle, Eye, ListCheck, X } from 'lucide-react';

const ModeReceptionPro = ({ 
    modeScanner, 
    quitterModeReception, 
    manifesteActif, 
    listePieces,
    setManifesteActif,
    setListePieces 
}) => {
    // État pour afficher la boîte de dialogue/modal du récapitulatif des emplacements
    const [showRecapEmplacements, setShowRecapEmplacements] = useState(false);
    
    // Si on n'est pas en mode réception, on n'affiche rien du tout
    if (modeScanner !== "reception") return null;

    // 🟢 SÉCURISATION DES COMPTEURS
    const totalAttendus = listePieces ? listePieces.length : 0;
    const totalArrives = listePieces ? listePieces.filter(p => p.statut?.toUpperCase() === "ARRIVÉ").length : 0;
    const estTermine = totalAttendus > 0 && totalArrives === totalAttendus;

    return (
        <div className="w-full font-mono text-zinc-100 p-4">
            
            {/* 🛑 INTERFACE A : SI AUCUN CAMION N'EST OUVERT */}
            {!manifesteActif ? (
                <div className="max-w-xl mx-auto bg-zinc-900 border border-zinc-800 p-8 text-center mt-10 rounded-2xl">
                    <div className="w-12 h-12 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center mx-auto mb-4 animate-pulse">
                        <Box size={24} className="text-blue-400" />
                    </div>
                    <h2 className="text-xs font-bold text-zinc-300 uppercase tracking-widest mb-2">En attente du Manifeste</h2>
                    <p className="text-[10px] text-zinc-500 uppercase">
                        Veuillez pointer la douchette et biper le QR code global du Manifeste Voyage pour commencer le déchargement.
                    </p>
                </div>
            ) : (
                /* 🟢 INTERFACE B : LE CAMION EST OUVERT -> AFFICHAGE DE L'INVENTAIRE */
                <div className="w-full flex flex-col gap-4 animate-fadeIn">
                    
                    {/* 🔥 BANNIÈRE TOUS LES COLIS SCANNÉS */}
                    {estTermine && (
                        <div className="w-full bg-emerald-950/40 border border-emerald-500/30 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 animate-bounce">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                                    <CheckCircle size={20} />
                                </div>
                                <div>
                                    <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Déchargement Terminé !</h3>
                                    <p className="text-[10px] text-zinc-400 uppercase">Vous avez scanné tous les colis de ce manifeste.</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowRecapEmplacements(true)}
                                className="w-full sm:w-auto bg-emerald-500 text-zinc-950 text-[10px] font-black uppercase px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-transform active:scale-95"
                            >
                                <Eye size={14} /> Voir le plan de rangement
                            </button>
                        </div>
                    )}

                    <div className="w-full flex flex-col md:flex-row gap-4">
                        {/* Bloc Gauche : Infos du Voyage */}
                        <div className="flex-1 bg-zinc-900 border border-zinc-800 p-4 rounded-2xl flex flex-col justify-between">
                            <div className="space-y-3 text-xs">
                                <div className="text-emerald-400 font-bold uppercase tracking-wider border-b border-zinc-800 pb-2">
                                    Bus en cours de déchargement
                                </div>
                                <div>PLAQUE BUS : <strong className="text-white">{manifesteActif.bus?.plaque || 'N/A'}</strong></div>
                                <div>CHAUFFEUR : <strong className="text-white">{manifesteActif.chauffeur || 'N/A'}</strong></div>
                                <div>PROVENANCE : <strong className="text-white">{manifesteActif.agence_depart?.nom || 'N/A'}</strong></div>
                            </div>

                            <button 
                                onClick={() => { setManifesteActif(null); setListePieces([]); setShowRecapEmplacements(false); }}
                                className="w-full mt-6 bg-zinc-800 text-[10px] text-zinc-400 font-bold p-2 rounded-xl hover:bg-red-950/20 hover:text-red-400 transition-all uppercase"
                            >
                                Fermer ce bus / Changer de Camion
                            </button>
                        </div>

                        {/* Bloc Droit : Liste des pièces en temps réel */}
                        <div className="flex-1 bg-zinc-900/40 border border-zinc-850 p-4 rounded-2xl flex flex-col">
                            <div className="flex justify-between items-center border-b border-zinc-800 pb-2 mb-3">
                                <span className="text-xs font-bold text-zinc-400 uppercase">Colis du Manifeste</span>
                                <span className="text-[10px] font-bold px-2 py-0.5 bg-zinc-950 rounded border border-zinc-800 text-emerald-400">
                                    {totalArrives} / {totalAttendus} DÉCHARGÉS
                                </span>
                            </div>

                            <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                                {listePieces?.map((p, i) => {
                                    const isArrive = p.statut?.toUpperCase() === "ARRIVÉ";
                                    return (
                                        <div key={i} className={`p-2 rounded-xl border flex justify-between items-center text-[11px] ${isArrive ? 'bg-zinc-950 border-emerald-500/20' : 'bg-zinc-950 border-zinc-850'}`}>
                                            <div className="space-y-0.5">
                                                <span className="font-bold text-zinc-300 block">{p.sub_tracking_code}</span>
                                                <span className="text-[9px] text-zinc-600 block">{p.nature_piece} ({p.poids_kg} kg)</span>
                                                {/* Affichage de l'emplacement attribué en temps réel */}
                                                {isArrive && (
                                                    <span className="text-[9px] text-emerald-400 font-bold block">
                                                        📍 Rangé en : {p.emplacement_attribue || "Zone de vrac / Sol"}
                                                    </span>
                                                )}
                                            </div>
                                            <span className={`text-[8px] px-1.5 py-0.5 rounded font-black uppercase ${isArrive ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-900 text-zinc-500'}`}>
                                                {isArrive ? "Arrivé" : "En transit"}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 📜 MODAL DU PARCHEMIN DE RANGEMENT AUTOMATIQUE (PLAN DE RANGEMENT) */}
            {showRecapEmplacements && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-2xl animate-scaleUp max-h-[85vh] flex flex-col">
                        
                        {/* Header */}
                        <div className="flex justify-between items-center border-b border-zinc-800 pb-3 mb-4">
                            <div className="flex items-center gap-2 text-emerald-400">
                                <ListCheck size={18} />
                                <h2 className="text-xs font-black uppercase tracking-wider">Plan d'attribution automatique</h2>
                            </div>
                            <button 
                                onClick={() => setShowRecapEmplacements(false)}
                                className="p-1 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {/* Contenu défilant */}
                        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                            <p className="text-[10px] text-zinc-400 uppercase mb-3">
                                Voici les racks assignés par l'algorithme selon le poids et le gabarit de chaque pièce :
                            </p>
                            
                            {listePieces?.map((p, i) => (
                                <div key={i} className="p-3 bg-zinc-950 border border-zinc-850 rounded-xl flex justify-between items-center text-xs">
                                    <div>
                                        <span className="font-bold text-white block">{p.sub_tracking_code}</span>
                                        <span className="text-[9px] text-zinc-500">{p.nature_piece} • {p.poids_kg} kg</span>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-[9px] text-zinc-500 block uppercase">Rack Attribué</span>
                                        <span className="text-[11px] text-emerald-400 font-black tracking-wide bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                                            {p.emplacement_attribue || "Zone de vrac / Sol"}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Footer */}
                        <button
                            onClick={() => setShowRecapEmplacements(false)}
                            className="w-full mt-4 bg-zinc-800 text-white font-bold text-[10px] uppercase p-3 rounded-xl hover:bg-zinc-750 transition-all"
                        >
                            Fermer et continuer
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ModeReceptionPro;