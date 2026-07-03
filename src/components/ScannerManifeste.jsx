import React, { useState } from 'react';
import { QrCode, ClipboardList, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

const ScannerManifeste = ({ onManifesteValide, agentId }) => {
    const [saisieManifeste, setSaisieManifeste] = useState('');
    const [chargement, setChargement] = useState(false);
    const [erreur, setErreur] = useState('');
    const [manifesteTemporaire, setManifesteTemporaire] = useState(null);

    const handleChargerManifeste = async (e) => {
        if (e) e.preventDefault();
        if (!saisieManifeste.trim()) return;

        setChargement(true);
        setErreur('');

        let texteScanne = saisieManifeste.trim();
        let voyageId = texteScanne;

        // 🎯 SÉCURITÉ EXTRACTION : On récupère TOUT ce qui suit "VOYAGE:"
        // Si le texte est "VOYAGE:51ab0e22-8680-452f-b538-3db7f01decf3"
        // voyageId deviendra bien l'UUID complet requis par ton backend.
        if (texteScanne.toUpperCase().startsWith("VOYAGE:")) {
            voyageId = texteScanne.substring(7); // Coupe les 7 premiers caractères ("VOYAGE:")
        }

        // Double vérification locale pour éviter la 400 du serveur
        if (voyageId.length < 36) {
            setErreur(`L'ID extrait [${voyageId}] est trop court. Un QR Code Manifeste valide doit contenir un UUID complet.`);
            setChargement(false);
            return;
        }

        try {
            const API_URL = import.meta.env.VITE_API_URL || "";
            // La requête partira maintenant avec l'UUID complet et valide
            const response = await fetch(`${API_URL}/api/voyages/${voyageId}/manifeste`);
            
            if (!response.ok) {
                throw new Error("Manifeste introuvable sur le serveur ou ID voyage invalide.");
            }

            const data = await response.json();
            setManifesteTemporaire(data);
            setSaisieManifeste('');
        } catch (err) {
            setErreur(err.message);
            setManifesteTemporaire(null);
        } finally {
            setChargement(false);
        }
    };
    return (
        <div className="w-full max-w-4xl mx-auto font-mono text-zinc-100 bg-zinc-950 p-4 border border-zinc-900">
            {/* ENTÊTE */}
            <div className="bg-zinc-900 p-4 border border-zinc-800 flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    <QrCode size={20} />
                </div>
                <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider">ÉTAPES 1 : Enregistrement du Manifeste</h3>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase">Scanner le document de transport avant les colis</p>
                </div>
            </div>

            {erreur && (
                <div className="bg-red-950/40 border border-red-500/40 text-red-400 text-xs p-3 mb-4 flex items-center gap-2">
                    <AlertTriangle size={14} />
                    <span><strong>ERREUR :</strong> {erreur}</span>
                </div>
            )}

            {/* FORMULAIRE DE SCAN INITIAL */}
            {!manifesteTemporaire ? (
                <form onSubmit={handleChargerManifeste} className="bg-zinc-900 border border-zinc-800 p-8 flex flex-col items-center justify-center text-center">
                    <QrCode size={48} className="text-blue-500 mb-4 animate-pulse" />
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">Veuillez biper le QR Code du Manifeste Voyage</label>
                    
                    <div className="w-full max-w-md flex border-2 border-zinc-800 focus-within:border-blue-500 transition-all">
                        <input 
                            type="text" 
                            placeholder="ATTENTE DU SCAN MANIFESTE..."
                            value={saisieManifeste}
                            onChange={(e) => setSaisieManifeste(e.target.value)}
                            disabled={chargement}
                            autoFocus
                            className="flex-1 bg-zinc-950 px-4 py-3 text-xs focus:outline-none placeholder-zinc-700 font-bold uppercase"
                        />
                        <button type="submit" disabled={chargement || !saisieManifeste.trim()} className="bg-blue-600 font-bold text-zinc-900 px-6 hover:bg-blue-500 text-xs disabled:opacity-50">
                            {chargement ? 'CHARGEMENT...' : 'CHARGER'}
                        </button>
                    </div>
                </form>
            ) : (
                /* APERÇU ET CONFIRMATION DES INFOS DU VOYAGE AVANT DE PASSER AUX COLIS */
                <div className="bg-zinc-900 border-2 border-zinc-800 p-4 animate-fadeIn">
                    <div className="border-b border-zinc-800 pb-3 mb-4 flex justify-between items-center">
                        <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">📋 Vérification du Manifeste chargé</span>
                        <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 border border-blue-500/20 font-bold font-mono">
                            {manifesteTemporaire.pieces?.length || 0} COLIS DEDANS
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-zinc-400 mb-6">
                        <div className="bg-zinc-950 p-3 border border-zinc-850">🚌 BUS / PLAQUE: <strong className="text-zinc-100 block mt-1">{manifesteTemporaire.manifeste_details?.bus?.plaque || 'N/A'}</strong></div>
                        <div className="bg-zinc-950 p-3 border border-zinc-850">📍 PROVENANCE: <strong className="text-zinc-100 block mt-1">{manifesteTemporaire.manifeste_details?.agence_depart?.nom || 'N/A'}</strong></div>
                        <div className="bg-zinc-950 p-3 border border-zinc-850">👨‍✈️ CHAUFFEUR: <strong className="text-zinc-100 block mt-1">{manifesteTemporaire.manifeste_details?.chauffeur || 'N/A'}</strong></div>
                    </div>

                    {/* APERÇU DU CORPS DU MANIFESTE (LA LISTE) */}
                    <div className="mb-6">
                        <div className="text-[10px] text-zinc-500 font-bold uppercase mb-2">Liste des colis présents dans ce Manifeste :</div>
                        <div className="max-h-48 overflow-y-auto border border-zinc-800 bg-zinc-950 p-2 flex flex-col gap-1.5">
                            {manifesteTemporaire.pieces?.map((p, index) => (
                                <div key={index} className="flex justify-between items-center text-[11px] p-2 bg-zinc-900/60 border border-zinc-850">
                                    <span className="font-bold text-zinc-300">{p.sub_tracking_code}</span>
                                    <span className="text-zinc-500">{p.nature_piece} ({p.poids_kg} kg)</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* BOUTON D'ACTION POUR ACTIVER L'ETAPE 2 */}
                    <div className="flex gap-3 justify-end">
                        <button 
                            type="button"
                            onClick={() => setManifesteTemporaire(null)}
                            className="bg-zinc-800 text-zinc-400 text-xs px-4 py-2.5 font-bold border border-zinc-700 hover:bg-zinc-700 uppercase"
                        >
                            Annuler / Ré-essayer
                        </button>
                        <button 
                            type="button"
                            onClick={() => onManifesteValide(manifesteTemporaire)}
                            className="bg-emerald-600 text-zinc-950 text-xs px-6 py-2.5 font-bold hover:bg-emerald-500 flex items-center gap-2 uppercase"
                        >
                            <CheckCircle2 size={16} /> C'est bien ce Manifeste, Ouvrir le Scanner Colis
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ScannerManifeste;