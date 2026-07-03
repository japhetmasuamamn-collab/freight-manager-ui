import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
// Ajout des icônes MessageSquare et Share2 pour les nouvelles actions
import { Package, Truck, MapPin, CheckCircle2, Layers, Copy, Check, Calendar, ChevronDown, ChevronUp, Clock, ShieldCheck, MessageSquare, Share2 } from 'lucide-react';

const SuiviPublic = () => {
    const { code } = useParams();
    const [colis, setColis] = useState(null);
    const [erreur, setErreur] = useState(false);
    const [copie, setCopie] = useState(false);
    const [historiqueOuvert, setHistoriqueOuvert] = useState(true);

    useEffect(() => {
        axios.get(`${import.meta.env.VITE_API_URL}/public/colis/${code}`)
            .then(res => {
                setColis(res.data);
                setErreur(false);
            })
            .catch(err => {
                console.error("Erreur de récupération", err);
                setErreur(true);
            });
    }, [code]);

    const copierCode = (text) => {
        navigator.clipboard.writeText(text);
        setCopie(true);
        setTimeout(() => setCopie(false), 2000);
    };

    // --- NOUVELLE FONCTIONNALITÉ : GENERATION LIEN WHATSAPP ---
    const envoyerSurWhatsApp = () => {
        const codeSuivi = colis.code_scanne_est_piece || colis.tracking_code;
        const lienSuivi = `${window.location.origin}/suivi/${codeSuivi}`;
        
        // Message propre et structuré pour le client
        const texte = `Bonjour ! Voici le lien direct pour suivre mon colis chez *Classic Coach* :\n\n` +
                      `📦 *Code :* ${codeSuivi}\n` +
                      `📍 *Destination :* ${colis.destination}\n` +
                      `🏁 *Statut actuel :* ${colis.code_scanne_est_piece ? colis.statut_piece_scanne : colis.statut_global}\n\n` +
                      `Cliquez ici pour voir l'évolution : ${lienSuivi}`;
        
        // Encodage propre des espaces et caractères spéciaux pour l'URL
        const urlWhatsApp = `https://wa.me/?text=${encodeURIComponent(texte)}`;
        window.open(urlWhatsApp, '_blank');
    };

    // --- NOUVELLE FONCTIONNALITÉ : PARTAGE NATIF / MULTI-PLATEFORME ---
    const partagerSuivi = () => {
        const codeSuivi = colis.code_scanne_est_piece || colis.tracking_code;
        const lienSuivi = `${window.location.origin}/suivi/${codeSuivi}`;

        if (navigator.share) {
            navigator.share({
                title: `Suivi Colis Classic Coach - ${codeSuivi}`,
                text: `Suivez mon colis à destination de ${colis.destination}`,
                url: lienSuivi,
            }).catch(err => console.log("Erreur lors du partage", err));
        } else {
            // Repli sur PC si l'API de partage n'existe pas : on copie le lien complet
            navigator.clipboard.writeText(lienSuivi);
            alert("Lien de suivi complet copié dans le presse-papier !");
        }
    };

    if (erreur) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
                <div className="w-full max-w-lg bg-white rounded-[32px] p-10 shadow-2xl border border-red-500/10 text-center">
                    <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ShieldCheck size={32} />
                    </div>
                    <h1 className="text-xl font-black uppercase text-gray-900 mb-2">Code introuvable</h1>
                    <p className="text-gray-500 text-sm font-medium">Aucun colis correspondant trouvé.</p>
                </div>
            </div>
        );
    }

    if (!colis) return <div className="min-h-screen flex items-center justify-center font-bold tracking-widest text-gray-400 animate-pulse text-xs uppercase">Chargement des données de suivi...</div>;

    const etapes = ["Reçu", "En transit", "Arrivé", "Livré"];
    
    const obtenirIndexStatut = (statut) => {
        const s = statut?.toLowerCase() || "";
        if (s.includes("transit")) return 1;
        if (s.includes("arrivé") || s.includes("arrive")) return 2;
        if (s.includes("livré") || s.includes("livre")) return 3;
        return 0;
    };

    const indexActuel = obtenirIndexStatut(colis.code_scanne_est_piece ? colis.statut_piece_scanne : colis.statut_global);

    return (
        <div className="min-h-screen bg-gray-50/50 p-4 md:p-8 flex flex-col items-center justify-center font-sans antialiased">
            <div className="w-full max-w-lg bg-white rounded-[32px] p-6 md:p-8 shadow-xl shadow-gray-200/50 border border-gray-100 space-y-6">
                
                {/* LOGO */}
                <div className="text-center">
                    <h1 className="text-2xl font-black italic uppercase tracking-tighter text-gray-900">
                        Classic Coach <span className="text-blue-600">Tracking</span>
                    </h1>
                    <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mt-1">Espace public de suivi</p>
                </div>

                {/* TIMELINE PROGRESSIVE */}
                <div className="flex justify-between mb-4 relative pt-4">
                    {etapes.map((step, idx) => {
                        const estActif = idx === indexActuel;
                        const estPasse = idx <= indexActuel;

                        return (
                            <div key={step} className="flex flex-col items-center z-10 flex-1">
                                <div className="relative">
                                    {estActif && (
                                        <span className="absolute -inset-1.5 inline-flex h-15 w-15 rounded-full bg-blue-500/20 opacity-100 animate-pulse border border-blue-500/30"></span>
                                    )}
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center border-[3.5px] transition-all duration-500 relative ${
                                        estActif ? 'bg-blue-600 border-blue-100 text-white shadow-lg shadow-blue-500/20' :
                                        estPasse ? 'bg-gray-950 border-gray-950 text-white' : 'bg-white border-gray-100 text-gray-300'
                                    }`}>
                                        {idx === 0 && <Package size={18} strokeWidth={2.5}/>}
                                        {idx === 1 && <Truck size={18} strokeWidth={2.5}/>}
                                        {idx === 2 && <MapPin size={18} strokeWidth={2.5}/>}
                                        {idx === 3 && <CheckCircle2 size={18} strokeWidth={2.5}/>}
                                    </div>
                                </div>
                                <p className={`text-[10px] mt-2.5 font-black uppercase tracking-wider ${estPasse ? 'text-gray-900' : 'text-gray-300'}`}>
                                    {step}
                                </p>
                            </div>
                        );
                    })}
                    <div className="absolute top-[38px] left-[12.5%] w-[75%] h-[4px] bg-gray-100 -z-0 rounded-full">
                        <div 
                            className="h-full bg-blue-600 transition-all duration-700 ease-out rounded-full" 
                            style={{ width: `${(indexActuel / (etapes.length - 1)) * 100}%` }}
                        ></div>
                    </div>
                </div>

                {/* BLOC CODE DE SUIVI + ACTIONS DE PARTAGE */}
                <div className="space-y-2">
                    <div className="bg-gray-50 p-4 rounded-2xl flex justify-between items-center border border-gray-100">
                        <div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Code de suivi</p>
                            <p className="text-xl font-black tracking-tight uppercase text-gray-900">
                                {colis.code_scanne_est_piece || colis.tracking_code}
                            </p>
                        </div>
                        <button 
                            onClick={() => copierCode(colis.code_scanne_est_piece || colis.tracking_code)}
                            className={`p-2.5 rounded-xl border transition-all ${copie ? 'bg-green-50 border-green-200 text-green-600' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                        >
                            {copie ? <Check size={16} /> : <Copy size={16} />}
                        </button>
                    </div>

                    {/* ACTIONS CLICKS WHATSAPP & PARTAGE GÉNÉRAL */}
                    <div className="grid grid-cols-5 gap-2">
                        <button
                            onClick={envoyerSurWhatsApp}
                            className="col-span-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-wider text-[10px] py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm shadow-emerald-600/10"
                        >
                            <MessageSquare size={14} fill="currentColor" /> Garder le suivi sur WhatsApp
                        </button>
                        <button
                            onClick={partagerSuivi}
                            className="col-span-1 bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-xl transition-all flex items-center justify-center"
                            title="Partager le lien"
                        >
                            <Share2 size={14} />
                        </button>
                    </div>
                </div>

                {/* GRILLE DÉTAILLÉE */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="p-4 border border-gray-100 bg-white rounded-2xl shadow-sm">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">Poids total</p>
                        <p className="font-black text-base text-gray-900">{colis.poids_total.toFixed(2)} KG</p>
                    </div>
                    <div className="p-4 border border-gray-100 bg-white rounded-2xl shadow-sm">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">Nombre de pièces</p>
                        <p className="font-black text-base text-blue-600 flex items-center gap-1.5">
                            <Layers size={16} /> {colis.nombre_pieces} pce(s)
                        </p>
                    </div>
                    <div className="p-4 border border-gray-100 bg-white rounded-2xl shadow-sm">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">Livraison prévue</p>
                        <p className="font-black text-xs text-gray-900 flex items-center gap-1.5">
                            <Calendar size={15} className="text-gray-400" /> {colis.date_estimee}
                        </p>
                    </div>
                    <div className="p-4 border border-gray-100 bg-white rounded-2xl shadow-sm">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">Destination</p>
                        <p className="font-black text-xs text-gray-900 flex items-center gap-1.5">
                            <MapPin size={15} className="text-red-500" /> {colis.destination}
                        </p>
                    </div>
                </div>

                {/* HISTORIQUE DE TRAÇABILITÉ */}
                <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                    <button 
                        onClick={() => setHistoriqueOuvert(!historiqueOuvert)}
                        className="w-full bg-gray-50/50 p-4 flex justify-between items-center border-b border-gray-100 hover:bg-gray-50"
                    >
                        <span className="text-[11px] font-black text-gray-600 uppercase tracking-wider flex items-center gap-2">
                            <Clock size={14} className="text-gray-400" /> Historique de Traçabilité
                        </span>
                        {historiqueOuvert ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                    </button>
                    
                    {historiqueOuvert && (
                        <div className="p-4 bg-white space-y-5 relative before:absolute before:top-6 before:bottom-6 before:left-[21px] before:w-0.5 before:bg-gray-100">
                            {colis.historique?.map((hist, index) => (
                                <div key={index} className="flex items-start gap-4 relative z-10">
                                    <div className={`w-3 h-3 rounded-full border-2 mt-1 bg-white ${
                                        index === 0 ? 'border-blue-600 bg-blue-600 ring-4 ring-blue-100' : 'border-gray-300'
                                    }`} />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-baseline gap-2">
                                            <p className={`text-xs font-black uppercase tracking-tight ${index === 0 ? 'text-blue-600' : 'text-gray-800'}`}>{hist.titre}</p>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1 leading-relaxed">{hist.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* COMPOSANTS DE L'ENVOI */}
                {colis.nombre_pieces > 1 && (
                    <div>
                        <p className="text-[11px] font-black text-gray-400 uppercase tracking-wider mb-2.5 px-1">Composants de l'envoi</p>
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                            {colis.pieces?.map((piece) => {
                                const estLaPieceScanne = colis.code_scanne_est_piece === piece.sub_tracking_code;
                                return (
                                    <div 
                                        key={piece.sub_tracking_code} 
                                        className={`p-3.5 rounded-xl border text-xs flex justify-between items-center ${
                                            estLaPieceScanne ? 'border-blue-500 bg-blue-50/40 ring-2 ring-blue-500/10' : 'border-gray-100 bg-white'
                                        }`}
                                    >
                                        <div className="flex flex-col">
                                            <span className="text-[9px] font-mono font-bold text-gray-400">{piece.sub_tracking_code}</span>
                                            <span className="font-bold text-gray-800 uppercase mt-0.5">{piece.nature_contenu}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="font-black text-gray-500">{piece.poids_kg} KG</span>
                                            <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${
                                                piece.statut === "En transit" ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                                piece.statut === "Arrivé" ? 'bg-green-50 text-green-700 border-green-200' :
                                                'bg-gray-50 text-gray-600 border-gray-200'
                                            }`}>
                                                {piece.statut}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

export default SuiviPublic;