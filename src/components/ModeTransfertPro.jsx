import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Html5Qrcode } from "html5-qrcode";
import { RefreshCcw, Package, Terminal, X, Loader2, ChevronDown, ChevronUp, MapPin } from 'lucide-react';

const ModeTransfertPro = ({ agentId, baseUrl }) => {
    const [step, setStep] = useState('WAITING_FOR_COLIS'); 
    const [colisInput, setColisInput] = useState('');
    const [rackInput, setRackInput] = useState('');
    const [colisInfo, setColisInfo] = useState(null); 
    
    const [logs, setLogs] = useState([`[INIT] Console prête. Agent ID: ${agentId || 'Non spécifié'}`]);
    const [loading, setLoading] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [showLogs, setShowLogs] = useState(false);

    // Références pour garder l'état à jour dans les callbacks asynchrones
    const html5QrCodeRef = useRef(null);
    const stepRef = useRef(step);
    const colisInfoRef = useRef(colisInfo);

    const getApiUrl = () => baseUrl || import.meta.env.VITE_API_URL || '';

    useEffect(() => { stepRef.current = step; }, [step]);
    useEffect(() => { colisInfoRef.current = colisInfo; }, [colisInfo]);

    const addLog = (text) => {
        const time = new Date().toLocaleTimeString();
        setLogs((prev) => [`[${time}] ${text}`, ...prev]);
    };

    // --- NETTOYAGE / ARRÊT SÉCURISÉ ---
    const stopScanner = useCallback(async () => {
        if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
            try {
                await html5QrCodeRef.current.stop();
                addLog("CAMERA -> Caméra mise en veille.");
            } catch (e) {
                console.error("Erreur lors du stop:", e);
            }
        }
        setIsScanning(false);
    }, []);

    // --- DÉMARRAGE DU SCANNER ---
    // --- DÉMARRAGE DU SCANNER ---
    const startScanner = useCallback(async () => {
        setTimeout(async () => {
            const element = document.getElementById("transfer-reader");
            if (!element) return;

            if (!html5QrCodeRef.current) {
                html5QrCodeRef.current = new Html5Qrcode("transfer-reader");
            }

            if (html5QrCodeRef.current.isScanning) return;

            try {
                setIsScanning(true);
                await html5QrCodeRef.current.start(
                    { facingMode: "environment" },
                    { 
                        fps: 15, // Un peu plus de FPS pour plus de réactivité au mouvement
                        // En enlevant qrbox, html5-qrcode scanne TOUT l'écran vidéo disponible
                        // Plus besoin de viser au millimètre près dans un micro-carré.
                    },
                    (text) => handleScanSuccess(text),
                    () => {} 
                );
            } catch (error) {
                console.error("Échec start:", error);
                setIsScanning(false);
            }
        }, 250);
    }, []);

    // --- CAPTURE DU CODE ---
    const handleScanSuccess = async (decodedText) => {
        // Extrait le code propre si c'est une URL
        const scannedValue = decodedText.split('/').pop().trim();
        if (!scannedValue) return;

        if (typeof window !== 'undefined' && window.navigator?.vibrate) {
            window.navigator.vibrate(100);
        }

        // On stoppe IMMÉDIATEMENT le scanner pour bloquer d'autres scans pendant le traitement API
        await stopScanner();

        if (stepRef.current === 'WAITING_FOR_COLIS') {
            verifyColisBeforeTransfer(scannedValue);
        } else if (stepRef.current === 'WAITING_FOR_RACK') {
            if (colisInfoRef.current) {
                executeTransfer(colisInfoRef.current.code, scannedValue);
            } else {
                addLog("ERREUR -> Aucun colis en mémoire pour le transfert.");
                startScanner();
            }
        }
    };

    // Cycle de vie initial unique du composant
    useEffect(() => {
        startScanner();
        return () => {
            if (html5QrCodeRef.current) {
                html5QrCodeRef.current.stop().catch(e => console.error(e));
            }
        };
    }, [startScanner]);

    // --- ACTION 1 : VÉRIFICATION DU COLIS ---
    const verifyColisBeforeTransfer = async (code) => {
        setLoading(true);
        addLog(`VÉRIFICATION -> Analyse du code [${code}]...`);
        try {
            const response = await fetch(`${getApiUrl()}/colis/verifier/${code}`);
            const data = await response.json();

            if (response.ok) {
                setColisInfo(data); 
                addLog(`INFO -> Trouvé : ${data.type} (Position : ${data.emplacement_actuel})`);
                setStep('WAITING_FOR_RACK');
            } else {
                addLog(`ÉCHEC -> ${data.detail || 'Code inconnu.'}`);
            }
        } catch (err) {
            addLog(`ERREUR -> Impossible de joindre l'API.`);
        } finally {
            setLoading(false);
            // Relance proprement la caméra pour l'étape suivante
            startScanner(); 
        }
    };

    // --- ACTION 2 : STRATÉGIE DE TRANSFERT ---
    // --- ACTION 2 : STRATÉGIE DE TRANSFERT ---
    // --- ACTION 2 : STRATÉGIE DE TRANSFERT ---
    const executeTransfer = async (colisCode, rackCode) => {
        setLoading(true);
        addLog(`REQUÊTE -> Transfert de ${colisCode} vers ${rackCode}...`);
        
        try {
            // Envoi d'un vrai objet JSON dans le body
            const response = await fetch(`${getApiUrl()}/colis/transferer`, {
                method: 'POST',
                headers: { 
                    'Accept': 'application/json',
                    'Content-Type': 'application/json' // Crucial pour FastAPI
                },
                body: JSON.stringify({
                    item_or_colis_code: colisCode,
                    target_emplacement_code: rackCode,
                    agent_id: agentId || ''
                })
            });
            
            const data = await response.json();

            if (response.ok) {
                addLog(`SUCCÈS -> ${data.message || 'Transfert effectué !'}`);
                setColisInput('');
                setRackInput('');
                setColisInfo(null);
                setStep('WAITING_FOR_COLIS');
            } else {
                // Extraction propre du message d'erreur de validation FastAPI si existant
                let errorMsg = "Erreur de validation";
                if (data.detail && Array.isArray(data.detail)) {
                    errorMsg = data.detail.map(err => `${err.loc.join('.')}: ${err.msg}`).join(' | ');
                } else if (data.detail) {
                    errorMsg = data.detail;
                } else {
                    errorMsg = JSON.stringify(data);
                }
                addLog(`ÉCHEC -> Code ${response.status} : ${errorMsg}`);
                setRackInput('');
            }
        } catch (err) {
            addLog(`ERREUR -> Erreur de connexion réseau.`);
        } finally {
            setLoading(false);
            startScanner();
        }
    };
    const handleManualColisSubmit = (e) => {
        e.preventDefault();
        if (!colisInput.trim()) return;
        stopScanner().then(() => verifyColisBeforeTransfer(colisInput.trim()));
    };

    const handleManualRackSubmit = (e) => {
        e.preventDefault();
        if (!rackInput.trim() || !colisInfo) return;
        stopScanner().then(() => executeTransfer(colisInfo.code, rackInput.trim()));
    };

    const cancelCurrentSession = async () => {
        await stopScanner();
        setColisInput('');
        setRackInput('');
        setColisInfo(null);
        setStep('WAITING_FOR_COLIS');
        addLog(`ANNULATION -> Session réinitialisée.`);
        startScanner();
    };

    return (
        <div className="w-full flex flex-col gap-3 max-w-md mx-auto px-2 pb-6 antialiased text-white">
            
            {/* BANDEAU ETAPE */}
            <div className={`w-full p-3.5 rounded-2xl border text-xs font-bold uppercase tracking-wide flex items-center justify-between transition-all ${
                step === 'WAITING_FOR_COLIS' ? 'bg-blue-600/10 border-blue-500/20 text-blue-400' : 'bg-orange-600/10 border-orange-500/20 text-orange-400'
            }`}>
                <div className="flex items-center gap-2">
                    <span className="flex h-2 w-2 relative">
                        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${step === 'WAITING_FOR_COLIS' ? 'bg-blue-400' : 'bg-orange-400'}`}></span>
                        <span className={`relative inline-flex rounded-full h-2 w-2 ${step === 'WAITING_FOR_COLIS' ? 'bg-blue-500' : 'bg-orange-500'}`}></span>
                    </span>
                    <span className="truncate">{step === 'WAITING_FOR_COLIS' ? '1. Scanner Colis / Item' : '2. Scanner Nouvel Emplacement'}</span>
                </div>
            </div>

            {/* ZONE CORE CONTENEUR */}
            <div className="w-full flex flex-col gap-3 bg-zinc-900 border border-white/5 p-3 rounded-3xl">
                
                {/* APPAREIL PHOTO CONTENEUR */}
                <div className="relative w-full aspect-[4/3] bg-black rounded-2xl overflow-hidden border border-white/5 flex items-center justify-center">
                    <div id="transfer-reader" className="w-full h-full object-cover"></div>
                    {isScanning && !loading && (
                        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                            {/* Agrandi à w-64 h-64 pour donner une impression d'ouverture et de liberté au scan */}
                            <div className={`w-64 h-64 border-2 rounded-2xl transition-colors ${
                                step === 'WAITING_FOR_COLIS' 
                                    ? 'border-blue-500/70 shadow-[0_0_25px_rgba(59,130,246,0.2)]' 
                                    : 'border-orange-500/70 shadow-[0_0_25px_rgba(249,115,22,0.2)]'
                            }`}></div>
                        </div>
                    )}
                    {loading && (
                        <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center gap-2">
                            <Loader2 className="animate-spin text-blue-500" size={28} />
                            <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">Traitement en cours...</span>
                        </div>
                    )}
                </div>

                {/* BLOC INFOS DE L'ITEM */}
                {step === 'WAITING_FOR_RACK' && colisInfo && (
                    <div className="p-3 bg-black/60 rounded-xl border border-white/10 flex flex-col gap-2 mx-0.5 animate-in slide-in-from-top-2 duration-200">
                        <div className="flex items-center justify-between border-b border-white/5 pb-1.5">
                            <div className="flex items-center gap-2 min-w-0">
                                <Package size={14} className="text-blue-400 shrink-0" />
                                <span className="text-xs font-bold font-mono text-zinc-200 truncate">{colisInfo.code}</span>
                            </div>
                            <button onClick={cancelCurrentSession} className="text-zinc-500 hover:text-red-400 p-1 active:scale-90 transition-transform">
                                <X size={16} />
                            </button>
                        </div>
                        <div className="flex items-center justify-between text-[11px]">
                            <div className="flex items-center gap-1.5 text-zinc-400">
                                <MapPin size={12} className="text-orange-400" />
                                <span>Position Actuelle :</span>
                            </div>
                            <span className={`font-mono font-bold px-2 py-0.5 rounded ${colisInfo.emplacement_actuel === 'Aucun' ? 'bg-zinc-800 text-zinc-400' : 'bg-orange-500/20 text-orange-400 border border-orange-500/10'}`}>
                                {colisInfo.emplacement_actuel}
                            </span>
                        </div>
                        <div className="text-[10px] font-mono text-zinc-500 italic">
                            {colisInfo.details} — Prêt pour réajustement.
                        </div>
                    </div>
                )}

                {/* FLUX DIAGNOSTIC */}
                <div className="border border-white/5 rounded-xl overflow-hidden bg-black/20">
                    <button onClick={() => setShowLogs(!showLogs)} className="w-full px-3 py-2 flex items-center justify-between text-zinc-500 text-[10px] font-mono uppercase font-black">
                        <div className="flex items-center gap-1.5">
                            <Terminal size={12} className={step === 'WAITING_FOR_COLIS' ? 'text-blue-500' : 'text-orange-500'} />
                            <span>Flux Diagnostic ({logs.length})</span>
                        </div>
                        {showLogs ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                    {showLogs && (
                        <div className="px-3 pb-3 pt-1 border-t border-white/5 font-mono text-[10px] text-zinc-400 space-y-1 max-h-[100px] overflow-y-auto scrollbar-none">
                            {logs.map((log, i) => (
                                <div key={i} className={`leading-normal break-all py-0.5 ${log.includes('SUCCÈS') ? 'text-emerald-400' : log.includes('ÉCHEC') ? 'text-red-400' : ''}`}>{log}</div>
                            ))}
                        </div>
                    )}
                </div>

                {/* FORMULAIRES MANUELS */}
                <div className="pt-1 font-mono">
                    {step === 'WAITING_FOR_COLIS' ? (
                        <form onSubmit={handleManualColisSubmit} className="flex gap-2">
                            <input 
                                type="text"
                                className="flex-1 bg-black text-white border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                                placeholder="Scanner ou taper Code Colis..."
                                value={colisInput}
                                onChange={(e) => setColisInput(e.target.value)}
                                disabled={loading}
                            />
                            <button type="submit" className="bg-zinc-800 active:bg-zinc-700 text-white text-xs px-3 rounded-xl font-bold uppercase to-zinc-600">OK</button>
                        </form>
                    ) : (
                        <div className="flex flex-col gap-2">
                            <form onSubmit={handleManualRackSubmit} className="flex gap-2">
                                <input 
                                    type="text"
                                    className="flex-1 bg-black text-orange-400 border border-orange-500/20 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-orange-500"
                                    placeholder="Nouveau Code Emplacement..."
                                    value={rackInput}
                                    onChange={(e) => setRackInput(e.target.value)}
                                    disabled={loading}
                                />
                                <button type="submit" className="bg-orange-600 active:bg-orange-700 text-white text-xs px-3 rounded-xl font-bold uppercase">OK</button>
                            </form>
                            <button type="button" onClick={cancelCurrentSession} className="w-full bg-zinc-800 active:bg-zinc-700 text-zinc-400 text-[11px] py-2 rounded-xl font-bold uppercase">
                                Annuler et réinitialiser
                            </button>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default ModeTransfertPro;