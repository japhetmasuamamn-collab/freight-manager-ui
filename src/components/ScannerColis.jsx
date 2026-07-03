import React, { useState } from 'react';
import { Box, ArrowRight, ShieldAlert, CheckCircle, Train, ClipboardList } from 'lucide-react';

const ScannerColis = ({ manifesteDonnees, agentId, onTerminer }) => {
    const [saisieCodeColis, setSaisieCodeColis] = useState('');
    const [listePieces, setListePieces] = useState(manifesteDonnees.pieces || []);
    const [manifesteActif] = useState(manifesteDonnees.manifeste_details);
    
    const [chargement, setChargement] = useState(false);
    const [erreur, setErreur] = useState('');
    const [dernierEmplacementAttribue, setDernierEmplacementAttribue] = useState(null);

    const handleScannerColis = async (e) => {
        if (e) e.preventDefault();
        if (!saisieCodeColis.trim()) return;

        const targetCode = saisieCodeColis.trim();

        // 🛡️ PARANOÏA TECHNIQUE : Si par miracle le code manifeste atterrit ici, on bloque avant le serveur.
        if (targetCode.startsWith("VOYAGE:")) {
            setErreur("Action bloquée : Vous scannez un Manifeste dans le réceptacle des Colis.");
            setSaisieCodeColis('');
            return;
        }

        setChargement(true);
        setErreur('');

        // Vérification locale (Sécurité Frontend)
        const pieceValide = listePieces.find(p => 
            p.sub_tracking_code === targetCode || p.colis_parent?.tracking_code === targetCode
        );

        if (!pieceValide) {
            setErreur(`REFUSÉ : Le code [${targetCode}] ne figure pas sur ce manifeste de chargement.`);
            setSaisieCodeColis('');
            setChargement(false);
            return;
        }

        if (pieceValide.statut.toUpperCase() === "ARRIVÉ") {
            setErreur(`ALERTE : La pièce [${targetCode}] a déjà été marquée comme ARRIVÉE.`);
            setSaisieCodeColis('');
            setChargement(false);
            return;
        }

        try {
            const API_URL = import.meta.env.VITE_API_URL || "";
            const url = `${API_URL}/colis/receptionner?tracking_code=${encodeURIComponent(targetCode)}&agent_id=${agentId}&voyage_id=${manifesteActif.voyage_id}`;
            
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.detail || "Échec du traitement.");

            const emplacementFinal = data.emplacement || "Zone de vrac / Sol";

            // Mise à jour de la carte brutalement verte pour l'agent
            setDernierEmplacementAttribue({
                codeColis: data.sub_tracking_code,
                zone: emplacementFinal
            });

            // Mutation locale dynamique de la liste
            setListePieces(prevPieces => 
                prevPieces.map(p => {
                    if (p.sub_tracking_code === targetCode || p.colis_parent?.tracking_code === targetCode) {
                        return { ...p, statut: "ARRIVÉ" };
                    }
                    return p;
                })
            );

            setSaisieCodeColis('');
        } catch (err) {
            setErreur(err.message);
        } finally {
            setChargement(false);
        }
    };

    const totalAttendus = listePieces.length;
    const totalArrives = listePieces.filter(p => p.statut.toUpperCase() === "ARRIVÉ").length;

    return (
        <div className="w-full flex flex-col lg:flex-row gap-5 flex-1 font-mono text-zinc-100 bg-zinc-950 p-2 animate-fadeIn">
            
            {/* COMPARTIMENT DE SCAN (GAUCHE) */}
            <div className="flex-[4] flex flex-col">
                <div className="w-full bg-zinc-900 p-4 border border-zinc-800 flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <Box size={18} />
                        </div>
                        <div>
                            <div className="text-sm font-bold uppercase tracking-wider">ÉTAPES 2 : Déchargement Douchette</div>
                            <div className="text-[9px] text-zinc-500 font-bold uppercase">Manifeste actif : {manifesteActif.voyage_code || 'En cours'}</div>
                        </div>
                    </div>
                    <button onClick={onTerminer} className="bg-zinc-800 text-[10px] px-3 py-1.5 font-bold border border-zinc-700 hover:bg-zinc-700 tracking-wider">
                        TERMINER LE SÉJOUR
                    </button>
                </div>

                {erreur && (
                    <div className="w-full bg-red-950/40 border border-red-500/40 text-red-400 text-xs p-3 mb-4 flex items-center gap-2">
                        <ShieldAlert size={14} className="shrink-0" />
                        <span><strong>CONTRÔLE DOUCHETTE :</strong> {erreur}</span>
                    </div>
                )}

                {/* CHAMP UNIQUE ET ULTRA SÉCURISÉ POUR LA DOUCHETTE DES COLIS */}
                <form onSubmit={handleScannerColis} className="w-full flex mb-4">
                    <input 
                        type="text" 
                        placeholder={`BIPER UN COLIS DU BUS (${totalArrives}/${totalAttendus})...`}
                        value={saisieCodeColis}
                        onChange={(e) => setSaisieCodeColis(e.target.value)}
                        disabled={chargement}
                        autoFocus
                        className="flex-1 bg-zinc-900 border-2 border-emerald-500 px-4 py-4 text-xs text-zinc-100 focus:outline-none placeholder-zinc-600 font-bold tracking-wider uppercase"
                    />
                    <button type="submit" disabled={chargement || !saisieCodeColis.trim()} className="bg-emerald-600 text-zinc-950 px-6 hover:bg-emerald-500 flex items-center justify-center disabled:opacity-50">
                        <ArrowRight size={18} />
                    </button>
                </form>

                {/* POPUP LOGISTIQUE DE ROUTAGE POUR L'AGENT DE TERRAIN */}
                {dernierEmplacementAttribue && (
                    <div className="w-full bg-zinc-900 border-2 border-emerald-500 p-4 mb-4">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="w-1.5 h-1.5 bg-emerald-400" />
                            <h4 className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">RANGEMENT AUTO-ROUTAGE</h4>
                        </div>
                        <div className="text-[9px] text-zinc-500 mb-2 font-bold">RÉCEPTIONNÉ : {dernierEmplacementAttribue.codeColis}</div>
                        <div className="bg-zinc-950 p-4 border border-zinc-850 flex flex-col items-center justify-center">
                            <span className="text-[9px] text-zinc-600 uppercase tracking-wider mb-1">Déposer ce colis sur le Rack :</span>
                            <div className="text-3xl font-black text-emerald-400 tracking-tight">{dernierEmplacementAttribue.zone}</div>
                        </div>
                    </div>
                )}
            </div>

            {/* SYNC DE L'INVENTAIRE EN TEMPS RÉEL (DROITE) */}
            <div className="flex-[3] flex flex-col border border-zinc-850 bg-zinc-900/40 p-4">
                <div className="flex justify-between items-center border-b border-zinc-800 pb-3 mb-3">
                    <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">📋 Contrôle Présence</h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 font-bold bg-zinc-950 border border-zinc-800 text-zinc-300">
                        {totalArrives} / {totalAttendus} DISPACHÉS
                    </span>
                </div>

                <div className="flex flex-col gap-2 overflow-y-auto max-h-[500px]">
                    {listePieces.map((p, i) => {
                        const isArrive = p.statut.toUpperCase() === "ARRIVÉ";
                        return (
                            <div key={i} className={`p-2 border transition-all ${isArrive ? 'bg-zinc-950 border-emerald-500/40 opacity-80' : 'bg-zinc-950 border-zinc-850'}`}>
                                <div className="flex justify-between items-start mb-1">
                                    <span className="text-xs font-bold text-zinc-200 font-mono">{p.sub_tracking_code}</span>
                                    <span className={`text-[8px] px-1.5 py-0.5 font-black uppercase tracking-widest ${isArrive ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-900 text-zinc-500 border border-zinc-800'}`}>
                                        {isArrive ? "✓ Arrivé" : "En Transit"}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center text-[9px] text-zinc-600">
                                    <span>{p.nature_piece} | <strong className="text-zinc-500">{p.poids_kg} Kg</strong></span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default ScannerColis;