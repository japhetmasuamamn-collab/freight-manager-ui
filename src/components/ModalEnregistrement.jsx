import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Printer, Package, User, MapPin, Loader2, Plus, Trash2, DollarSign } from 'lucide-react';
import axios from 'axios';

const ModalEnregistrement = ({ isOpen, onClose }) => {
  const [session, setSession] = useState(JSON.parse(localStorage.getItem('auth_session')));
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [agences, setAgences] = useState([]); 
  
  const [formData, setFormData] = useState({
    expediteur_nom: '', expediteur_email: '', expediteur_tel: '',
    destinataire_nom: '', destinataire_email: '', destinataire_tel: '',
    prix_transport: '', id_agence_destination: '',
    colis_items: [{ nature_contenu: '', poids_kg: '' }]
  });

  useEffect(() => {
    if (isOpen) {
      const fetchAgences = async () => {
        try {
          const response = await axios.get(`${import.meta.env.VITE_API_URL}/agences`);
          setAgences(response.data);
        } catch (error) {
          console.error("Erreur lors du chargement des agences :", error);
        }
      };
      fetchAgences();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleItemChange = (index, e) => {
    const updatedItems = formData.colis_items.map((item, i) => {
      if (i === index) return { ...item, [e.target.name]: e.target.value };
      return item;
    });
    setFormData({ ...formData, colis_items: updatedItems });
  };

  const ajouterUnePiece = () => {
    setFormData({
      ...formData,
      colis_items: [...formData.colis_items, { nature_contenu: '', poids_kg: '' }]
    });
  };

  const supprimerUnePiece = (index) => {
    if (formData.colis_items.length > 1) {
      const updatedItems = formData.colis_items.filter((_, i) => i !== index);
      setFormData({ ...formData, colis_items: updatedItems });
    }
  };

  const poidsTotal = formData.colis_items.reduce((sum, item) => sum + (Number(item.poids_kg) || 0), 0);
  const nombreDePieces = formData.colis_items.length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const résuméNatures = formData.colis_items.map(item => item.nature_contenu).join(', ');

      const payload = {
        expediteur_nom: formData.expediteur_nom,
        expediteur_email: formData.expediteur_email || "", 
        expediteur_tel: formData.expediteur_tel,
        destinataire_nom: formData.destinataire_nom,
        destinataire_email: formData.destinataire_email || "",
        destinataire_tel: formData.destinataire_tel,
        nature_contenu: résuméNatures,    
        poids_kg: parseFloat(poidsTotal) || 0, 
        nombre_pieces: parseInt(nombreDePieces) || 1,
        prix_transport: parseFloat(formData.prix_transport) || 0,
        id_agence_destination: formData.id_agence_destination, 
        agence_depart_id: session?.agence_id,  
        colis_items: formData.colis_items.map(item => ({
          nature_contenu: item.nature_contenu,
          poids_kg: parseFloat(item.poids_kg) || 0
        }))
      };

      const response = await axios.post(`${import.meta.env.VITE_API_URL}/colis/enregistrer`, payload);
      
      if (response.data.status === "success") {
        setResultData(response.data); 
        setStep(2);   
      }
    } catch (error) {
      console.error("Erreur d'enregistrement :", error);
      const messageErreur = error.response?.data?.detail || "Impossible de joindre le serveur.";
      alert(`Erreur : ${JSON.stringify(messageErreur)}`);
    } finally {
      setLoading(false);
    }
  };

  const resetAndClose = () => {
    setStep(1);
    setResultData(null);
    setFormData({
      expediteur_nom: '', expediteur_email: '', expediteur_tel: '',
      destinataire_nom: '', destinataire_email: '', destinataire_tel: '',
      prix_transport: '', id_agence_destination: '',
      colis_items: [{ nature_contenu: '', poids_kg: '' }]
    });
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs unique-modal-container">
        
        <style>{`
          @media print {
            /* 1. On cache absolument tout ce qui se trouve sur la page */
            body *, html * {
              visibility: hidden;
              height: auto !important;
            }
            
            /* 2. On cible le ticket, ses parents directs, et on les force à redevenir visibles */
            .unique-modal-container,
            .global-panel,
            .printable-ticket, 
            .printable-ticket * {
              visibility: visible !important;
            }

            /* 3. On annule les effets de layout de la modal pour l'impression */
            .unique-modal-container {
              position: absolute !important;
              inset: 0 !important;
              display: block !important; /* Évite le display: none qui cassait tout */
              background: transparent !important;
            }

            .global-panel {
              position: absolute !important;
              top: 0 !important;
              left: 0 !important;
              width: 100% !important;
              height: auto !important;
              background: transparent !important;
              border: none !important;
              transform: none !important;
            }

            /* 4. On formate le ticket pour l'imprimante thermique (ex: 80mm) */
            .printable-ticket {
              position: absolute !important;
              top: 0 !important;
              left: 0 !important;
              width: 80mm !important;
              max-width: 80mm !important;
              padding: 2mm !important;
              margin: 0 !important;
              border: none !important;
              background: white !important;
              color: black !important;
              font-family: 'Courier New', Courier, monospace;
              box-shadow: none !important;
            }

            /* 5. On force la disparition des éléments marqués 'no-print' */
            .no-print, button {
              display: none !important;
              visibility: hidden !important;
            }
          }
        `}</style>

        {/* Panneau latéral droit - Design Industriel Minimaliste */}
        <motion.div 
          initial={{ x: '100%' }} 
          animate={{ x: 0 }} 
          exit={{ x: '100%' }}
          transition={{ type: 'tween', duration: 0.3, ease: 'easeOut' }}
          className="w-full max-w-2xl h-full bg-zinc-950/95 border-l border-zinc-800 shadow-2xl flex flex-col text-zinc-100 global-panel rounded-none"
        >
          
          {/* Header */}
          <div className="p-5 border-b border-zinc-900 flex justify-between items-center bg-zinc-950 no-print">
            <h2 className="text-xs font-mono font-bold flex items-center gap-2 tracking-[0.2em] text-zinc-400 uppercase">
               <Package size={16} className="text-zinc-500" /> multi_colis_manifest
            </h2>
            <button 
              onClick={resetAndClose} 
              className="p-1.5 text-zinc-500 hover:text-white border border-transparent hover:border-zinc-800 transition-colors rounded-none"
            >
              <X size={16} />
            </button>
          </div>

          {/* Contenu défilable */}
          <div className="p-6 overflow-y-auto flex-1 space-y-8">
            {step === 1 ? (
              <form onSubmit={handleSubmit} className="space-y-8 no-print">
                
                {/* Section : Expéditeur */}
                <div className="border-b border-zinc-900 pb-6 space-y-4">
                  <label className="flex items-center gap-2 text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest">
                    <User size={12} /> [01] expéditeur
                  </label>
                  <div className="grid grid-cols-1 gap-3">
                    <input 
                      name="expediteur_nom" value={formData.expediteur_nom} onChange={handleChange} required type="text" placeholder="NOM COMPLET" 
                      className="w-full p-2.5 bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white outline-none text-xs font-mono rounded-none placeholder-zinc-600" 
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <input 
                        name="expediteur_tel" value={formData.expediteur_tel} onChange={handleChange} required type="tel" placeholder="TÉLÉPHONE" 
                        className="w-full p-2.5 bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white outline-none text-xs font-mono rounded-none placeholder-zinc-600" 
                      />
                      <input 
                        name="expediteur_email" value={formData.expediteur_email} onChange={handleChange} type="email" placeholder="EMAIL (OPTIONNEL)" 
                        className="w-full p-2.5 bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white outline-none text-xs font-mono rounded-none placeholder-zinc-600" 
                      />
                    </div>
                  </div>
                </div>

                {/* Section : Destinataire */}
                <div className="border-b border-zinc-900 pb-6 space-y-4">
                  <label className="flex items-center gap-2 text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest">
                    <User size={12} /> [02] destinataire
                  </label>
                  <div className="grid grid-cols-1 gap-3">
                    <input 
                      name="destinataire_nom" value={formData.destinataire_nom} onChange={handleChange} required type="text" placeholder="NOM COMPLET" 
                      className="w-full p-2.5 bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white outline-none text-xs font-mono rounded-none placeholder-zinc-600" 
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <input 
                        name="destinataire_tel" value={formData.destinataire_tel} onChange={handleChange} required type="tel" placeholder="TÉLÉPHONE DESTINATAIRE" 
                        className="w-full p-2.5 bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white outline-none text-xs font-mono rounded-none placeholder-zinc-600" 
                      />
                      <input 
                        name="destinataire_email" value={formData.destinataire_email} onChange={handleChange} type="email" placeholder="EMAIL DESTINATAIRE (OPTIONNEL)" 
                        className="w-full p-2.5 bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white outline-none text-xs font-mono rounded-none placeholder-zinc-600" 
                      />
                    </div>
                  </div>
                </div>

                {/* Logistique & Prix */}
                <div className="border-b border-zinc-900 pb-6 space-y-4">
                  <label className="flex items-center gap-2 text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest">
                    <MapPin size={12} /> [03] destination_facturation
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="block text-[9px] font-mono text-zinc-500 mb-1.5 uppercase">Agence Destination</span>
                      <select 
                        name="id_agence_destination" onChange={handleChange} required 
                        className="w-full p-2.5 bg-zinc-900 border border-zinc-800 text-zinc-300 outline-none text-xs font-mono rounded-none" 
                        value={formData.id_agence_destination}
                      >
                        <option value="" className="text-zinc-600">SÉLECTIONNER DESTINATION</option>
                        {agences.filter(agence => agence.id !== session?.agence_id).map((agence) => (
                          <option key={agence.id} value={agence.id} className="bg-zinc-950">{agence.nom_agence} ({agence.ville})</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <span className="block text-[9px] font-mono text-zinc-500 mb-1.5 uppercase">Prix Total Perçu (USD)</span>
                      <div className="relative">
                        <input 
                          name="prix_transport" value={formData.prix_transport} onChange={handleChange} required type="number" placeholder="0.00" 
                          className="w-full p-2.5 pl-8 bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white outline-none text-xs font-mono font-bold rounded-none placeholder-zinc-700" 
                        />
                        <DollarSign size={12} className="absolute left-2.5 top-3.5 text-zinc-500" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Panier d'articles */}
                <div className="space-y-4">
                  <div className="flex justify-between items-baseline">
                    <h3 className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest">
                      [04] articles_a_etiqueter ({nombreDePieces})
                    </h3>
                    <button 
                      type="button" onClick={ajouterUnePiece} 
                      className="text-[10px] font-mono font-bold text-white border border-zinc-800 hover:border-zinc-600 bg-transparent px-3 py-1.5 rounded-none flex items-center gap-1.5 transition-colors"
                    >
                      <Plus size={12} /> Ajouter un objet
                    </button>
                  </div>
                  
                  <div className="space-y-2">
                    {formData.colis_items.map((item, index) => (
                      <div key={index} className="bg-zinc-900/50 border border-zinc-900 p-2 flex gap-3 items-center rounded-none">
                        <span className="text-[10px] font-mono font-bold text-zinc-600 w-5 text-center">#{index + 1}</span>
                        <input 
                          name="nature_contenu" value={item.nature_contenu} onChange={(e) => handleItemChange(index, e)} required placeholder="Nature (Ex: Télévision...)" 
                          className="p-2 bg-zinc-900 border border-zinc-800 text-xs font-mono rounded-none flex-1 text-white placeholder-zinc-700 outline-none" 
                        />
                        <input 
                          name="poids_kg" type="number" value={item.poids_kg} onChange={(e) => handleItemChange(index, e)} required placeholder="Poids (Kg)" 
                          className="p-2 bg-zinc-900 border border-zinc-800 text-xs font-mono rounded-none w-24 text-white font-bold placeholder-zinc-700 outline-none" 
                        />
                        {formData.colis_items.length > 1 && (
                          <button type="button" onClick={() => supprimerUnePiece(index)} className="text-zinc-600 hover:text-red-400 transition-colors p-1.5">
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="text-right text-[10px] font-mono text-zinc-500 uppercase">Poids total cumulé : <span className="text-white font-bold">{poidsTotal} Kg</span></div>
                </div>

                {/* Bouton de soumission global */}
                <button 
                  type="submit" disabled={loading} 
                  className="w-full py-3.5 bg-white hover:bg-zinc-200 text-black rounded-none font-mono font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 disabled:bg-zinc-800 disabled:text-zinc-500 transition-colors"
                >
                  {loading ? <Loader2 className="animate-spin" size={14} /> : <Send size={14} />}
                  {loading ? "Génération..." : "Enregistrer l'expédition entière"}
                </button>
              </form>
            ) : (
              
              /* ÉTAPE 2 : LE TICKET DE CAISSE MULTI-QR STRUCTURÉ SUR ÉCRAN ET PRÊT POUR L'IMPRESSION */
              <div className="space-y-8 py-4 flex flex-col items-center">
                <div className="text-center no-print space-y-1">
                  <h3 className="text-sm font-mono font-bold text-white tracking-[0.2em] uppercase">ENREGISTREMENT EFFECTUÉ !</h3>
                  <p className="text-zinc-500 font-mono text-[10px]">Le reçu et ses vignettes de découpe sont prêts.</p>
                </div>

                {/* Le Ticket Imprimable (Épuré et géométrique à l'écran) */}
                <div className="printable-ticket w-full max-w-sm bg-white text-black p-6 rounded-none border border-zinc-300 font-mono text-xs select-none shadow-xl">
                  
                  {/* --- SECTION 1 : REÇU MAÎTRE CLIENT --- */}
                  <div className="text-center border-b border-black pb-4 space-y-1">
                    <h4 className="text-sm font-black tracking-wider uppercase">CLASSIC COACH LOGISTICS</h4>
                    <p className="text-[9px] text-zinc-600 font-sans tracking-tight">Service Fret & Colis Express</p>
                    <p className="text-[9px] font-sans mt-2">Provenance : <span className="font-bold">{session?.agence_nom || "Agence Départ"}</span></p>
                    <div className="pt-3">
                      <img src={resultData?.qr_url_recu} alt="QR Code Maître" className="w-24 h-24 mx-auto object-contain bg-white" />
                      <p className="font-black text-xs tracking-widest text-center mt-1.5">{resultData?.code_recu}</p>
                    </div>
                  </div>

                  {/* Détails du Reçu (Noms, Prix, Contenu global) */}
                  <div className="py-4 border-b border-black space-y-1 text-[11px]">
                    <div className="flex justify-between"><span>Date:</span> <span className="font-bold">{new Date().toLocaleDateString('fr-FR')}</span></div>
                    <div className="flex justify-between truncate"><span>Expéditeur:</span> <span className="font-bold uppercase">{formData.expediteur_nom}</span></div>
                    <div className="flex justify-between truncate"><span>Destinataire:</span> <span className="font-bold uppercase">{formData.destinataire_nom}</span></div>
                    <div className="flex justify-between"><span>Tél Dest:</span> <span className="font-bold">{formData.destinataire_tel}</span></div>
                    <hr className="border-zinc-300 my-1.5"/>
                    <div className="flex justify-between"><span>Total Pièces:</span> <span className="font-bold">{resultData?.nombre_total_pieces}</span></div>
                    <div className="flex justify-between"><span>Poids Total:</span> <span className="font-bold">{poidsTotal} Kg</span></div>
                    <div className="flex justify-between text-xs font-black mt-2 bg-black text-white p-1.5 rounded-none">
                      <span>NET À PAYER :</span> <span>{formData.prix_transport} USD</span>
                    </div>
                  </div>

                  {/* --- SECTION 2 : LES VIGNETTES EN RANGÉE (À COUPER ET COLLER) --- */}
                  <div className="pt-4 space-y-4">
                    <p className="text-[9px] text-center font-mono text-zinc-500 uppercase tracking-tight no-print">
                      ✂️ Zone de découpe des vignettes colis ✂️
                    </p>
                    
                    {(resultData?.colis_details || []).map((colis, idx) => (
                      <div key={idx} className="border border-dashed border-zinc-400 p-3 bg-zinc-50 flex flex-col justify-between relative my-1 page-break-inside-avoid rounded-none">
                        
                        {/* Indicateur de ciseaux visuel pour l'agent */}
                        <div className="text-[9px] text-zinc-500 font-mono tracking-tight uppercase mb-2">
                          [ VIGNETTE COMPARTIMENT {idx + 1}/{resultData?.nombre_total_pieces} ]
                        </div>

                        <div className="w-full flex items-center justify-between">
                          <div className="text-left space-y-0.5 max-w-[170px]">
                            <p className="text-[9px] text-zinc-500 uppercase font-sans">Contenu :</p>
                            <p className="text-xs font-bold text-black truncate uppercase">{colis.nature}</p>
                            <p className="text-[10px] font-bold text-zinc-700 font-mono tracking-wide mt-1">{colis.sub_tracking_code}</p>
                          </div>
                          
                          <div>
                            <img src={colis.qr_url_item} alt="QR Vignette Unique" className="w-14 h-14 object-contain bg-white border border-zinc-200 p-0.5 rounded-none" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
                
                {/* Actions de fin de parcours */}
                <div className="flex gap-3 w-full max-w-sm pt-2 no-print">
                  <button 
                    onClick={() => window.print()} 
                    className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-800 text-white rounded-none font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 border border-zinc-800 transition-colors"
                  >
                    <Printer size={14}/> Imprimer le Ticket
                  </button>
                  <button 
                    onClick={resetAndClose} 
                    className="flex-1 py-3 bg-white hover:bg-zinc-200 text-black rounded-none font-mono font-bold text-xs uppercase tracking-wider transition-colors text-center"
                  >
                    Terminer
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ModalEnregistrement;