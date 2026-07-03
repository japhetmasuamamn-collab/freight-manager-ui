import React, { useState, useEffect } from 'react';
import { Plus, Bus, Check, Play, CheckCircle2, Layers, RefreshCw, ArrowRight, X, Sliders } from 'lucide-react';

// Importation des sous-modules d'action
import ActionChauffeur from './modules/ActionChauffeur';
import ActionManifeste from './modules/ActionManifeste';
import ActionPanne from './modules/ActionPanne';

const GestionVoyagesAgence = ({ 
  voyages = [], 
  busDisponibles = [], 
  agenceId,
  nomAgenceLocale,
  refreshData
}) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ id_bus: '', id_ligne: '', date_depart: '' });
  const [loading, setLoading] = useState(false);

  // État de contrôle pour ouvrir les options d'un voyage spécifique
  const [activeMenuVoyageId, setActiveMenuVoyageId] = useState(null);
  
  // Gestion autonome des lignes pour pallier les manques du fichier père
  const [lignesLocales, setLignesLocales] = useState([]);
  const [loadingLignes, setLoadingLignes] = useState(false);

  const safeVoyages = Array.isArray(voyages) ? voyages : [];
  const safeBus = Array.isArray(busDisponibles) ? busDisponibles : [];

  // Sécurisation des IDs pour les comparaisons (évite les bugs de casse ou d'espaces)
  const currentAgenceIdStr = String(agenceId).toLowerCase().trim();

  // ==========================================
  // FILTRAGE LOGISTIQUE SÉCURISÉ PAR AGENCE
  // ==========================================
  
  // Faille 1 Fix: L'agence ne voit AU QUAI que les voyages qui PARTENT de chez elle
  const busAuQuai = safeVoyages.filter(v => 
    v && 
    (v.statut === 'en_preparation' || v.statut === 'prepare') &&
    String(v.id_agence_depart).toLowerCase().trim() === currentAgenceIdStr
  );

  // En Transit: Visible si l'agence est le départ OU la destination
  const busSurRoute = safeVoyages.filter(v => {
    if (!v) return false;
    const estDepart = String(v.id_agence_depart).toLowerCase().trim() === currentAgenceIdStr;
    const estDest = String(v.id_agence_destination).toLowerCase().trim() === currentAgenceIdStr;
    return (v.statut === 'en_cours' || v.statut === 'incident_en_route') && (estDepart || estDest);
  });

  // Terminus: Visible uniquement si le bus est arrivé à cette agence précise
  const busArrives = safeVoyages.filter(v => 
    v && 
    v.statut === 'arrive' &&
    String(v.id_agence_destination).toLowerCase().trim() === currentAgenceIdStr
  );

  // ID des bus immobilisés localement
  const idBusOccupes = busAuQuai.concat(busSurRoute).map(v => String(v.id_bus));

  // Chargement des lignes autorisées pour l'agence connectée
  useEffect(() => {
    const chargerLignesId = async () => {
      if (!agenceId) return;
      
      setLoadingLignes(true);
      try {
        const apiUrl = import.meta.env.VITE_API_URL || '';
        const response = await fetch(`${apiUrl}/admin/lignes`);
        
        if (response.ok) {
          const toutesLesLignes = await response.json();
          const autorisees = toutesLesLignes.filter(l => 
            String(l.id_agence_depart).toLowerCase().trim() === currentAgenceIdStr
          );
          setLignesLocales(autorisees);
        } else {
          console.error("Erreur HTTP lors de la récup des lignes:", response.status);
        }
      } catch (error) {
        console.error("Erreur réseau récupération lignes formulaire:", error);
      } finally {
        setLoadingLignes(false);
      }
    };

    if (showForm) {
      chargerLignesId();
    }
  }, [showForm, agenceId]);

  const handlePlanifier = async (e) => {
    e.preventDefault();
    if (!formData.id_bus || !formData.id_ligne || !formData.date_depart) return;
    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      
      // 💡 FIX ICI : On envoie formData.date_depart directement.
      // L'input datetime-local renvoie un format "YYYY-MM-DDTHH:mm" (ex: 2026-06-27T15:30)
      // FastAPI (Pydantic) sait parfaitement lire ce format comme une datetime naïve (sans timezone).
      
      const response = await fetch(`${apiUrl}/agence-operations/voyages?id_agence=${agenceId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_bus: formData.id_bus,
          id_ligne: formData.id_ligne,
          date_depart: formData.date_depart // <--- Plus de .toISOString() !
        })
      });
      
      if (response.ok) {
        setFormData({ id_bus: '', id_ligne: '', date_depart: '' });
        setShowForm(false);
        if (refreshData) refreshData();
      } else {
        const err = await response.json();
        alert(`Erreur: ${err.detail || "Impossible de planifier"}`);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const gererDepartOuArrivee = async (idVoyage, nouveauStatut) => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${apiUrl}/agence-operations/voyages/${idVoyage}/statut?nouveau_statut=${nouveauStatut}&id_agence=${agenceId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      });
      if (response.ok) {
        if (refreshData) refreshData();
      } else {
        const err = await response.json();
        alert(err.detail || "Erreur de mise à jour.");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const toggleMenuOptions = (voyageId) => {
    setActiveMenuVoyageId(activeMenuVoyageId === voyageId ? null : voyageId);
  };

  return (
    <div className="space-y-8 bg-transparent text-black antialiased">
      
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 border-b border-black gap-4">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight text-black m-0">Flux Logistique Flotte</h2>
          <p className="text-xs font-mono text-black/60 uppercase tracking-widest">{nomAgenceLocale || "Agence Bureau"} — Spécification Terrain</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {refreshData && (
            <button onClick={refreshData} className="text-black/70 hover:text-black text-xs font-bold uppercase flex items-center gap-2 bg-black/5 hover:bg-black/10 px-3 py-2 border border-black transition-all cursor-pointer">
              <RefreshCw size={14} />
              <span>Actualiser</span>
            </button>
          )}
          <button onClick={() => setShowForm(!showForm)} className="bg-[#1B8B9C] hover:bg-[#156E7B] text-white px-4 py-2 text-xs font-black uppercase flex items-center gap-2 transition-all cursor-pointer w-full sm:w-auto justify-center tracking-wider">
            {showForm ? <X size={14} strokeWidth={3} /> : <Plus size={14} strokeWidth={3} />} 
            {showForm ? "Fermer" : "Nouveau Départ"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start text-black">
        
        {/* PARKING */}
        <div className="space-y-4">
          <h3 className="text-xs font-black uppercase text-black/60 tracking-widest flex items-center gap-2 border-b border-black pb-2 font-mono">
            <Layers size={12} /> État du parc local ({safeBus.length})
          </h3>

          <div className="space-y-1 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin">
            {safeBus.map(b => {
              const estOccupe = idBusOccupes.includes(String(b.id));
              return (
                <div key={b.id} className="py-2 border-b border-black/10 flex items-center justify-between text-black/80 hover:text-black transition-colors">
                  <div className="flex items-center gap-2.5">
                    <Bus size={14} className={estOccupe ? "text-[#1B8B9C]" : "text-black/40"} />
                    <div className="flex flex-col">
                      <span className="text-xs font-mono font-bold tracking-wider">{b.numero_plaque}</span>
                      <span className="text-[9px] font-mono text-black/40">{b.capacite_passagers} places</span>
                    </div>
                  </div>
                  <span className={`text-[9px] font-mono uppercase px-1.5 py-0.5 border ${
                    estOccupe 
                      ? 'border-[#1B8B9C]/30 bg-[#1B8B9C]/5 text-[#1B8B9C]' 
                      : 'border-black/20 bg-black/5 text-black/60'
                  }`}>
                    {estOccupe ? 'Engagé' : 'Disponible'}
                  </span>
                </div>
              );
            })}
          </div>

          {showForm && (
            <form onSubmit={handlePlanifier} className="bg-black/5 p-4 border border-black space-y-4 pt-4 text-black">
              <p className="text-xs font-black uppercase tracking-wider text-[#1B8B9C] font-mono">Planifier une Feuille de Route</p>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-black/60 uppercase">Bus disponible à l'agence</label>
                <select 
                  value={formData.id_bus} 
                  onChange={e => setFormData({...formData, id_bus: e.target.value})}
                  required
                  className="bg-white border border-black p-2 text-xs font-bold text-black focus:outline-none"
                >
                  <option value="">-- Choisir un bus libre --</option>
                  {safeBus.filter(b => !idBusOccupes.includes(String(b.id))).map(b => (
                    <option key={b.id} value={b.id}>{b.numero_plaque}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-black/60 uppercase">Ligne Autorisée</label>
                <select 
                  value={formData.id_ligne} 
                  onChange={e => setFormData({...formData, id_ligne: e.target.value})}
                  required
                  disabled={loadingLignes}
                  className="bg-white border border-black p-2 text-xs font-bold text-black focus:outline-none"
                >
                  <option value="">{loadingLignes ? "Chargement des axes..." : "-- Choisir la route --"}</option>
                  {lignesLocales.map(l => {
                    // 1. On tente d'abord de lire les propriétés plates du nouveau schéma (LigneResponseSchema)
                    let texteAxe = "";
                    
                    if (l.id_agence_depart_nom && l.id_agence_destination_nom) {
                      texteAxe = `${l.id_agence_depart_nom} → ${l.id_agence_destination_nom}`;
                    } 
                    // 2. Si elles n'existent pas, on retombe sur l'ancien schéma imbriqué (LigneResponse)
                    else if (l.agence_depart?.nom_agence && l.agence_destination?.nom_agence) {
                      texteAxe = `${l.agence_depart.nom_agence} (${l.agence_depart.ville}) → ${l.agence_destination.nom_agence} (${l.agence_destination.ville})`;
                    } 
                    // 3. Fallback de secours si tout le reste échoue
                    else {
                      texteAxe = l.nom_ligne || "Axe Logistique";
                    }

                    return (
                      <option key={l.id} value={l.id}>
                        {texteAxe}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-black/60 uppercase">Date & Heure Départ</label>
                <input 
                  type="datetime-local" 
                  value={formData.date_depart}
                  onChange={e => setFormData({...formData, date_depart: e.target.value})}
                  required
                  className="bg-white border border-black p-2 text-xs font-bold text-black focus:outline-none"
                />
              </div>

              <button type="submit" disabled={loading} className="w-full bg-[#1B8B9C] text-white font-black text-xs uppercase py-2 tracking-wider hover:opacity-90">
                {loading ? "Traitement..." : "Valider l'ordre de route"}
              </button>
            </form>
          )}
        </div>

        {/* AXES ROUTIERS TRACÉS */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x md:divide-black">
          
          {/* COLONNE 1 : EN PRÉPARATION */}
          <div className="md:pr-4 space-y-4">
            <div className="flex items-center justify-between border-b border-black pb-2">
              <h4 className="text-xs font-black uppercase text-black/70 tracking-widest font-mono">1. En Préparation</h4>
              <span className="text-xs font-mono text-black/50">[{busAuQuai.length}]</span>
            </div>
            <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1 scrollbar-thin">
              {busAuQuai.map(v => {
                const menuEstOuvert = activeMenuVoyageId === v.id;
                // Détermination stricte de l'existence d'un chauffeur assigné
                const aUnChauffeur = !!(v.id_vrai_chauffeur || v.id_chauffeur);
                
                return (
                  <div key={v.id} className="py-3 border-b border-black/10 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-mono text-black/40 text-[10px]">#{v.id.substring(0,6)}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-black flex items-center gap-1"><Bus size={12}/> {v.numero_plaque}</span>
                        
                        <button 
                          onClick={() => toggleMenuOptions(v.id)} 
                          type="button"
                          className={`p-1 border ${menuEstOuvert ? 'bg-black text-white border-black' : 'border-black/20 text-black/60 hover:text-black'} transition-colors cursor-pointer`}
                        >
                          <Sliders size={12} />
                        </button>
                      </div>
                    </div>
                    
                    <div className="text-sm font-bold tracking-tight text-black flex items-center gap-2">
                      <span>{v.nom_ligne ? v.nom_ligne.split('→')[0].trim() : 'Départ'}</span>
                      <ArrowRight size={12} className="text-[#1B8B9C]" />
                      <span className="text-black/70">{v.nom_ligne ? v.nom_ligne.split('→')[1].trim() : 'Destination'}</span>
                    </div>

                    {/* Affichage informatif du conducteur actuel sur le ticket */}
                    <div className="text-[10px] font-mono flex items-center gap-1 bg-black/[0.03] px-2 py-1 border border-dashed border-black/10 w-fit">
                      <span className="text-black/40">Conducteur :</span>
                      <span className={`font-bold uppercase ${aUnChauffeur ? 'text-[#1B8B9C]' : 'text-red-600'}`}>
                        {v.nom_chauffeur || v.chauffeur_nom || "Non spécifié"}
                      </span>
                    </div>

                    {/* Zone d'action restreinte */}
                    {menuEstOuvert && (
                      <div className="p-2 border border-black bg-black/[0.02] space-y-3">
                        <ActionChauffeur 
                          voyage={v} 
                          agenceId={agenceId} 
                          onActionComplete={refreshData} 
                        />
                        {/* On passe la condition de validation au module Manifeste */}
                        <ActionManifeste 
                          voyage={v} 
                          hasChauffeur={aUnChauffeur} 
                        />
                      </div>
                    )}

                    <div className="flex justify-between items-center pt-1">
                      <p className="text-[11px] font-mono text-black/50">
                        {v.date_depart ? new Date(v.date_depart).toLocaleTimeString('fr-FR', {hour:'2-digit', minute:'2-digit'}) : '--:--'}
                      </p>
                      
                      {/* 🔒 SÉCURITÉ : Bouton désactivé et bloqué tant que le chauffeur n'est pas choisi */}
                      <button 
                        disabled={!aUnChauffeur}
                        onClick={() => gererDepartOuArrivee(v.id, 'en_cours')} 
                        className={`text-[10px] font-black uppercase px-2.5 py-1 flex items-center gap-1 cursor-pointer border transition-all ${
                          aUnChauffeur 
                            ? 'text-white bg-black hover:bg-black/80 border-black' 
                            : 'text-black/30 bg-black/5 border-black/10 cursor-not-allowed'
                        }`}
                        title={!aUnChauffeur ? "Assignation d'un conducteur obligatoire avant départ" : "Lancer le voyage"}
                      >
                        <Play size={10} fill="currentColor"/> Lancer le voyage
                      </button>
                    </div>
                  </div>
                );
              })}
              {busAuQuai.length === 0 && (
                <p className="text-[11px] font-mono text-black/40 italic pt-2">Aucun départ en préparation ici.</p>
              )}
            </div>
          </div>

          {/* COLONNE 2 : EN TRANSIT */}
          <div className="md:px-4 space-y-4">
            <div className="flex items-center justify-between border-b border-black pb-2">
              <h4 className="text-xs font-black uppercase text-black/70 tracking-widest font-mono">2. En Transit</h4>
              <span className="text-xs font-mono text-black/50">[{busSurRoute.length}]</span>
            </div>
            <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1 scrollbar-thin">
              {busSurRoute.map(v => {
                const estLAgenceDArriveePhysique = String(v.id_agence_destination).toLowerCase().trim() === currentAgenceIdStr;
                const estLAgenceDeDepartPhysique = String(v.id_agence_depart).toLowerCase().trim() === currentAgenceIdStr;
                const menuEstOuvert = activeMenuVoyageId === v.id;
                const enPanne = v.statut === 'incident_en_route';

                return (
                  <div key={v.id} className={`py-3 border-b border-black/10 space-y-3 ${enPanne ? 'bg-red-50/50 p-2 border border-red-200' : ''}`}>
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-mono text-black/40 text-[10px]">ROUTE #{v.id.substring(0,4)}</span>
                      <div className="flex items-center gap-2">
                        <span className={`font-mono text-xs font-bold ${enPanne ? 'text-red-600 animate-pulse' : 'text-[#1B8B9C]'}`}>{v.numero_plaque}</span>
                        
                        {(estLAgenceDeDepartPhysique || estLAgenceDArriveePhysique) && (
                          <button 
                            onClick={() => toggleMenuOptions(v.id)} 
                            type="button"
                            className={`p-1 border ${menuEstOuvert ? 'bg-black text-white border-black' : 'border-black/20 text-black/60'} cursor-pointer`}
                          >
                            <Sliders size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-black/80 bg-black/5 p-2 border border-black/10">
                      <span>{v.nom_ligne ? v.nom_ligne.split('→')[0].trim() : 'DEP'}</span>
                      <div className="flex-1 mx-2 border-t border-dashed border-black/30 relative h-1">
                        <Bus size={10} className={`${enPanne ? 'text-red-600' : 'text-[#1B8B9C]'} absolute -top-[5px] left-1/2 -translate-x-1/2`} />
                      </div>
                      <span className="font-bold text-black">{v.nom_ligne ? v.nom_ligne.split('→')[1].trim() : 'DEST'}</span>
                    </div>

                    {/* Zone de panne */}
                    {menuEstOuvert && (
                      <div className="p-2 border border-black bg-white space-y-2">
                        <ActionPanne voyage={v} agenceId={agenceId} onActionComplete={refreshData} />
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-black/50">
                        Cond: {v.nom_chauffeur || v.chauffeur_nom || "Assigné"}
                      </span>
                      {estLAgenceDArriveePhysique ? (
                        <button onClick={() => gererDepartOuArrivee(v.id, 'arrive')} className="bg-[#1B8B9C] hover:bg-[#156E7B] text-white text-[10px] font-black uppercase px-2.5 py-1 flex items-center gap-1 cursor-pointer">
                          <CheckCircle2 size={10}/> Confirmer l'Arrivée
                        </button>
                      ) : (
                        <span className="text-[10px] font-mono text-black/40 italic">En route...</span>
                      )}
                    </div>
                  </div>
                );
              })}
              {busSurRoute.length === 0 && (
                <p className="text-[11px] font-mono text-black/40 italic pt-2">Aucun bus sur route pour le moment.</p>
              )}
            </div>
          </div>

          {/* COLONNE 3 : TERMINUS */}
          <div className="md:pl-4 space-y-4">
            <div className="flex items-center justify-between border-b border-black pb-2">
              <h4 className="text-xs font-black uppercase text-black/70 tracking-widest font-mono">3. Terminus</h4>
              <span className="text-xs font-mono text-black/50">[{busArrives.length}]</span>
            </div>
            <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1 scrollbar-thin">
              {busArrives.map(v => (
                <div key={v.id} className="py-2.5 border-b border-black/5 flex items-start justify-between gap-2 text-black/70">
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-mono text-black/40 block">ID: {v.id.substring(0,4)}</span>
                    <h5 className="text-xs font-bold text-black flex items-center gap-1.5">
                      <Bus size={12} className="text-black/40" />
                      <span>{v.numero_plaque}</span>
                    </h5>
                    <p className="text-[11px] font-mono text-black/50">{v.nom_ligne}</p>
                  </div>
                  <span className="text-[10px] font-mono text-[#1B8B9C] bg-black/5 px-2 py-0.5 border border-[#1B8B9C]/20 flex items-center gap-0.5 font-bold">
                    <Check size={10}/> Clos
                  </span>
                </div>
              ))}
              {busArrives.length === 0 && (
                <p className="text-[11px] font-mono text-black/40 italic pt-2">Aucun bus arrivé aujourd'hui.</p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default GestionVoyagesAgence;