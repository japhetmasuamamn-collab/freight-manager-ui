import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Html5Qrcode } from "html5-qrcode";
import axios from 'axios';
// 🛠️ LIGNE CORRIGÉE (Avec 'Calendar' ajouté proprement)
import { 
    Bus, MapPin, CalendarClock, QrCode, LogOut, Loader2, 
    ArrowLeft, CheckCircle, AlertCircle, Eye, Package, User, Phone, DollarSign, Calendar, GitCompare
} from 'lucide-react';

// Ajoutez cet import tout en haut
import HistoriqueAgentModal from './HistoriqueAgentModal';
import ModeReceptionPro from './ModeReceptionPro';
import ModeTransfertPro from './ModeTransfertPro';

const API_URL = import.meta.env.VITE_API_URL;

const ScannerMobilePro = () => {
    // Initialisation paresseuse (Lazy state)
    const [session] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('auth_session')) || null;
        } catch {
            return null;
        }
    });

    const agentId = session?.agent_id || session?.user?.id || session?.id; 

    // États des données
    const [voyagesDuJour, setVoyagesDuJour] = useState([]);
    const [voyageSelectionne, setVoyageSelectionne] = useState(null);
    const [detailsColis, setDetailsColis] = useState(null); 
    const [modeScanner, setModeScanner] = useState("chargement"); // "chargement" ou "consultation"

    // États de l'UI
    const [scanResult, setScanResult] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isScanning, setIsScanning] = useState(false);

    const [colisReceptionnes, setColisReceptionnes] = useState([]);
    
    const html5QrCodeRef = useRef(null);
    // Référence pour toujours avoir la valeur en temps réel dans le callback du scanner
    const voyageSelectionneRef = useRef(null);

    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [isTransferOpen, setIsTransferOpen] = useState(false);

    const [manifesteActif, setManifesteActif] = useState(null);
    const [listePieces, setListePieces] = useState([]);

    useEffect(() => {
        voyageSelectionneRef.current = voyageSelectionne;
    }, [voyageSelectionne]);

    const modeScannerRef = useRef(modeScanner);

    // Et on synchronise la Ref à chaque fois que l'état change
    useEffect(() => {
        modeScannerRef.current = modeScanner;
    }, [modeScanner]);

    const manifesteActifRef = useRef(manifesteActif);

    // Synchronise la Ref à chaque fois que le manifeste change
    useEffect(() => {
        manifesteActifRef.current = manifesteActif;
    }, [manifesteActif]);

    // Récupération des voyages de l'agent
    const fetchVoyagesAgent = useCallback(async () => {
        if (!agentId) return;
        setIsLoading(true);
        try {
            const response = await axios.get(`${API_URL}/agents/${agentId}/voyages-du-jour`);
            setVoyagesDuJour(response.data);
        } catch (error) {
            console.error("Erreur chargement voyages:", error);
        } finally {
            setIsLoading(false);
        }
    }, [agentId]);

    useEffect(() => {
        if (!agentId) {
            setIsLoading(false);
            return;
        }
        fetchVoyagesAgent();
    }, [agentId, fetchVoyagesAgent]);

    // --- LOGIQUE DU SCANNER ---
    
    const stopScanner = useCallback(async () => {
        if (html5QrCodeRef.current?.isScanning) {
            try {
                await html5QrCodeRef.current.stop();
            } catch (error) {
                console.error("Erreur arrêt caméra:", error);
            }
        }
        setIsScanning(false);
    }, []);

    const startScanner = useCallback(async () => {
        setTimeout(async () => {
            const element = document.getElementById("reader");
            if (!element) return;

            if (!html5QrCodeRef.current) {
                html5QrCodeRef.current = new Html5Qrcode("reader");
            }
            if (html5QrCodeRef.current.isScanning) return;

            try {
                setIsScanning(true);
                await html5QrCodeRef.current.start(
                    { facingMode: "environment" },
                    { fps: 10, qrbox: { width: 250, height: 250 } },
                    (decodedText) => handleScanSuccess(decodedText)
                );
            } catch (error) {
                console.error("Erreur démarrage caméra:", error);
                setIsScanning(false);
            }
        }, 150);
    }, []);

    useEffect(() => {
        return () => {
            if (html5QrCodeRef.current) {
                stopScanner().then(() => {
                    html5QrCodeRef.current = null;
                });
            }
        };
    }, [stopScanner]);

    // Au début de ton composant d'Écran de Scan (Écran 2)
    useEffect(() => {
        const rafraichirChargeBus = async () => {
            const voyageId = voyageSelectionne?.id || voyageSelectionne?.id_voyage;
            if (!voyageId) return; 
            
            try {
                const response = await axios.get(`${API_URL}/voyages/${voyageId}/statut-charge`);
                
                setVoyageSelectionne(prev => {
                    if (!prev) return null;
                    return {
                        ...prev,
                        poids_actuel: response.data.poids_actuel ?? prev.poids_actuel,
                        poids_restant: response.data.poids_restant ?? prev.poids_restant,
                        capacite_colis_kg: response.data.capacite_colis_kg ?? prev.capacite_colis_kg
                    };
                });
            } catch (error) {
                console.error("Erreur lors du rafraîchissement de la charge :", error);
            }
        };

        rafraichirChargeBus();
    // On écoute l'ID unique du voyage pour éviter les boucles infinies de rafraîchissement
    }, [voyageSelectionne?.id, voyageSelectionne?.id_voyage]);

    // Traitement du scan réussi
    const handleScanSuccess = async (decodedText) => {
        await stopScanner(); 
        if (window.navigator.vibrate) window.navigator.vibrate(200);
        
        const trackingCode = decodedText.split('/').pop();
        const voyageActuel = voyageSelectionneRef.current;
        const modeActuel = modeScannerRef.current; // On récupère le mode ultra-précis ici

        // 1️⃣ CAS A : MODE RÉCEPTION (DÉCHARGEMENT À L'ARRIVÉE)
        if (modeActuel === "reception") {
            if (!agentId) {
                setScanResult({ type: 'error', message: "Votre session a expiré. Reconnectez-vous." });
                setTimeout(() => startScanner(), 2500);
                return;
            }

            // =========================================================================
            // 🚌 ÉTAPE 1 : LE SCAN DU MANIFESTE (AIGUILLAGE STRICT)
            // =========================================================================
            if (trackingCode.toUpperCase().startsWith("VOYAGE:")) {
                let voyageId = trackingCode.substring(7);

                setScanResult({ type: 'info', message: "Manifeste détecté. Chargement du bus..." });

                (async () => {
                    try {
                        const response = await axios.get(`${API_URL}/api/voyages/${voyageId}/manifeste`);
                        
                        // ⚠️ On met à jour l'état React
                        setManifesteActif(response.data.manifeste_details);
                        setListePieces(response.data.pieces || []);
                        
                        setScanResult({ type: 'success', message: "Manifeste chargé ! Prêt pour le déchargement." });
                    } catch (err) {
                        setScanResult({ type: 'error', message: "Impossible de charger ce manifeste. Code invalide." });
                    } finally {
                        setTimeout(() => {
                            setScanResult(null);
                            startScanner(); 
                        }, 2000);
                    }
                })();

                return; 
            }

            // =========================================================================
            // 📦 ÉTAPE 2 : LE SCAN DES COLIS
            // =========================================================================
            
            // 🔍 SÉCURITÉ AMÉLIORÉE : On vérifie l'état actuel. 
            // Si manifesteActif n'est pas encore re-render par React, on s'assure qu'il n'y a pas un problème de scope.
            // =========================================================================
            // 📦 ÉTAPE 2 : LE SCAN DES COLIS (S'exécute uniquement si ce n'est PAS un voyage)
            // =========================================================================

            // 🛠️ LIGNE MODIFIÉE : On utilise la .current de la Ref ici !
            const manifesteEnCours = manifesteActifRef.current; 

            if (!manifesteEnCours) {
                setScanResult({ type: 'error', message: "Veuillez d'abord scanner le QR Code du Manifeste Voyage." });
                setTimeout(() => startScanner(), 2500);
                return;
            }

            // Si on a un manifeste actif, on traite le colis normalement
            (async () => {
                try {
                    const response = await axios.post(`${API_URL}/colis/receptionner`, null, {
                        params: {
                            tracking_code: trackingCode,
                            agent_id: agentId,
                            voyage_id: manifesteEnCours.voyage_id // 🛠️ LIGNE MODIFIÉE
                        }
                    });
                    
                    const dataReçue = response.data;
                    const emplacementTrouve = dataReçue.emplacement || dataReçue.emplacement_suggere?.code || "Zone de vrac / Sol";

                    setScanResult({ type: 'success', message: dataReçue.message });
                    if (typeof setDetailsColis === 'function') setDetailsColis(null); 

                    if (typeof setColisReceptionnes === 'function') {
                        setColisReceptionnes(prev => [
                            { 
                                tracking_code: dataReçue.sub_tracking_code || trackingCode, 
                                emplacement: emplacementTrouve,
                                heure: new Date().toLocaleTimeString() 
                            },
                            ...prev
                        ]);
                    }

                    // Met à jour la ligne en VERT (Arrivé)
                    setListePieces(prev => prev.map(p => 
                        (p.sub_tracking_code === trackingCode || p.colis_parent?.tracking_code === trackingCode)
                            ? { ...p, statut: "ARRIVÉ", emplacement_attribue: emplacementTrouve } : p
                    ));

                } catch (error) {
                    console.error(error);
                    let errorDetail = "Erreur lors de la réception du colis.";
                    if (error.response?.data?.detail) {
                        if (typeof error.response.data.detail === 'string') {
                            errorDetail = error.response.data.detail;
                        } else if (Array.isArray(error.response.data.detail)) {
                            errorDetail = error.response.data.detail[0]?.msg || "Format invalide.";
                        }
                    }
                    setScanResult({ type: 'error', message: errorDetail });
                } finally {
                    setTimeout(() => {
                        setScanResult(null);
                        startScanner();
                    }, 1500);
                }
            })();

            return;
        }

        // 2️⃣ CAS B : MODE ASSIGNATION (EMBARQUEMENT BUS)
        if (voyageActuel && modeActuel !== "consultation") {
            if (!agentId) {
                setScanResult({ type: 'error', message: "Votre session a expiré. Reconnectez-vous." });
                setTimeout(() => startScanner(), 2500);
                return;
            }
            
            try {
                const response = await axios.post(`${API_URL}/colis/scanner`, null, {
                    params: {
                        tracking_code: trackingCode,
                        agent_id: agentId,
                        id_voyage: voyageActuel.id_voyage
                    }
                });

                setScanResult({ type: 'success', message: response.data.message || "Colis embarqué avec succès !" });

                // MAJ SYNCHRONISÉE AVEC LES CLÉS DU BACKEND
                if (response.data.poids_actuel !== undefined) {
                    setVoyageSelectionne(prev => ({
                        ...prev,
                        poids_actuel: response.data.poids_actuel,
                        poids_restant: response.data.poids_restant,
                        capacite_colis_kg: response.data.capacite_colis_kg // On s'assure de garder la capacité cohérente
                    }));
                }

            } catch (error) {
                const errorDetail = error.response?.data?.detail || "Erreur lors de l'affectation au bus.";
                setScanResult({ type: 'error', message: errorDetail });
            } finally {
                setTimeout(() => { 
                    setScanResult(null); 
                    startScanner(); 
                }, 2500);
            }

        } else {
            // 3️⃣ CAS C : MODE SCAN SIMPLE / CONSULTATION (TON CODE ORIGINAL)
            try {
                const response = await axios.get(`${API_URL}/colis/inspecter/${trackingCode}`);
                setDetailsColis(response.data);
            } catch (error) {
                console.error("Erreur lors de l'inspection :", error);
                const errorDetail = error.response?.data?.detail || "Colis/Item introuvable.";
                setScanResult({ type: 'error', message: errorDetail });
                setTimeout(() => { 
                    setScanResult(null); 
                    startScanner(); 
                }, 2500);
            }
        }
    };

    // --- GESTION DES MODES ET NAVIGATION ---

    const activerModeConsultation = async () => {
        await stopScanner();
        setVoyageSelectionne(null);
        setDetailsColis(null);
        setScanResult(null);
        setModeScanner("consultation");
        startScanner();
    };

    const quitterModeConsultation = async () => {
        await stopScanner();
        setModeScanner("chargement");
        setDetailsColis(null);
        setScanResult(null);
    };

    const activerModeReception = async () => {
        await stopScanner();
        setVoyageSelectionne(null);
        setDetailsColis(null);
        setScanResult(null);
        
        // On force le mode ici
        modeScannerRef.current = "reception";
        setModeScanner("reception");
        
        startScanner();
    };

    const quitterModeReception = async () => {
        await stopScanner();
        
        modeScannerRef.current = "chargement";
        setModeScanner("chargement");
        
        setDetailsColis(null);
        setScanResult(null);
    };

    const choisirVoyage = async (voyage) => {
        setModeScanner("chargement");
        setIsLoading(true); // Petit loader visuel pendant la récupération
        
        try {
            // 1. Interroger le serveur pour avoir le poids réel basé sur la table colis_items
            const voyageId = voyage.id || voyage.id_voyage;
            const response = await axios.get(`${API_URL}/voyages/${voyageId}/statut-charge`);
            
            // 2. On injecte immédiatement les vraies valeurs calculées dans l'état
            setVoyageSelectionne({
                ...voyage,
                poids_actuel: response.data.poids_actuel,
                poids_restant: response.data.poids_restant,
                capacite_colis_kg: response.data.capacite_colis_kg
            });
        } catch (error) {
            console.error("Erreur lors de la pré-récupération de la charge du bus :", error);
            // Fallback de secours si l'API échoue temporairement, pour éviter de bloquer l'agent
            setVoyageSelectionne({
                ...voyage,
                poids_actuel: voyage.poids_actuel ?? 0,
                poids_restant: voyage.poids_restant ?? (voyage.capacite_colis_kg ?? 1000),
                capacite_colis_kg: voyage.capacite_colis_kg ?? 1000
            });
        } finally {
            setIsLoading(false);
            startScanner(); // On démarre le scanner une fois l'état proprement alimenté
        }
    };


    const cloturerVoyageDepuisDashboard = async (voyageId) => {
        setIsLoading(true);
        try {
            const response = await axios.post(`${API_URL}/api/voyages/${voyageId}/cloturer`, null, {
                params: {
                    agent_id: agentId 
                }
            });

            if (response.data.status === "success") {
                // CORRECTION : On utilise setVoyagesDuJour (le setter de voyagesDuJour)
                setVoyagesDuJour(prevListe => 
                    prevListe.map(v => v.id_voyage === voyageId 
                        ? { 
                            ...v, 
                            statut_voyage: "en_cours",
                            manifeste: response.data.manifeste
                        } 
                        : v
                    )
                );
                alert("Voyage clôturé avec succès et bus verrouillé !");
            }
        } catch (error) {
            console.error("Erreur lors de la clôture :", error);
            const errorDetail = error.response?.data?.detail || "Impossible de clôturer ce voyage.";
            alert(errorDetail);
        } finally {
            setIsLoading(false);
        }
    };

    const lancerImpressionManifeste = (donnees) => {
        if (!donnees || !donnees.pieces || donnees.pieces.length === 0) {
            alert("Le manifeste ne contient aucun colis pour ce voyage.");
            return;
        }

        const { manifeste_details, pieces } = donnees;

        // Construction du document HTML5 complet pour la mise en page A4 Paysage
        let htmlContent = `
        <!DOCTYPE html>
        <html lang="fr">
        <head>
            <meta charset="UTF-8">
            <title>Manifeste de Chargement - ${manifeste_details.bus.plaque}</title>
            <style>
                /* Force le navigateur à configurer l'impression en A4 Paysage */
                @page { 
                    size: A4 landscape; 
                    margin: 10mm 15mm 10mm 15mm; 
                }
                
                body { 
                    font-family: 'Segoe UI', Arial, sans-serif; 
                    color: #0f172a; 
                    font-size: 11px; 
                    line-height: 1.4; 
                    margin: 0; 
                    padding: 0;
                    background-color: #ffffff;
                }
                
                /* Structure globale de l'entête */
                .header-table { 
                    width: 100%; 
                    border-collapse: collapse; 
                    border: none; 
                    margin-bottom: 20px;
                }
                .header-table td { 
                    border: none; 
                    padding: 0; 
                    background: transparent !important;
                }
                
                .logo-zone { 
                    font-size: 24px; 
                    font-weight: 800; 
                    color: #1e3a8a; 
                    text-transform: uppercase; 
                    letter-spacing: 0.5px;
                }
                .logo-sub { 
                    font-size: 10px; 
                    color: #475569; 
                    font-weight: 500; 
                    margin-top: 2px;
                }
                
                .title-zone { 
                    text-align: center; 
                    vertical-align: middle;
                }
                .title-zone h1 { 
                    margin: 0; 
                    font-size: 20px; 
                    color: #1e293b;
                    letter-spacing: 1px;
                }
                .voyage-badge { 
                    display: inline-block; 
                    background: #f1f5f9; 
                    color: #334155; 
                    padding: 4px 10px; 
                    font-weight: 700; 
                    border-radius: 6px; 
                    font-size: 10px; 
                    margin-top: 6px;
                    border: 1px solid #cbd5e1;
                }
                
                .qr-zone { 
                    text-align: right; 
                    vertical-align: middle;
                }
                .qr-image {
                    width: 95px;
                    height: 95px;
                    border: 1px solid #e2e8f0;
                    padding: 4px;
                    background: white;
                    border-radius: 6px;
                }
                .qr-caption {
                    font-size: 8px;
                    color: #64748b;
                    text-align: right;
                    margin-top: 3px;
                    font-family: monospace;
                    font-weight: bold;
                }

                /* Cartes d'informations logistiques */
                .meta-grid { 
                    display: flex; 
                    gap: 12px; 
                    margin-bottom: 20px; 
                }
                .meta-card { 
                    flex: 1; 
                    background: #f8fafc; 
                    border: 1px solid #cbd5e1; 
                    border-radius: 6px; 
                    padding: 10px 14px; 
                }
                .meta-card h3 { 
                    margin: 0 0 8px 0; 
                    font-size: 11px; 
                    text-transform: uppercase; 
                    color: #1e3a8a; 
                    border-bottom: 1px solid #e2e8f0; 
                    padding-bottom: 4px; 
                }
                .meta-row { 
                    display: flex; 
                    justify-content: space-between; 
                    margin-bottom: 4px; 
                }
                .meta-label { color: #64748b; font-weight: 500; }
                .meta-value { font-weight: 600; color: #0f172a; }

                /* Tableau principal des pièces */
                table.data-table { 
                    width: 100%; 
                    border-collapse: collapse; 
                    margin-bottom: 25px; 
                    border: 1px solid #94a3b8; 
                }
                table.data-table th { 
                    background-color: #1e3a8a; 
                    color: #ffffff; 
                    text-transform: uppercase; 
                    font-size: 9px; 
                    padding: 9px 6px; 
                    text-align: left; 
                    border: 1px solid #94a3b8;
                    letter-spacing: 0.3px;
                }
                table.data-table td { 
                    padding: 7px 6px; 
                    border: 1px solid #cbd5e1; 
                    font-size: 10px; 
                    vertical-align: top; 
                }
                table.data-table tr:nth-child(even) td { 
                    background-color: #f8fafc; 
                }
                
                .font-mono { font-family: monospace; font-size: 10.5px; font-weight: bold; }
                .poids-highlight { background: #e2e8f0; font-weight: bold; padding: 2px 5px; border-radius: 4px; border: 1px solid #cbd5e1; color: #1e293b; }

                /* Espaces de validation et signatures */
                .signature-section { 
                    display: flex; 
                    justify-content: space-between; 
                    margin-top: 30px; 
                    page-break-inside: avoid; 
                }
                .signature-box { 
                    width: 31%; 
                    border: 1px dashed #64748b; 
                    border-radius: 6px; 
                    height: 85px; 
                    padding: 10px; 
                    position: relative; 
                    background: #fdfdfd; 
                }
                .signature-title { 
                    font-size: 10px; 
                    font-weight: bold; 
                    color: #1e293b; 
                    text-transform: uppercase; 
                    border-bottom: 1px solid #e2e8f0; 
                    padding-bottom: 4px; 
                }
                .signature-desc { font-size: 8.5px; color: #475569; margin-top: 5px; line-height: 1.3; }
                .signature-date { position: absolute; bottom: 6px; left: 10px; font-size: 8px; color: #94a3b8; }
            </style>
        </head>
        <body>

            <table class="header-table">
                <tr>
                    <td style="width: 35%;">
                        <div class="logo-zone">CLASSIC COACH</div>
                        <div class="logo-sub">Transport & Logistique de Fret Interurbain</div>
                    </td>
                    <td class="title-zone" style="width: 40%;">
                        <h1>MANIFESTE DE CHARGEMENT</h1>
                        <div class="voyage-badge">DOCUMENT OFFICIEL DE ROUTE</div>
                    </td>
                    <td class="qr-zone" style="width: 25%;">
                        <img class="qr-image" src="${manifeste_details.qrcode_manifeste_url}" alt="QR Code Voyage" />
                        <div class="qr-caption">SCAN ARRIVÉE : ${manifeste_details.voyage_id.substring(0,8).toUpperCase()}</div>
                    </td>
                </tr>
            </table>

            <div class="meta-grid">
                <div class="meta-card">
                    <h3>📍 Ligne & Horaires</h3>
                    <div class="meta-row"><span class="meta-label">Agence Départ :</span><span class="meta-value">${manifeste_details.agence_depart.nom}</span></div>
                    <div class="meta-row"><span class="meta-label">Agence Destination :</span><span class="meta-value">${manifeste_details.agence_destination.nom}</span></div>
                    <div class="meta-row"><span class="meta-label">Date/Heure Départ :</span><span class="meta-value">${manifeste_details.date_depart_prevue}</span></div>
                </div>
                <div class="meta-card">
                    <h3>🚌 Matériel & Équipage</h3>
                    <div class="meta-row"><span class="meta-label">Chauffeur Assigné :</span><span class="meta-value">${manifeste_details.chauffeur}</span></div>
                    <div class="meta-row"><span class="meta-label">Bus & Plaque :</span><span class="meta-value">${manifeste_details.bus.modele} [${manifeste_details.bus.plaque}]</span></div>
                    <div class="meta-row"><span class="meta-label">Capacité Fret :</span><span class="meta-value">${manifeste_details.bus.capacite_max_kg} Kg</span></div>
                </div>
                <div class="meta-card">
                    <h3>📊 Résumé de Chargement</h3>
                    <div class="meta-row"><span class="meta-label">Nombre de pièces :</span><span class="meta-value" style="color:#1e3a8a; font-size:12px;">${manifeste_details.statistiques.nombre_total_pieces}</span></div>
                    <div class="meta-row"><span class="meta-label">Poids Total Fret :</span><span class="meta-value" style="color:#16a34a; font-size:12px;">${manifeste_details.statistiques.poids_total_charge_kg} Kg</span></div>
                    <div class="meta-row"><span class="meta-label">Extrait le :</span><span class="meta-value" style="font-weight:normal; font-size:9px;">${manifeste_details.date_generation}</span></div>
                </div>
            </div>

            <table class="data-table">
                <thead>
                    <tr>
                        <th style="width: 4%;">N°</th>
                        <th style="width: 16%;">Code Pièce (Sub-Track)</th>
                        <th style="width: 16%;">Nature Contenu</th>
                        <th style="width: 7%;">Poids</th>
                        <th style="width: 12%;">Code Principal</th>
                        <th style="width: 15%;">Expéditeur</th>
                        <th style="width: 15%;">Destinataire</th>
                        <th style="width: 15%;">Prise en charge par</th>
                    </tr>
                </thead>
                <tbody>
                    ${pieces.map((piece, index) => `
                        <tr>
                            <td style="text-align: center; font-weight: bold;">${index + 1}</td>
                            <td class="font-mono" style="color: #1e3a8a;">${piece.sub_tracking_code}</td>
                            <td style="font-weight: 600; color: #1e293b;">${piece.nature_piece}</td>
                            <td style="text-align: center;"><span class="poids-highlight">${piece.poids_kg} Kg</span></td>
                            <td class="font-mono" style="color: #475569;">${piece.colis_parent.tracking_code}</td>
                            <td>
                                <div style="font-weight: 600;">${piece.colis_parent.expediteur}</div>
                                <div style="font-size: 8.5px; color:#64748b; font-family: monospace;">${piece.colis_parent.expediteur_tel}</div>
                            </td>
                            <td>
                                <div style="font-weight: 600;">${piece.colis_parent.destinataire}</div>
                                <div style="font-size: 8.5px; color:#64748b; font-family: monospace;">${piece.colis_parent.destinataire_tel}</div>
                            </td>
                            <td>
                                <div style="font-weight: 500;">${piece.agent_reception_nom}</div>
                                <div style="font-size: 8.5px; color:#94a3b8;">${piece.date_reception}</div>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>

            <div class="signature-section">
                <div class="signature-box">
                    <div class="signature-title">1. Émetteur (Agence Départ)</div>
                    <div class="signature-desc">Visa pour fermeture, scellé du châssis et validation des inventaires en base.</div>
                    <div class="signature-date">Date: ____/____/______</div>
                </div>
                <div class="signature-box">
                    <div class="signature-title">2. Convoyeur / Chauffeur</div>
                    <div class="signature-desc">Déclare prendre en charge l'intégralité du fret listé ci-dessus en bon état visuel.</div>
                    <div class="signature-date">Signature: </div>
                </div>
                <div class="signature-box">
                    <div class="signature-title">3. Réception (Agence Arrivée)</div>
                    <div class="signature-desc">Décharge de responsabilité finale après contrôle par scan individuel des colis.</div>
                    <div class="signature-date">Date: ____/____/______</div>
                </div>
            </div>

        </body>
        </html>
        `;

        // Ouverture de la fenêtre d'impression native
        const fenetreImpression = window.open('', '_blank');
        if (fenetreImpression) {
            fenetreImpression.document.write(htmlContent);
            fenetreImpression.document.close();
            
            // Sécurité maximale : On attend que toutes les images (dont le QR Code) soient chargées avant d'ouvrir la boîte de dialogue d'impression
            fenetreImpression.onload = () => {
                fenetreImpression.print();
            };

            // Fallback (sécurité de repli si le onload met trop de temps)
            fenetreImpression.setTimeout(() => {
                if (fenetreImpression.document.readyState === 'complete') {
                    fenetreImpression.print();
                }
            }, 1200);

        } else {
            alert("Le bloqueur de fenêtres pop-up a bloqué l'affichage du manifeste. Veuillez autoriser les pop-ups pour cette application.");
        }
    };
    
    const recupererEtImprimerManifeste = async (voyageId) => {
        try {
            // Appel direct à notre nouvelle route indépendante
            const response = await axios.get(`${API_URL}/api/voyages/${voyageId}/manifeste`);
            
            if (response.data) {
                // On envoie les données brutes reçues de la BDD à ta fonction d'impression
                lancerImpressionManifeste(response.data);
            }
        } catch (error) {
            console.error("Erreur lors de la récupération du manifeste :", error);
            alert("Impossible de charger le manifeste depuis le serveur.");
        }
    };

    

    const changerVoyage = async () => {
        await stopScanner();
        setVoyageSelectionne(null);
        setScanResult(null);
    };

    const confirmLogout = async () => {
        await stopScanner();
        localStorage.removeItem('auth_session');
        window.location.reload();
    };

    if (!session || !agentId) {
        return (
            <div className="p-10 text-center text-zinc-400 bg-[#0a0a0a] min-h-screen flex items-center justify-center font-bold">
                Session expirée ou incorrecte.
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0a] flex flex-col p-4 md:p-6 text-white font-sans antialiased items-center justify-start w-full">
            
            {/* CONTENEUR CENTRAL UNIQUE - Force le rendu Bento Box Pro sur n'importe quel écran */}
            <div className="w-full max-w-xl flex flex-col flex-1">
                
                {/* TOP BAR / HEADER RESPONSIVE */}
                <div className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-white/5">
                    <h1 className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-2 cursor-pointer select-none shrink-0" onClick={quitterModeConsultation}>
                        <QrCode size={22} className="text-blue-500" />
                        Classic <span className="text-blue-500">Scan</span>
                    </h1>
                    
                    {/* Grille responsive : 4 colonnes sur mobile (style icônes d'applications), s'adapte sur tablette/PC */}
                    <div className="grid grid-cols-4 sm:flex sm:flex-wrap gap-4 w-full justify-items-center sm:justify-start items-start p-4 font-sans">
                        
                        {/* BOUTON RECEPTION (ARRIVÉE) */}
                        {modeScanner !== "reception" && (
                            <button 
                                onClick={activerModeReception}
                                className="group flex flex-col items-center text-center gap-2 w-full max-w-[80px]"
                            >
                                <div className="w-14 h-14 rounded-full bg-emerald-600/10 hover:bg-emerald-600 text-emerald-500 hover:text-white border border-emerald-500/20 transition-all flex items-center justify-center shadow-md group-hover:scale-105 active:scale-95">
                                    <MapPin size={22} className="shrink-0" />
                                </div>
                                <span className="text-[10px] sm:text-xs font-semibold text-zinc-300 break-words line-clamp-2 uppercase tracking-wider px-1">
                                    Réception
                                </span>
                            </button>
                        )}

                        {/* BOUTON SCANNER SIMPLE */}
                        {modeScanner !== "consultation" && (
                            <button 
                                onClick={activerModeConsultation}
                                className="group flex flex-col items-center text-center gap-2 w-full max-w-[80px]"
                            >
                                <div className="w-14 h-14 rounded-full bg-blue-600/10 hover:bg-blue-600 text-blue-500 hover:text-white border border-blue-500/20 transition-all flex items-center justify-center shadow-md group-hover:scale-105 active:scale-95">
                                    <Eye size={22} className="shrink-0" />
                                </div>
                                <span className="text-[10px] sm:text-xs font-semibold text-zinc-300 break-words line-clamp-2 uppercase tracking-wider px-1">
                                    Scanner Simple
                                </span>
                            </button>
                        )}
                        
                        {/* 🌟 MON HISTORIQUE DE SCAN */}
                        <button 
                            onClick={() => setIsHistoryOpen(true)}
                            className="group flex flex-col items-center text-center gap-2 w-full max-w-[80px]"
                        >
                            <div className="w-14 h-14 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white transition-all flex items-center justify-center shadow-md group-hover:scale-105 active:scale-95">
                                <Calendar size={22} className="text-blue-500 shrink-0" />
                            </div>
                            <span className="text-[10px] sm:text-xs font-semibold text-zinc-300 break-words line-clamp-2 uppercase tracking-wider px-1">
                                Mon Historique
                            </span>
                        </button>

                        {/* RÉAJUSTEMENT LOGISTIQUE */}
                        <button
                            onClick={() => setIsTransferOpen(true)}
                            className="group flex flex-col items-center text-center gap-2 w-full max-w-[80px]"
                        >
                            <div className="w-14 h-14 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 transition-all flex items-center justify-center shadow-md group-hover:scale-105 active:scale-95">
                                {/* L'icône GitCompare remplace l'emoji, parfaitement cadée avec les autres */}
                                <GitCompare size={22} className="shrink-0" />
                            </div>
                            <span className="text-[10px] sm:text-xs font-semibold text-zinc-300 break-words line-clamp-2 uppercase tracking-wider px-1">
                                Réajustement
                            </span>
                        </button>
                        
                        {/* QUITTER */}
                        <button 
                            onClick={confirmLogout}
                            className="group flex flex-col items-center text-center gap-2 w-full max-w-[80px] sm:ml-auto"
                        >
                            <div className="w-14 h-14 rounded-full border border-transparent hover:border-red-500/30 bg-zinc-900/50 hover:bg-red-950/20 text-zinc-500 hover:text-red-500 transition-all flex items-center justify-center shadow-md group-hover:scale-105 active:scale-95">
                                <LogOut size={22} className="shrink-0" />
                            </div>
                            <span className="text-[10px] sm:text-xs font-semibold text-zinc-500 group-hover:text-red-500 transition-colors uppercase tracking-wider px-1">
                                Quitter
                            </span>
                        </button>
                    </div>
                </div>

                {/* CONTENU PRINCIPAL CONDITIONNEL */}
                {detailsColis ? (
                    /* --- CAS A : LA FICHE DE DÉTAILS BENTO (SCAN SIMPLE EFFECTUÉ) --- */
                    <div className="flex-1 space-y-5 animate-in fade-in duration-300 w-full">
                        
                        <div className="flex items-center justify-between border-b border-white/5 pb-3">
                            <div className="flex items-center gap-2">
                                <Package className="text-blue-500" size={24} />
                                <div>
                                    <h3 className="font-bold text-base md:text-lg text-white">Reçu : {detailsColis.tracking_code}</h3>
                                    <p className="text-xs text-zinc-500">Créé le {detailsColis.date_creation}</p>
                                </div>
                            </div>
                            <span className="text-[10px] md:text-xs font-black uppercase px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full whitespace-nowrap">
                                {detailsColis.statut_global}
                            </span>
                        </div>

                        <div className="bg-zinc-900 p-4 md:p-5 rounded-3xl border border-white/5 space-y-5 text-sm">
                            
                            {/* PRIX GLOBAL */}
                            <div className="flex items-center justify-between p-3 bg-black/40 rounded-2xl border border-white/5">
                                <div className="flex items-center gap-2">
                                    <DollarSign size={18} className="text-zinc-500" />
                                    <span className="text-zinc-400 text-xs uppercase font-bold">Total Transport :</span>
                                </div>
                                <span className="font-black text-base md:text-lg text-green-400">{detailsColis.prix} USD</span>
                            </div>

                            {/* STATUT ET SUIVI SITUATIONNEL */}
                            <div className="p-4 bg-zinc-800/40 rounded-2xl border border-white/5 flex items-start gap-3">
                                <div className={`p-2.5 rounded-xl mt-0.5 shrink-0 ${
                                    detailsColis.statut_scanne === 'Embarqué' ? 'bg-orange-500/10 text-orange-400' : 'bg-green-500/10 text-green-400'
                                }`}>
                                    {detailsColis.statut_scanne === 'Embarqué' ? <Bus size={18} /> : <MapPin size={18} />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-0.5">Suivi Situationnel</span>
                                    <p className="text-xs text-zinc-200 font-medium leading-relaxed break-words">
                                        {detailsColis.localisation_message}
                                    </p>
                                    
                                    {detailsColis.vehicule && (
                                        <div className="mt-2 flex items-center gap-1.5 bg-black/40 px-2.5 py-1 rounded-lg w-max border border-white/5">
                                            <span className="text-[10px] font-black tracking-tighter bg-orange-500 text-black px-1.5 py-0.5 rounded uppercase">
                                                {detailsColis.vehicule.plaque}
                                            </span>
                                            <span className="text-[11px] text-zinc-400 font-medium">({detailsColis.vehicule.modele})</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* LISTE DES PIÈCES INCLUSES */}
                            <div className="space-y-2.5">
                                <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-zinc-500 px-1">
                                    <span>Pièces incluses ({detailsColis.nombre_total_pieces})</span>
                                    <span>Poids / Statut</span>
                                </div>
                                
                                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                                    {detailsColis.items?.map((item) => (
                                        <div 
                                            key={item.id} 
                                            className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                                                item.est_le_colis_scanne 
                                                ? 'bg-blue-600/10 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.1)]' 
                                                : 'bg-black/30 border-white/5'
                                            }`}
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <div className={`w-6 h-6 flex items-center justify-center rounded-lg text-xs font-black shrink-0 ${item.est_le_colis_scanne ? 'bg-blue-500 text-white' : 'bg-zinc-800 text-zinc-400'}`}>
                                                    #
                                                </div>
                                                <div className="min-w-0">
                                                    <span className="font-bold block text-white text-xs truncate">{item.tracking_code}</span>
                                                    <span className="text-zinc-400 text-xs font-medium truncate block">{item.nature}</span>
                                                </div>
                                            </div>
                                            
                                            <div className="text-right shrink-0">
                                                <span className="font-bold text-xs block text-white">{item.poids} Kg</span>
                                                <span className={`text-[10px] uppercase font-black tracking-tighter ${item.statut === 'Reçu' ? 'text-zinc-500' : 'text-blue-400'}`}>
                                                    {item.statut}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* ACTEURS RESPONSIVE (S'EMPILENT SUR PETITS ÉCRANS) */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/5">
                                <div className="p-3 bg-black/40 rounded-2xl border border-white/5">
                                    <span className="text-blue-500 font-bold text-xs flex items-center gap-1 mb-1.5"><User size={12}/> Expéditeur</span>
                                    <div className="font-bold text-sm text-zinc-100 truncate">{detailsColis.nom_expediteur}</div>
                                    <div className="text-xs text-zinc-400 flex items-center gap-1 mt-0.5"><Phone size={10}/> {detailsColis.telephone_expediteur}</div>
                                    <div className="text-[11px] text-zinc-500 mt-1.5 pt-1.5 border-t border-white/5 truncate">Depuis : <span className="text-zinc-300 font-medium">{detailsColis.agence_depart}</span></div>
                                </div>

                                <div className="p-3 bg-black/40 rounded-2xl border border-white/5">
                                    <span className="text-orange-500 font-bold text-xs flex items-center gap-1 mb-1.5"><User size={12}/> Destinataire</span>
                                    <div className="font-bold text-sm text-zinc-100 truncate">{detailsColis.nom_destinataire}</div>
                                    <div className="text-xs text-zinc-400 flex items-center gap-1 mt-0.5"><Phone size={10}/> {detailsColis.telephone_destinataire}</div>
                                    <div className="text-[11px] text-zinc-500 mt-1.5 pt-1.5 border-t border-white/5 truncate">Pour : <span className="text-zinc-300 font-medium">{detailsColis.agence_destination}</span></div>
                                </div>
                            </div>
                        </div>

                        <button 
                            onClick={() => { setDetailsColis(null); startScanner(); }}
                            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-3xl transition-colors flex items-center justify-center gap-2 tracking-tight shadow-lg shadow-blue-600/10"
                        >
                            <QrCode size={18} /> SCANNER UN AUTRE CODE
                        </button>
                    </div>
                ) : (
                    /* --- CAS B : INTERFACES DU SCANNER STANDARD --- */
                    <div className="w-full flex flex-col flex-1">
                        {modeScanner === "consultation" && (
                            <div className="w-full bg-zinc-900 p-4 rounded-3xl border border-white/5 flex items-center justify-between mb-4 animate-in slide-in-from-top duration-200">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 bg-blue-600/10 text-blue-500 rounded-xl shrink-0"><Eye size={18} /></div>
                                    <div className="text-sm font-bold truncate">Scanner Simple (Aperçu)</div>
                                </div>
                                <button onClick={quitterModeConsultation} className="bg-zinc-800 text-xs px-3 py-1.5 rounded-full font-medium transition-colors hover:bg-zinc-700 whitespace-nowrap">
                                    Mode Bus
                                </button>
                            </div>
                        )}

                        {/* {modeScanner === "reception" && (
                            <div className="w-full bg-emerald-950/40 p-4 rounded-3xl border border-emerald-500/20 flex items-center justify-between mb-4 animate-in slide-in-from-top duration-200">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 bg-emerald-600/10 text-emerald-500 rounded-xl shrink-0"><MapPin size={18} /></div>
                                    <div className="text-sm font-bold text-emerald-400 truncate">Mode Réception (Déchargement)</div>
                                </div>
                                <button onClick={quitterModeReception} className="bg-zinc-800 text-xs px-3 py-1.5 rounded-full font-medium transition-colors hover:bg-zinc-700 whitespace-nowrap">
                                    Mode Bus
                                </button>
                            </div>
                        )} */}

                        {/* ✅ INJECTION DU NOUVEAU COMPOSANT DE RÉCEPTION */}
                        <ModeReceptionPro 
                            modeScanner={modeScanner}
                            quitterModeReception={quitterModeReception}
                            colisReceptionnes={colisReceptionnes}
                        />

                        {/* ÉCRAN 1 : SÉLECTION DU VOYAGE */}
                        {modeScanner === "chargement" && !voyageSelectionne ? (
                            <div className="flex-1 space-y-6 w-full">
                                <div>
                                    <h2 className="text-xl md:text-2xl font-bold tracking-tight">Bonjour, {session.agent_name || 'Agent'}</h2>
                                    <p className="text-zinc-400 text-xs md:text-sm">Sélectionnez une feuille de route ou passez au mode "Scanner Simple".</p>
                                </div>

                                {isLoading ? (
                                    <div className="flex flex-col items-center justify-center pt-20 text-zinc-600 gap-3">
                                        <Loader2 className="animate-spin" size={40} />
                                        <p className="text-sm">Chargement des voyages...</p>
                                    </div>
                                ) : voyagesDuJour.length === 0 ? (
                                    <div className="p-10 border-2 border-dashed border-zinc-800 rounded-3xl text-center text-zinc-500 space-y-4">
                                        <Bus size={40} className="mx-auto opacity-50" />
                                        <p className="text-sm">Aucun voyage assigné pour aujourd'hui.</p>
                                        <button onClick={fetchVoyagesAgent} className="bg-zinc-800 px-5 py-2.5 rounded-full text-xs font-bold text-white hover:bg-zinc-700 transition-colors">Actualiser</button>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {voyagesDuJour.map((v) => (
                                            <div 
                                                key={v.id_voyage}
                                                className="w-full p-4 md:p-6 bg-zinc-900 rounded-3xl border border-white/5 hover:border-zinc-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left group relative"
                                            >
                                                {/* ZONE CLIQUE-ABLE POUR ENTRER DANS LE SCANNER */}
                                                <div 
                                                    onClick={() => choisirVoyage(v)} 
                                                    className="flex-1 flex items-center gap-3 md:gap-4 min-w-0 cursor-pointer"
                                                >
                                                    <div className="p-3 bg-blue-600/10 text-blue-500 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-colors shrink-0">
                                                        <Bus size={24} />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex flex-col gap-1 w-full">
                                                            <div className="flex items-center gap-2 flex-wrap justify-between w-full">
                                                                <div className="flex items-center gap-2">
                                                                    <span className="font-bold text-base md:text-lg text-white truncate">
                                                                        {v.bus_plaque || "Sans plaque"}
                                                                    </span>
                                                                    <span className="text-xs text-zinc-500 font-medium truncate">
                                                                        ({v.bus_modele || "Modèle inconnu"})
                                                                    </span>
                                                                </div>
                                                                
                                                                <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded transition-colors duration-300 ${
                                                                    (v.poids_restant ?? v.capacite_colis_kg ?? 1000) <= 50 
                                                                        ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                                                                        : 'bg-zinc-800 text-zinc-400'
                                                                }`}>
                                                                    {v.poids_restant ?? v.capacite_colis_kg ?? 1000} Kg dispos
                                                                </span>
                                                            </div>
                                                            
                                                            {/* Mini jauge linéaire */}
                                                            <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden mt-1">
                                                                <div 
                                                                    className={`h-full transition-all duration-500 ${
                                                                        ((v.poids_actuel ?? 0) / (v.capacite_colis_kg ?? 1000)) >= 0.9 ? 'bg-red-500' : 'bg-blue-500'
                                                                    }`}
                                                                    style={{ width: `${Math.min(100, ((v.poids_actuel ?? 0) / (v.capacite_colis_kg ?? 1000)) * 100)}%` }}
                                                                />
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-1.5 text-xs md:text-sm text-zinc-300 mt-1 font-medium truncate">
                                                            <MapPin size={14} className="text-blue-500 shrink-0" /> 
                                                            <span className="truncate">{v.destination_nom} ({v.destination_ville})</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* BARRIÈRE VISUELLE / SÉPARATEUR */}
                                                <div className="hidden sm:block h-12 w-px bg-white/5" />

                                                {/* ZONE D'ACTION DROITE : ÉTAT & ACTIONS CRITIQUES */}
                                                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/5">
                                                    <div className="text-right flex flex-col items-end gap-1">
                                                        <span className={`text-[9px] md:text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${
                                                            v.statut_voyage === "en_cours" ? "bg-emerald-500/10 text-emerald-400" : "bg-zinc-800 text-zinc-400"
                                                        }`}>
                                                            {v.statut_voyage || "en_preparation"}
                                                        </span>
                                                        <span className="text-xs md:text-sm text-white font-bold flex items-center gap-1.5 mt-0.5">
                                                            <CalendarClock size={15} className="text-zinc-500" /> {v.heure_depart}
                                                        </span>
                                                    </div>

                                                    {/* LOGIQUE INTERACTIVE : CLÔTURE DU VOYAGE AVEC VALIDATION SÉCURISÉE */}
                                                    {(!v.statut_voyage || v.statut_voyage === "en_preparation") ? (
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation(); // Évite d'ouvrir le scanner par erreur
                                                                if (window.confirm(`⚠️ Clôturer définitivement le chargement du véhicule ${v.bus_plaque} ? Cette opération est irréversible.`)) {
                                                                    cloturerVoyageDepuisDashboard(v.id_voyage);
                                                                }
                                                            }}
                                                            className="px-4 py-2 bg-zinc-800 hover:bg-red-600/20 hover:text-red-400 hover:border-red-500/30 text-white font-bold text-xs rounded-xl border border-white/5 transition-all flex items-center gap-1"
                                                        >
                                                            🔒 Clôturer
                                                        </button>
                                                    ) : (
                                                        
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation(); // Empêche d'ouvrir le scanner en arrière-plan
                                                                recupererEtImprimerManifeste(v.id_voyage); // Utilise l'ID direct du mapping
                                                            }}
                                                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center gap-1"
                                                        >
                                                            🖨️ Manifeste
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>                           
                                )}
                            </div>
                        ) : (
                            /* ÉCRAN 2 : FLUX CAMÉRA ET SCAN ACTIF */
                            <div className="flex-1 flex flex-col items-center justify-between gap-6 w-full">
    
                                {voyageSelectionne && (
                                    <>
                                        {/* BANDEAU DU VOYAGE */}
                                        <div className="w-full bg-zinc-900 p-4 md:p-5 rounded-3xl border border-white/5 flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="p-3 bg-blue-600/10 text-blue-500 rounded-2xl shrink-0"><Bus size={20} /></div>
                                                <div className="min-w-0">
                                                    <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Chargement :</div>
                                                    <div className="font-bold text-sm md:text-base text-white flex items-center gap-1.5 flex-wrap truncate">
                                                        {voyageSelectionne.bus_plaque} 
                                                        <span className="text-xs font-medium text-zinc-500 truncate">➔ {voyageSelectionne.destination_ville}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <button onClick={changerVoyage} className="bg-zinc-800 hover:bg-zinc-700 text-white text-[10px] font-bold px-3.5 py-2 rounded-full flex items-center gap-1 shrink-0">
                                                <ArrowLeft size={14}/> RETOUR
                                            </button>
                                        </div>

                                        {/* CONSOLE TECHNIQUE DE CHARGE EN TEMPS RÉEL */}
                                        {/* CONSOLE TECHNIQUE DE CHARGE EN TEMPS RÉEL */}
                                        <div className="w-full bg-zinc-900/90 border border-white/5 rounded-3xl p-4 font-mono text-xs space-y-3 shadow-2xl backdrop-blur-md">
                                            <div className="flex justify-between items-center text-zinc-500 border-b border-white/5 pb-2">
                                                <span className="flex items-center gap-1.5 uppercase font-bold tracking-wider">
                                                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                                                    Indicateur de Charge Véhicule
                                                </span>
                                                <span className="text-[10px] text-zinc-400">LIVE</span>
                                            </div>

                                            {/* Chiffres clés - CORRIGÉS AVEC LES BONS NOMS DE COLONNES */}
                                            <div className="grid grid-cols-3 gap-2 text-center">
                                                <div className="bg-black/30 p-2 rounded-xl border border-white/5">
                                                    <div className="text-zinc-500 text-[10px] uppercase font-bold">Actuel</div>
                                                    <div className="text-sm font-black text-white mt-0.5">{voyageSelectionne.poids_actuel ?? 0} <span className="text-[10px] text-zinc-400 font-normal">Kg</span></div>
                                                </div>
                                                <div className="bg-black/30 p-2 rounded-xl border border-white/5">
                                                    <div className="text-zinc-500 text-[10px] uppercase font-bold">Max</div>
                                                    <div className="text-sm font-black text-zinc-400 mt-0.5">{voyageSelectionne.capacite_colis_kg ?? 0} <span className="text-[10px] text-zinc-500 font-normal">Kg</span></div>
                                                </div>
                                                <div className="bg-blue-950/20 p-2 rounded-xl border border-blue-500/10">
                                                    <div className="text-blue-400 text-[10px] uppercase font-bold">Restant</div>
                                                    <div className={`text-sm font-black mt-0.5 ${
                                                        (voyageSelectionne.poids_restant ?? 0) <= 50 ? 'text-red-400' : 'text-green-400'
                                                    }`}>
                                                        {voyageSelectionne.poids_restant ?? 0} <span className="text-[10px] font-normal">Kg</span>
                                                    </div>
                                                </div>

                                                
                                            </div>

                                            {/* Jauge Graphique de Charge */}
                                            <div className="space-y-1 pt-1">
                                                <div className="w-full bg-black/50 h-3 rounded-lg p-0.5 border border-white/5 overflow-hidden">
                                                    <div 
                                                        className={`h-full rounded-md transition-all duration-500 ease-out ${
                                                            ((voyageSelectionne.poids_actuel ?? 0) / (voyageSelectionne.capacite_colis_kg ?? 1)) >= 0.9 
                                                                ? 'bg-gradient-to-r from-red-600 to-red-400' 
                                                                : 'bg-gradient-to-r from-blue-600 to-blue-400'
                                                        }`}
                                                        style={{ width: `${Math.min(100, ((voyageSelectionne.poids_actuel ?? 0) / (voyageSelectionne.capacite_colis_kg ?? 1)) * 100)}%` }}
                                                    />
                                                </div>
                                                <div className="flex justify-between text-[10px] text-zinc-600 font-bold px-1">
                                                    <span>0% (VIDE)</span>
                                                    <span>{Math.round(((voyageSelectionne.poids_actuel ?? 0) / (voyageSelectionne.capacite_colis_kg ?? 1)) * 100)}% OCCUPÉ</span>
                                                    <span>100% (PLEIN)</span>
                                                </div>
                                            </div>
                                        </div>
                                        
                                    </>
                                )}


                                {/* FENÊTRE OPTIQUE DU SCANNER */}
                                <div className="relative w-full max-w-[320px] sm:max-w-sm aspect-square bg-zinc-900 rounded-[40px] md:rounded-[50px] overflow-hidden border-4 border-white/5 shadow-2xl mx-auto">
                                    <div id="reader" className="w-full h-full"></div>
                                    
                                    {!isScanning && (
                                        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center text-center text-zinc-500 gap-3">
                                            <Loader2 className="animate-spin" size={30} />
                                            <p className="text-xs">Démarrage de la caméra...</p>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 pointer-events-none border-[40px] sm:border-[50px] border-black/30"></div>
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 sm:w-60 sm:h-60 border-2 border-blue-500 rounded-3xl opacity-50"></div>
                                    <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-48 sm:w-60 h-[2px] bg-blue-500 animate-pulse"></div>
                                </div>

                                {/* ALERTE DE NOTIFICATION DÉCORRÉLÉE */}
                                <div className="min-h-16 w-full flex items-center justify-center text-center px-2">
                                    {scanResult && (
                                        <div className={`p-4 rounded-2xl font-bold shadow-2xl text-xs md:text-sm flex items-center gap-3 animate-in zoom-in-95 duration-150 ${
                                            scanResult.type === 'error' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'
                                        }`}>
                                            {scanResult.type === 'error' ? <AlertCircle size={20}/> : <CheckCircle size={20}/>}
                                            {scanResult.message}
                                        </div>
                                    )}
                                </div>

                                {/* INTERFACE POUR LE MODE RÉCEPTION (ÉVITE L'ÉCRAN BLANC) */}
                                {/* {modeScanner === "reception" && (
                                    <div className="w-full bg-zinc-900/50 rounded-3xl border border-zinc-800 p-4 md:p-6 mt-2 animate-in fade-in duration-300">
                                        <h3 className="text-[11px] md:text-xs font-bold text-zinc-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                                            📦 Colis déchargés ({colisReceptionnes.length})
                                        </h3>
                                        
                                        {colisReceptionnes.length === 0 ? (
                                            <div className="text-center py-6 text-zinc-500 text-xs border border-dashed border-zinc-800 rounded-2xl px-4">
                                                Aucun colis scanné pour le moment. <br /> Prêt à flasher les QR codes du bus.
                                            </div>
                                        ) : (
                                            <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1">
                                                {colisReceptionnes.map((colis, index) => (
                                                    <div 
                                                        key={index} 
                                                        className="flex items-center justify-between p-3 bg-emerald-950/20 border border-emerald-500/10 rounded-2xl animate-in slide-in-from-bottom-2 duration-200"
                                                    >
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                                                            <span className="font-mono text-xs md:text-sm text-zinc-200 font-bold truncate">{colis.tracking_code}</span>
                                                        </div>
                                                        <span className="text-[10px] font-semibold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-md shrink-0">
                                                            {colis.heure}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )} */}

                                {/* METADONNÉES EN PIED DE PAGE */}
                                <div className="w-full bg-zinc-900/50 p-3.5 rounded-2xl border border-white/5 mt-auto">
                                    <div className="text-zinc-500 text-[9px] font-bold uppercase tracking-widest text-center">
                                        Mode actuel : <span className="text-white uppercase font-black">{modeScanner === 'consultation' ? 'Scanner simple' : 'Affectation bus'}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
            

            <HistoriqueAgentModal 
                isOpen={isHistoryOpen}
                onClose={() => setIsHistoryOpen(false)}
                agentId={agentId}
                mode={modeScanner}
            />

            {/* --- AJOUT DU MODAL DE TRANSFERT --- */}
            {/* --- MODAL DE TRANSFERT SÉCURISÉ --- */}
            {isTransferOpen && (
                <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
                    <div className="relative w-full max-w-4xl bg-black rounded-3xl border border-emerald-500/30 shadow-2xl p-2">
                        
                        {/* Bouton pour fermer la console */}
                        <button 
                            onClick={() => setIsTransferOpen(false)}
                            className="absolute top-4 right-4 z-10 px-3 py-1 bg-red-900/40 hover:bg-red-900/80 border border-red-500 text-red-500 font-mono text-xs font-bold rounded-lg transition-colors"
                        >
                            [X]
                        </button>
                        
                        {/* 🛠️ ICI : On passe la bonne variable API_URL que tu utilises partout */}
                        <ModeTransfertPro 
                            agentId={agentId} 
                            baseUrl={API_URL} 
                        />
                    </div>
                </div>
            )}
            {/* === RECHERCHE CETTE LIGNE ET MODIFIE-LA AINSI === */}
            <ModeReceptionPro 
                modeScanner={modeScanner}
                quitterModeReception={() => {
                    setManifesteActif(null);
                    setListePieces([]);
                }}
                agentId={agentId}
                manifesteActif={manifesteActif} 
                listePieces={listePieces}       // 🌟 VÉRIFIE BIEN QUE CETTE LIGNE EST PRÉSENTE !
                setManifesteActif={setManifesteActif} 
                setListePieces={setListePieces}
            />
        </div>
    );
};

export default ScannerMobilePro;