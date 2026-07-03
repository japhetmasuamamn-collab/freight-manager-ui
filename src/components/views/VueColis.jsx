import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  X, CheckCircle, Package, User, MapPin, 
  Phone, Mail, Scale, Layers, CreditCard, Calendar, Hash,
  Printer, Maximize2, Scissors, Eye // 👁️ Ajout de Eye pour le bouton détails
} from 'lucide-react';
import axios from 'axios';

const VueColis = ({ colis, onClose, onRefresh }) => {
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false); 
  const [selectedItem, setSelectedItem] = useState(null); // 📦 Stocke l'article pour le modal détails

  // Fonction pour mettre à jour le statut (Livraison)
  const handleDeliver = async () => {
    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL;
      await axios.patch(`${apiUrl}/colis/${colis.id}/statut`);
      onRefresh(); 
      onClose();   
    } catch (error) {
      console.error("Erreur livraison:", error);
      alert("Erreur lors de la mise à jour.");
    } finally {
      setLoading(false);
      setShowConfirm(false);
    }
  };

  // Fonction pour imprimer le ticket de caisse complet (Format bande thermique 80mm)
  // Fonction pour imprimer le ticket de caisse complet (Format bande thermique 80mm forcé)
  const handlePrintFullReceipt = () => {
    const printWindow = window.open('', '_blank');
    const qrUrlRecu = `${import.meta.env.VITE_API_URL}/static/qrcodes/${colis.tracking_code}.png`;

    printWindow.document.write(`
      <html>
        <head>
          <title>Facture_Ticket_${colis.tracking_code}</title>
          <style>
            /* Configuration stricte pour l'imprimante thermique 80mm */
            @page { 
              size: 80mm auto; 
              margin: 0mm; /* Supprime les marges par défaut du navigateur */
            }
            @media print {
              html, body {
                width: 80mm;
                margin: 0;
                padding: 0;
              }
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
            body { 
              font-family: 'Courier New', Courier, monospace; 
              margin: 0; 
              padding: 0;
              color: black; 
              font-size: 11px;
              width: 80mm;
              box-sizing: border-box;
            }
            
            /* --- LE BLOC DE SÉCURITÉ CORRECTEUR --- */
            .wrapper {
              width: 70mm;        /* Réduction de la zone pour éviter les débordements à droite */
              margin-left: 6mm;   /* Force TOUT le contenu à glisser vers la droite (protège le texte de gauche) */
              padding-top: 5mm;
              padding-bottom: 8mm;
              box-sizing: border-box;
            }
            
            .text-center { text-align: center; }
            .header { border-bottom: 2px dashed #000; padding-bottom: 4px; margin-bottom: 4px; }
            .title { font-size: 13px; font-weight: bold; margin: 0; }
            .qr-main { width: 110px; height: 110px; margin: 5px auto; display: block; }
            .code-mono { font-size: 13px; font-weight: bold; letter-spacing: 1px; }
            
            /* Gestion stricte de la table pour qu'elle respecte la largeur du wrapper */
            .details-table { 
              width: 100%; 
              margin: 8px 0; 
              border-collapse: collapse; 
              table-layout: fixed; 
            }
            .details-table td { 
              padding: 3px 0; 
              vertical-align: top; 
              word-wrap: break-word;
            }
            
            .text-right { text-align: right; }
            .border-dashed-line { border-top: 2px dashed #000; margin: 8px 0; }
            .total-box { background: #f0f0f0; padding: 5px; font-weight: bold; font-size: 12px; border: 1px solid #000; }
            .vignette { border: 2px dashed #000; padding: 6px; margin: 10px 0; border-radius: 2px; position: relative; page-break-inside: avoid; }
            .vignette-title { font-size: 9px; font-weight: bold; margin-bottom: 3px; text-transform: uppercase; }
            .qr-sub { width: 65px; height: 65px; float: right; margin-left: 5px; }
            .clear { clear: both; }
          </style>
        </head>
        <body>
          <div class="wrapper">
            <div class="text-center header">
              <p class="title">CLASSIC COACH LOGISTICS</p>
              <p style="font-size: 9px; margin: 2px 0;">Service Fret & Colis Express</p>
              <img src="${qrUrlRecu}" class="qr-main" />
              <div class="code-mono">${colis.tracking_code}</div>
            </div>

            <table class="details-table">
              <tr><td style="width: 35%;"><b>Date:</b></td><td class="text-right">${new Date(colis.created_at || Date.now()).toLocaleDateString('fr-FR')}</td></tr>
              <tr><td style="width: 35%;"><b>Expéditeur:</b></td><td class="text-right">${colis.expediteur_nom}</td></tr>
              <tr><td style="width: 35%;"><b>Destinataire:</b></td><td class="text-right">${colis.destinataire_nom}</td></tr>
              <tr><td style="width: 35%;"><b>Téléphone:</b></td><td class="text-right">${colis.destinataire_tel}</td></tr>
            </table>

            <div class="border-dashed-line"></div>

            <table class="details-table">
              <tr><td><b>Total Pièces:</b></td><td class="text-right">${colis.nombre_pieces} PCS</td></tr>
              <tr><td><b>Poids Total:</b></td><td class="text-right">${colis.poids_kg} KG</td></tr>
            </table>

            <div class="total-box">
              <span>NET À PAYER :</span> <span style="float: right;">${colis.prix_transport} USD</span>
              <div style="clear:both;"></div>
            </div>

            <p class="text-center" style="font-size: 9px; margin-top: 15px; color: #555;">✂️ VIGNETTES ARTICLES À COLLER ✂️</p>

            ${(colis.items || []).map((item, idx) => `
              <div class="vignette">
                <img src="${import.meta.env.VITE_API_URL}/static/qrcodes/${item.sub_tracking_code}.png" class="qr-sub" />
                <div class="vignette-title">ARTICLE ${idx + 1} / ${colis.nombre_pieces}</div>
                <div style="font-weight: bold; font-size: 12px; max-width: 140px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${item.nature_contenu}</div>
                <div style="font-size: 10px; margin-top: 2px; color: #333;">Poids : ${item.poids_kg} Kg</div>
                <div class="code-mono" style="font-size: 11px; margin-top: 4px; font-family: monospace;">${item.sub_tracking_code}</div>
                <div class="clear"></div>
              </div>
            `).join('')}
          </div>

          <script>
            window.onload = function() {
              setTimeout(() => { 
                window.print(); 
                window.close(); 
              }, 300);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      /* Suppression de bg-white/10, backdrop-blur-xl, border et shadow-2xl */
      className="relative p-6 md:p-8 max-w-5xl mx-auto mb-10 text-black"
    >
      
      {/* HEADER : COMPATIBLE ARRIÈRE-PLAN LOGICIEL */}
      <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="bg-black/30 backdrop-blur-md border border-white/10 text-white px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
              Dossier Fret Principal
            </span>
            <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${
              colis.statut === 'Arrivé' || colis.statut === 'Livré' ? 'bg-green-500 text-white' : 'bg-orange-500 text-white'
            }`}>
              {colis.statut}
            </span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black italic tracking-tighter text-white leading-none drop-shadow">
            {colis.tracking_code}
          </h2>
        </div>
        <button onClick={onClose} className="p-3.5 bg-white/10 hover:bg-black/30 text-white border border-white/10 rounded-2xl transition-all shadow-md">
          <X size={22} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* BLOC GAUCHE : EXPÉDITEUR, DESTINATAIRE & LISTE DU PANIER MULTI-COLIS */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Expéditeur */}
            <div className="space-y-3">
              {/* Titre de section : Plus compact, direct */}
              <h4 className="text-[10px] font-black text-black/40 uppercase tracking-[0.2em] flex items-center gap-2 px-1">
                <User size={14} className="text-black/50" /> Expéditeur
              </h4>
              
              {/* Suppression complète du rounded-2xl et du bg-black/5 global.
                  On utilise une bordure gauche épaisse et carrée pour ancrer le bloc techniquement. */}
              <div className="border-l-4 border-[#1B8B9C] pl-4 py-1">
                {/* Nom : Toujours fort et net */}
                <p className="font-black text-lg text-black tracking-tight mb-2">
                  {colis.expediteur_nom}
                </p>
                
                <div className="space-y-1.5">
                  {/* Téléphone */}
                  <p className="text-xs flex items-center gap-2.5 text-black/80 font-medium">
                    <Phone size={13} className="text-black/30" /> 
                    <span className="font-mono">{colis.expediteur_tel}</span>
                  </p>
                  
                  {/* Email */}
                  <p className="text-xs flex items-center gap-2.5 text-black/60 font-medium italic truncate">
                    <Mail size={13} className="text-black/30" /> 
                    <span>
                      {colis.expediteur_email && colis.expediteur_email !== 'non-renseigne@classic-coach.app' 
                        ? colis.expediteur_email 
                        : "Aucun email"}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {/* Titre : Aligné avec le bloc Expéditeur */}
              <h4 className="text-[10px] font-black text-black/40 uppercase tracking-[0.2em] flex items-center gap-2 px-1">
                <MapPin size={14} className="text-black/50" /> Destinataire
              </h4>
              
              {/* Structure brute, sans arrondis */}
              <div className="border-l-4 border-[#1B8B9C] pl-4 py-1">
                {/* Nom */}
                <p className="font-black text-lg text-black tracking-tight mb-2">
                  {colis.destinataire_nom}
                </p>
                
                <div className="space-y-1.5">
                  {/* Téléphone */}
                  <p className="text-xs flex items-center gap-2.5 text-black/80 font-medium">
                    <Phone size={13} className="text-black/30" /> 
                    <span className="font-mono">{colis.destinataire_tel}</span>
                  </p>
                  
                  {/* Email */}
                  <p className="text-xs flex items-center gap-2.5 text-black/60 font-medium italic truncate">
                    <Mail size={13} className="text-black/30" /> 
                    <span>
                      {colis.destinataire_email && colis.destinataire_email !== 'non-renseigne@classic-coach.app' 
                        ? colis.destinataire_email 
                        : "Aucun email"}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 📦 NOUVEAUTÉ : TABLEAU DES PIÈCES RÉELLES PROVENANT DE COLIS_ITEMS */}
          <div className="bg-white/5 p-5 border border-white/10 shadow-2xl space-y-4 relative overflow-hidden before:absolute before:top-0 before:left-0 before:w-2 before:h-2 before:border-t-2 before:border-l-2 before:border-white/30 after:absolute after:bottom-0 after:right-0 after:w-2 after:h-2 after:border-b-2 after:border-r-2 after:border-white/30">
  
            {/* En-tête du composant */}
            <div className="w-full flex items-center justify-between border-b border-black/20 pb-2 px-1">
              <h4 className="text-[10px] font-black text-black uppercase tracking-[0.2em] flex items-center gap-2">
                <Layers size={14} className="text-black" /> Nomenclature détaillée des colis physiques ({colis.nombre_pieces})
              </h4>
              <span className="text-[9px] text-black/40 font-mono">DATA.LIST</span>
            </div>
            
            {/* Table Technique */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="text-black/50 uppercase tracking-wider font-bold border-b border-black/20 text-[10px]">
                    <th className="pb-2 font-black pl-2"># / Code Unique</th>
                    <th className="pb-2 font-black">Description du contenu</th>
                    <th className="pb-2 font-black text-right">Poids individuel</th>
                    <th className="pb-2 font-black text-center pr-2 w-24"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10">
                  {(colis.items || []).length > 0 ? (
                    colis.items.map((item, idx) => (
                      <tr key={item.id || idx} className="hover:bg-black/5 transition-all group">
                        {/* Badge d'indexation carré + Code unique */}
                        <td className="py-3 font-mono font-bold text-black pl-2">
                          <span className="inline-block bg-black text-white w-5 h-5 text-center leading-5 text-[9px] mr-2 font-sans font-black">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          {item.sub_tracking_code}
                        </td>
                        
                        <td className="py-3 font-medium text-black/80">{item.nature_contenu}</td>
                        <td className="py-3 font-black text-right text-black">{item.poids_kg} KG</td>
                        
                        {/* Bouton d'action Brutaliste (Carré sans angles) */}
                        <td className="py-3 text-center pr-2">
                          <button 
                            onClick={() => setSelectedItem(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black text-white hover:bg-transparent hover:text-black border border-black transition-all text-[9px] font-black uppercase tracking-wider"
                          >
                            <Eye size={12} /> Détails
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="py-5 text-center text-black/40 italic text-[11px]">
                        [ Aucun sous-élément physique rattaché. Résumé brut : {colis.nature_contenu} ]
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* BLOC DROITE : FINANCIER & QR CODE INTERACTIF */}
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-black/10">
              <span className="text-black text-xs font-bold uppercase flex items-center gap-2">
                <Scale size={14} className="text-black" /> Masse Globale
              </span>
              <span className="font-black text-base text-black">
                {colis.poids_kg} KG
              </span>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b border-black/10">
              <span className="text-black text-xs font-bold uppercase flex items-center gap-2">
                <Hash size={14} className="text-black" /> Conditionnement
              </span>
              <span className="font-black text-base text-black">
                {colis.nombre_pieces} PCS
              </span>
            </div>
            
            <div className="flex flex-col gap-0.5 pt-2">
              <span className="text-black text-[10px] font-black uppercase tracking-widest">
                Montant Total Facturé
              </span>
              <span className="text-4xl font-black text-black">
                {colis.prix_transport} $
              </span>
            </div>
          </div>

          {/* SECTION QR CODE MAÎTRE DÉVIÉE VERS LE TICKET DE SUPERMARCHÉ */}
          <div className="bg-white/5 p-5 border border-white/10 shadow-2xl flex flex-col items-center justify-center space-y-4 relative overflow-hidden before:absolute before:top-0 before:left-0 before:w-2 before:h-2 before:border-t-2 before:border-l-2 before:border-white/30 after:absolute after:bottom-0 after:right-0 after:w-2 after:h-2 after:border-b-2 after:border-r-2 after:border-white/30">
  
            {/* Titre avec un style indicateur de terminal */}
            <div className="w-full flex items-center justify-between border-b border-white/5 pb-2">
              <h4 className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-cyan-400 animate-pulse inline-block"></span>
                Facture Maître & QR
              </h4>
              <span className="text-[9px] text-white/30 font-mono">SYS.READY</span>
            </div>
            
            {/* QR Code Style "Viseur de Scan" */}
            <div 
              onClick={() => setShowReceiptModal(true)} 
              className="relative group cursor-zoom-in bg-white p-3 border border-white/20 transition-all duration-300 hover:border-cyan-400/50"
            >
              {/* Micro-coins de focus pour le QR Code */}
              <span className="absolute top-0 left-0 w-2 h-2 border-t border-l border-black group-hover:border-cyan-400"></span>
              <span className="absolute top-0 right-0 w-2 h-2 border-t border-r border-black group-hover:border-cyan-400"></span>
              <span className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-black group-hover:border-cyan-400"></span>
              <span className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-black group-hover:border-cyan-400"></span>

              <img 
                src={`${import.meta.env.VITE_API_URL}/static/qrcodes/${colis.tracking_code}.png`} 
                alt="QR Code"
                className="w-28 h-28 object-contain transition-transform duration-300 group-hover:scale-95"
                onError={(e) => { e.target.src = "https://cdn-icons-png.flaticon.com/512/714/714390.png"; e.target.style.opacity = "0.3"; }}
              />
              
              {/* Overlay de survol Tech */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 bg-black/75 backdrop-blur-[1px]">
                <div className="flex flex-col items-center gap-1">
                  <Maximize2 size={16} className="text-cyan-400 animate-bounce" />
                  <span className="text-[8px] uppercase tracking-widest text-cyan-400 font-bold">Ouvrir</span>
                </div>
              </div>
            </div>
            
            <p className="text-[9px] font-medium text-center text-white/40 uppercase tracking-wider">
              [ Clic gauche pour inspecter ]
            </p>

            {/* Bouton Brutaliste / Tech */}
            <button 
              onClick={handlePrintFullReceipt}
              className="w-full flex items-center justify-center gap-2 py-3 bg-white text-black hover:bg-transparent hover:text-white border border-white transition-all duration-200 text-[10px] font-black uppercase tracking-widest relative overflow-hidden group"
            >
              <Printer size={14} className="transition-transform group-hover:-translate-y-0.5" /> 
              Imprimer Reçu & Vignettes
            </button>

          </div>
        </div>
      </div>

      {/* BOUTON DE REMISE DE COLIS */}
      <div className="mt-8">
        {colis.statut === 'Arrivé' ? (
          <button
            onClick={() => setShowConfirm(true)}
            disabled={loading}
            className="group w-full py-6 bg-green-600 text-white hover:bg-green-700 active:scale-[0.99] rounded-2xl font-black text-xl flex items-center justify-center gap-4 transition-all shadow-lg shadow-green-900/20"
          >
            <CheckCircle size={24} className="group-hover:scale-110 transition-transform" />
            LIVRER ET CLÔTURER L'EXPÉDITION
          </button>
        ) : (
          <div className="w-full py-4 bg-white/5 text-white/30 rounded-2xl font-bold border border-dashed border-white/10 text-center uppercase tracking-widest text-xs">
            Action verrouillée (Statut : {colis.statut})
          </div>
        )}
      </div>

      {/* ================= MODAL DE TICKET STYLE SUPERMARCHÉ (ONE-TO-MANY) ================= */}
      {showReceiptModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-md" onClick={() => setShowReceiptModal(false)}></div>
          
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            className="relative bg-white text-gray-900 p-6 rounded-3xl max-w-sm w-full shadow-2xl border border-gray-100 flex flex-col h-[85vh]"
          >
            {/* Header Modal */}
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <span className="text-xs font-black text-gray-400 uppercase font-sans flex items-center gap-1">
                🧾 Aperçu Ticket de Caisse
              </span>
              <button onClick={() => setShowReceiptModal(false)} className="p-1.5 bg-gray-100 rounded-xl hover:bg-black hover:text-white transition-all">
                <X size={16} />
              </button>
            </div>

            {/* Zone de défilement du ticket thermique */}
            <div className="flex-1 overflow-y-auto font-mono text-[11px] py-4 my-2 pr-1 space-y-4 select-none bg-gray-50 p-4 rounded-xl border">
              
              {/* Entête Fret */}
              <div className="text-center border-b border-dashed border-gray-400 pb-3 space-y-1">
                <p className="font-sans font-black text-sm tracking-wide">CLASSIC COACH LOGISTICS</p>
                <p className="text-[9px] font-sans text-gray-500">Flux Unifié One-to-Many</p>
                <img src={`${import.meta.env.VITE_API_URL}/static/qrcodes/${colis.tracking_code}.png`} className="w-24 h-24 mx-auto my-2 object-contain" />
                <p className="font-black tracking-widest text-xs">{colis.tracking_code}</p>
              </div>

              {/* Métadonnées */}
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between"><span>Date:</span> <span className="font-bold">{new Date(colis.created_at).toLocaleDateString('fr-FR')}</span></div>
                <div className="flex justify-between"><span>Expéditeur:</span> <span className="font-bold truncate max-w-[140px]">{colis.expediteur_nom}</span></div>
                <div className="flex justify-between"><span>Destinataire:</span> <span className="font-bold truncate max-w-[140px]">{colis.destinataire_nom}</span></div>
                <div className="flex justify-between"><span>Téléphone:</span> <span className="font-bold">{colis.destinataire_tel}</span></div>
                <div className="flex justify-between border-t border-gray-200 mt-2 pt-2"><span>Pièces totales:</span> <span className="font-bold">{colis.nombre_pieces} PCS</span></div>
                <div className="flex justify-between"><span>Masse Totale:</span> <span className="font-bold">{colis.poids_kg} KG</span></div>
                <div className="flex justify-between font-sans font-black text-xs bg-gray-200 p-1 rounded mt-1">
                  <span>PAYÉ (USD) :</span> <span>{colis.prix_transport} $</span>
                </div>
              </div>

              {/* Rendu des vignettes individuelles liées du panier */}
              <div className="space-y-3 pt-2 border-t border-dashed border-gray-400">
                <p className="text-[10px] text-center text-gray-400 font-sans font-bold flex items-center justify-center gap-1">
                  <Scissors size={10} /> ZONE DÉCOUPE VIGNETTES
                </p>
                
                {(colis.items || []).map((item, idx) => (
                  <div key={item.id || idx} className="border border-dashed border-gray-400 p-2.5 rounded bg-white flex items-center justify-between">
                    <div className="text-left space-y-0.5 max-w-[150px]">
                      <span className="text-[8px] text-gray-400 font-sans uppercase block">Piece {idx + 1}/{colis.nombre_pieces}</span>
                      <span className="font-sans font-black text-xs truncate block text-gray-900">{item.nature_contenu}</span>
                      <span className="font-mono text-[10px] text-teal-700 font-bold block">{item.sub_tracking_code}</span>
                    </div>
                    <img 
                      src={`${import.meta.env.VITE_API_URL}/static/qrcodes/${item.sub_tracking_code}.png`} 
                      alt="QR Sub" 
                      className="w-12 h-12 object-contain border p-0.5 rounded bg-gray-50"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Pied de modal avec impression */}
            <button 
              onClick={handlePrintFullReceipt} 
              className="w-full py-3.5 bg-gray-900 hover:bg-black text-white rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 mt-2"
            >
              <Printer size={14} /> IMPRIMER LE FLUX DE CAISSE
            </button>
          </motion.div>
        </div>
      )}

      {/* ================= MODAL NOUVEAU : DÉTAILS DE L'ARTICLE SÉLECTIONNÉ ================= */}
      {selectedItem && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
          {/* Fond opaque sombre */}
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setSelectedItem(null)}></div>
          
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            className="relative bg-slate-900 text-white p-6 rounded-3xl max-w-md w-full shadow-2xl border border-white/20 space-y-6"
          >
            {/* Header */}
            <div className="flex justify-between items-center pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Package size={18} className="text-cyan-400" />
                <span className="font-black text-sm uppercase tracking-wider text-cyan-200">Spécifications Article</span>
              </div>
              <button 
                onClick={() => setSelectedItem(null)} 
                className="p-1.5 bg-white/5 rounded-xl hover:bg-white/20 transition-all text-white"
              >
                <X size={18} />
              </button>
            </div>

            {/* Corps des détails */}
            <div className="space-y-4">
              {/* Grand Code Barre unique */}
              <div className="bg-white p-4 rounded-2xl flex flex-col items-center justify-center border border-white/10">
                <img 
                  src={`${import.meta.env.VITE_API_URL}/static/qrcodes/${selectedItem.sub_tracking_code}.png`} 
                  alt="Sub QR Code" 
                  className="w-36 h-36 object-contain"
                />
                <p className="font-mono text-gray-900 font-black text-base mt-2 tracking-widest">{selectedItem.sub_tracking_code}</p>
              </div>

              {/* Fiche d'informations */}
              <div className="bg-white/5 rounded-2xl p-4 border border-white/5 space-y-3 text-xs">
                <div className="flex flex-col gap-1 pb-2 border-b border-white/5">
                  <span className="text-white/40 font-bold uppercase text-[9px] tracking-wider">Description physique</span>
                  <span className="text-sm font-bold text-white">{selectedItem.nature_contenu}</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-white/40 font-bold uppercase text-[9px] tracking-wider">Poids de l'élément</span>
                    <span className="text-sm font-black text-cyan-300">{selectedItem.poids_kg} KG</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-white/40 font-bold uppercase text-[9px] tracking-wider">ID unique Système</span>
                    <span className="text-sm font-mono text-white/80">{selectedItem.id || 'N/A'}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1 pt-2 border-t border-white/5">
                  <span className="text-white/40 font-bold uppercase text-[9px] tracking-wider">Rattaché au dossier Maître</span>
                  <span className="font-mono text-white font-medium">{colis.tracking_code}</span>
                </div>
              </div>
            </div>

            {/* Pied du modal */}
            <button 
              onClick={() => setSelectedItem(null)}
              className="w-full py-3 bg-white/10 hover:bg-white/20 text-white border border-white/10 rounded-xl text-xs font-black uppercase tracking-wider transition-all"
            >
              Fermer l'inspection
            </button>
          </motion.div>
        </div>
      )}

      {/* MODAL 3 : CONFIRMATION DE LIVRAISON */}
      {showConfirm && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !loading && setShowConfirm(false)}></div>
          <motion.div initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="relative bg-slate-900 text-white p-6 rounded-2xl max-w-sm w-full text-center shadow-2xl border border-white/10">
            <div className="w-14 h-14 bg-green-500/10 text-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={28} />
            </div>
            <h3 className="text-xl font-black mb-1">Finaliser la remise ?</h3>
            <p className="text-xs text-white/60 mb-6 font-medium">Voulez-vous confirmer que le colis de facture <span className="font-mono text-white font-bold">{colis.tracking_code}</span> a bien été remis au client ?</p>
            <div className="flex flex-col gap-2">
              <button 
                onClick={handleDeliver} 
                disabled={loading}
                className="w-full py-3 bg-white text-gray-900 font-black text-xs uppercase tracking-wider rounded-xl hover:bg-white/90 transition-colors"
              >
                {loading ? "TRAITEMENT..." : "OUI, CONFIRMER LA LIVRAISON"}
              </button>
              <button 
                onClick={() => setShowConfirm(false)} 
                disabled={loading}
                className="w-full py-3 bg-white/5 text-white/50 border border-white/10 font-black text-xs uppercase tracking-wider rounded-xl hover:bg-white/10 transition-colors"
              >
                ANNULER
              </button>
            </div>
          </motion.div>
        </div>
      )}

    </motion.div>
  );
};

export default VueColis;