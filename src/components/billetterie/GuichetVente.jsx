import React, { useState } from 'react';
import { Ticket, User, MapPin, DollarSign, QrCode, Printer, Check, RefreshCw } from 'lucide-react';
import axios from 'axios';

const GuichetVente = ({ agenceId, agentId, nomAgenceLocale, voyages = [] }) => {
  // Logs de traçabilité pour le debug local
  console.log("PROPS COMPOSANT :", { agenceId, agentId, nomAgenceLocale });
  console.log("DONNEES BRUTES VOYAGES :", voyages);

  const [formData, setFormData] = useState({
    id_voyage: '',
    nom_passager: '',
    telephone_passager: '',
    montant_paye: '',
    devise: 'FC', 
    mode_paiement: 'especes'
  });

  const [ticketGenere, setTicketGenere] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // FILTRAGE SECURISE : Nettoyage des chaînes pour éviter les faux négatifs sur les UUIDs
  const voyagesActifs = voyages.filter(v => {
    if (!v.id_agence_depart || !agenceId) return false;
    const matchStatut = v.statut === 'en_preparation';
    const matchAgence = String(v.id_agence_depart).toLowerCase().trim() === String(agenceId).toLowerCase().trim();
    return matchStatut && matchAgence;
  });

  // GESTION DU CHANGEMENT DE VOYAGE AVEC RECUPERATION DES PRIX FLATS CORRIGÉE
  const handleVoyageChange = (idVoyage) => {
    if (!idVoyage) {
      setFormData({ ...formData, id_voyage: '', montant_paye: '', devise: 'FC' });
      return;
    }

    const voyageSelectionne = voyagesActifs.find(v => 
      String(v.id).toLowerCase().trim() === String(idVoyage).toLowerCase().trim()
    );
    
    if (voyageSelectionne) {
      const prixBrut = voyageSelectionne.prix_ticket_passager;
      const deviseBrute = voyageSelectionne.devise_ticket;

      console.log("VOYAGE SÉLECTIONNÉ DANS LE GUICHET :", voyageSelectionne);

      const prix = (prixBrut !== undefined && prixBrut !== null) 
        ? prixBrut.toString() 
        : '0';

      setFormData({
        ...formData,
        id_voyage: idVoyage,
        montant_paye: prix,
        devise: deviseBrute || 'FC'
      });
    } else {
      console.warn(`Alerte de correspondance : L'ID ${idVoyage} est introuvable dans voyagesActifs.`);
      setFormData({ ...formData, id_voyage: idVoyage, montant_paye: '0', devise: 'FC' });
    }
    setErrorMsg('');
  };

  const handleValiderAchatBillet = async (e) => {
    e.preventDefault();
    if (!formData.id_voyage || !formData.nom_passager || !formData.montant_paye) {
      setErrorMsg("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    setLoading(true);
    setErrorMsg('');
    
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      
      const payload = {
        id_voyage: formData.id_voyage,
        nom_passager: formData.nom_passager,
        telephone_passager: formData.telephone_passager || null,
        montant_paye: parseFloat(formData.montant_paye),
        devise: formData.devise,
        mode_paiement: formData.mode_paiement
      };

      const response = await axios.post(
        `${apiUrl}/agence-billetterie/billets?id_agence=${agenceId}&id_agent=${agentId}`, 
        payload
      );

      const billetDonnees = response.data;
      const voyageInfo = voyages.find(v => String(v.id).toLowerCase().trim() === String(formData.id_voyage).toLowerCase().trim());

      setTicketGenere({
        ticket_numero: billetDonnees.ticket_numero,
        date_emission: new Date(billetDonnees.created_at).toLocaleString('fr-FR'),
        agence_depart: nomAgenceLocale || "Gare Émettrice",
        itineraire: voyageInfo?.nom_ligne || "Itinéraire Inter-Gares",
        affichage_guichet: voyageInfo?.affichage_guichet,
        bus_plaque: voyageInfo?.numero_plaque || "Non spécifié",
        passager: billetDonnees.nom_passager,
        telephone: billetDonnees.telephone_passager || "Non spécifié",
        montant: billetDonnees.montant_paye,
        devise: billetDonnees.devise,
        methode: billetDonnees.mode_paiement.toUpperCase()
      });

    } catch (err) {
      console.error("Erreur lors de la vente du billet:", err);
      const detail = err.response?.data?.detail;
      if (Array.isArray(detail)) {
        const messagesErreurs = detail.map(d => `${d.loc.join('.')} : ${d.msg}`).join(' | ');
        setErrorMsg(messagesErreurs);
      } else if (typeof detail === 'string') {
        setErrorMsg(detail);
      } else {
        setErrorMsg("Une erreur logistique est survenue lors de l'encaissement.");
      }
    } finally {
      setLoading(false);
    }
  };

  // FONCTION DECLENCHANT L'IMPRESSION PHYSIQUE
  const executerImpression = () => {
    window.print();
  };

  const effacerBillet = () => {
    setTicketGenere(null);
    setErrorMsg('');
    setFormData({ 
      id_voyage: '', 
      nom_passager: '', 
      telephone_passager: '', 
      montant_paye: '', 
      devise: 'FC', 
      mode_paiement: 'especes' 
    });
  };

  return (
    <div className="space-y-8 bg-transparent text-black antialiased font-mono">
      
      {/* INJECTION DES STYLES CSS COMPATIBLES IMPRIMANTE THERMIQUE COUPE-PAPIER B3 */}
      <style>{`
        @media print {
          /* Masquer tout le reste de l'application */
          body * {
            visibility: hidden;
          }
          /* Afficher uniquement la zone dédiée au reçu */
          #zone-impression-ticket, #zone-impression-ticket * {
            visibility: visible;
          }
          /* Forcer le positionnement au coin supérieur gauche absolu */
          #zone-impression-ticket {
            position: absolute;
            left: 0;
            top: 0;
            width: 80mm; /* Largeur standard rouleau thermique */
            margin: 0;
            padding: 4mm;
            border: none !important;
            box-shadow: none !important;
          }
          /* Configuration logicielle des dimensions de la page */
          @page {
            size: 80mm auto;
            margin: 0;
          }
          /* Masquer les boutons d'action dans le flux d'impression */
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* HEADER DU MODULE */}
      <div className="flex justify-between items-center py-4 border-b border-black">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight m-0">Guichet de Vente Billetterie</h2>
          <p className="text-xs text-black/60 uppercase tracking-widest">{nomAgenceLocale || "Dépôt Central"} — Émission Tickets Thermiques</p>
        </div>
      </div>

      {/* ERREURS BACKEND SÉCURISÉES */}
      {errorMsg && (
        <div className="bg-red-50 border-l-4 border-red-600 p-3 text-xs font-bold text-red-700 uppercase tracking-tight">
          Erreur: {errorMsg}
        </div>
      )}

      {/* CORPS DE L'INTERFACE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* FORMULAIRE DE SAISIE */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xs font-black uppercase text-black/60 tracking-widest flex items-center gap-2 border-b border-black pb-2">
            <Ticket size={14} /> Émettre un nouveau titre de voyage
          </h3>

          <form onSubmit={handleValiderAchatBillet} className="bg-black/5 p-4 border border-black space-y-4">
            {/* Sélection du Voyage */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-black/60 uppercase">Sélectionner un voyage actif</label>
              <div className="relative">
                <select
                  required
                  value={formData.id_voyage}
                  onChange={(e) => handleVoyageChange(e.target.value)}
                  className="w-full bg-white border border-black p-2 text-xs font-bold text-black focus:outline-none cursor-pointer"
                >
                  <option value="">-- Choisir un départ planifié ({voyagesActifs.length} disponibles) --</option>
                  {voyagesActifs.map(v => (
                    <option key={v.id} value={v.id}>
                      [{v.numero_plaque}] {v.affichage_guichet || v.nom_ligne} — {new Date(v.date_depart).toLocaleTimeString('fr-FR', {hour:'2-digit', minute:'2-digit'})}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Nom du Passager */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-black/60 uppercase">Nom Complet du Passager</label>
              <div className="relative">
                <span className="absolute left-2.5 top-2.5 text-black/40"><User size={14} /></span>
                <input 
                  type="text"
                  required
                  placeholder="Ex: Patient Mwamba"
                  value={formData.nom_passager}
                  onChange={e => setFormData({...formData, nom_passager: e.target.value})}
                  className="w-full bg-white border border-black p-2 pl-9 text-xs font-bold text-black focus:outline-none"
                />
              </div>
            </div>

            {/* Téléphone & Prix */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-black/60 uppercase">Téléphone du Voyageur</label>
                <input 
                  type="tel"
                  placeholder="Ex: +24399..."
                  value={formData.telephone_passager || ''}
                  onChange={e => setFormData({...formData, telephone_passager: e.target.value})}
                  className="w-full bg-white border border-black p-2 text-xs font-bold text-black focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-black/60 uppercase">Tarif Récupéré ({formData.devise})</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2.5 text-black/40"><DollarSign size={14} /></span>
                  <input 
                    type="text"
                    required
                    readOnly
                    value={formData.montant_paye ? `${formData.montant_paye} ${formData.devise}` : 'Sélectionnez un voyage'}
                    className="w-full bg-black/5 border border-black/30 p-2 pl-9 text-xs font-bold text-black/70 focus:outline-none cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            {/* Mode de paiement */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-black/60 uppercase">Mode d'encaissement</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'especes', label: 'Espèces (Cash)' },
                  { id: 'mobile_money', label: 'Mobile Money' },
                  { id: 'carte', label: 'Carte / Pos' }
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setFormData({...formData, mode_paiement: mode.id})}
                    className={`p-2 text-center text-xs font-bold border transition-all ${
                      formData.mode_paiement === mode.id
                        ? 'bg-black text-white border-black'
                        : 'bg-white border-black/20 text-black hover:border-black'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading || !formData.id_voyage || !agentId || agentId === 'undefined'}
              className={`w-full font-black text-xs uppercase py-2.5 tracking-wider transition-opacity cursor-pointer flex items-center justify-center gap-2 text-white ${
                (!formData.id_voyage || !agentId || agentId === 'undefined') ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#1B8B9C] hover:opacity-90'
              }`}
            >
              {loading ? (
                <>
                  <RefreshCw size={14} className="animate-spin" />
                  Sécurisation comptable...
                </>
              ) : (
                <>
                  <Printer size={14} />
                  Valider et Générer le Billet
                </>
              )}
            </button>
          </form>
        </div>

        {/* APERÇU DU TICKET THERMIQUE */}
        <div className="space-y-4">
          <h3 className="text-xs font-black uppercase text-black/60 tracking-widest flex items-center gap-2 border-b border-black pb-2">
            <Printer size={14} /> Sortie Imprimante
          </h3>

          {ticketGenere ? (
            <div className="space-y-4">
              
              {/* ID UNIQUE AJOUTÉ POUR LE CIBLAGE D'IMPRESSION CSS */}
              <div id="zone-impression-ticket" className="bg-white border-2 border-black p-4 space-y-4 text-black shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 border-t border-dashed border-black"></div>
                
                <div className="text-center border-b border-black border-dashed pb-3">
                  <h4 className="text-md font-black tracking-tighter">CLASSIC COACH LOGISTICS</h4>
                  <p className="text-[9px] uppercase text-black/60">Gare de {ticketGenere.agence_depart}</p>
                  <p className="text-[9px] font-mono mt-1">{ticketGenere.date_emission}</p>
                </div>

                <div className="space-y-1.5 text-xs border-b border-black border-dashed pb-3">
                  <p className="font-black text-center text-[13px] tracking-tight text-[#1B8B9C]">{ticketGenere.ticket_numero}</p>
                  <div className="flex justify-between mt-2">
                    <span className="text-black/50">Itinéraire:</span>
                    {/* LE PASSAGER VOIT LA LIGNE COMPLETE SUR SON TICKET EX: LUBUMBASHI -> KOLWEZI */}
                    <span className="font-bold">{ticketGenere.itineraire}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-black/50">Véhicule:</span>
                    <span className="font-bold">N° {ticketGenere.bus_plaque}</span>
                  </div>
                  <div className="flex justify-between border-t border-black/5 pt-1 mt-1">
                    <span className="text-black/50">Passager:</span>
                    <span className="font-bold uppercase">{ticketGenere.passager}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-black/50">Contact:</span>
                    <span className="font-bold font-mono">{ticketGenere.telephone}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center bg-black/5 p-2 border border-black/10">
                  <div>
                    <span className="text-[9px] text-black/40 block">NET PAYÉ ({ticketGenere.methode})</span>
                    <span className="text-sm font-black text-slate-900">
                      {Number(ticketGenere.montant).toLocaleString('fr-FR')} {ticketGenere.devise}
                    </span>
                  </div>
                  <div className="text-black/40">
                    <QrCode size={36} strokeWidth={1.5} />
                  </div>
                </div>

                <div className="text-center text-[9px] text-black/40 pt-1 uppercase">
                  Bon Voyage — Ticket non remboursable
                </div>
              </div>

              {/* BLOC DES BOUTONS - MASQUÉS AUTOMATIQUEMENT LORS DE L'IMPRESSION GRÂCE À .no-print */}
              <div className="space-y-2 no-print">
                <button 
                  onClick={executerImpression}
                  className="w-full bg-[#1B8B9C] text-white text-xs font-black uppercase py-2.5 hover:opacity-90 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Printer size={14} /> Lancer l'impression physique
                </button>

                <button 
                  onClick={effacerBillet}
                  className="w-full bg-black text-white text-xs font-black uppercase py-2 hover:opacity-90 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Check size={14} /> Nouveau Passager / Ticket Suivant
                </button>
              </div>

            </div>
          ) : (
            <div className="border border-dashed border-black/20 p-8 text-center text-xs text-black/40 italic bg-white">
              Sélectionnez un voyage et renseignez le passager pour déclencher l'encaissement et générer le ticket de caisse.
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default GuichetVente;