import React, { useState, useEffect } from 'react';
import { UserPlus, User, Shield, Phone, FileText, RefreshCw, Layers, History, Bus, Home, MapPin } from 'lucide-react';

const GestionPersonnel = ({ agenceId, nomAgenceLocale }) => {
  const [chauffeurs, setChauffeurs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedChauffeur, setSelectedChauffeur] = useState(null);
  const [detailsEtat, setDetailsEtat] = useState(null);

  const [formData, setFormData] = useState({
    nom_complet: '',
    telephone: '',
    numero_permis: ''
  });

  const fetchChauffeurs = async () => {
    if (!agenceId) return;
    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${apiUrl}/chauffeurs/agence/${agenceId}`);
      if (response.ok) {
        const data = await response.json();
        setChauffeurs(data);
      }
    } catch (err) {
      console.error("Erreur de chargement des conducteurs", err);
    } finally {
      setLoading(false);
    }
  };

  const inspecterChauffeur = async (chauffeur) => {
    setSelectedChauffeur(chauffeur);
    setDetailsEtat(null);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${apiUrl}/chauffeurs/${chauffeur.id}/local-status`);
      if (response.ok) {
        const statusData = await response.json();
        setDetailsEtat(statusData);
      }
    } catch (err) {
      console.error("Erreur d'inspection du chauffeur", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nom_complet || !formData.telephone) return;

    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${apiUrl}/chauffeurs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, id_agence: agenceId })
      });

      if (response.ok) {
        setFormData({ nom_complet: '', telephone: '', numero_permis: '' });
        fetchChauffeurs();
      }
    } catch (err) {
      console.error("Erreur lors de l'envoi", err);
    }
  };

  useEffect(() => { 
    if (agenceId) {
      fetchChauffeurs(); 
    }
  }, [agenceId]);

  return (
    <div className="space-y-8 bg-transparent text-black antialiased font-mono">
      {/* HEADER */}
      <div className="flex justify-between items-center py-4 border-b border-black">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight m-0">Registre des Conducteurs</h2>
          <p className="text-xs text-black/60 uppercase tracking-widest">{nomAgenceLocale || "Dépôt Central"} — Gestion des Équipages</p>
        </div>
        <button onClick={fetchChauffeurs} className="text-black/70 hover:text-black text-xs font-bold uppercase flex items-center gap-2 bg-black/5 px-3 py-2 border border-black cursor-pointer">
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          <span>Synchroniser</span>
        </button>
      </div>

      {/* CORPS DE L'INTERFACE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* FORMULAIRE D'ENREGISTREMENT */}
        <div className="space-y-4">
          <h3 className="text-xs font-black uppercase text-black/60 tracking-widest flex items-center gap-2 border-b border-black pb-2">
            <UserPlus size={14} /> Enrôler un chauffeur
          </h3>

          <form onSubmit={handleSubmit} className="bg-black/5 p-4 border border-black space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-black/60 uppercase">Nom Complet du Conducteur</label>
              <div className="relative">
                <span className="absolute left-2.5 top-2.5 text-black/40"><User size={14} /></span>
                <input 
                  type="text"
                  required
                  placeholder="Ex: Kasongo Mutombo"
                  value={formData.nom_complet}
                  onChange={e => setFormData({...formData, nom_complet: e.target.value})}
                  className="w-full bg-white border border-black p-2 pl-9 text-xs font-bold text-black focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-black/60 uppercase">Téléphone de Service</label>
              <div className="relative">
                <span className="absolute left-2.5 top-2.5 text-black/40"><Phone size={14} /></span>
                <input 
                  type="tel"
                  required
                  placeholder="+243..."
                  value={formData.telephone}
                  onChange={e => setFormData({...formData, telephone: e.target.value})}
                  className="w-full bg-white border border-black p-2 pl-9 text-xs font-bold text-black focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-black/60 uppercase">Numéro de Permis National</label>
              <div className="relative">
                <span className="absolute left-2.5 top-2.5 text-black/40"><Shield size={14} /></span>
                <input 
                  type="text"
                  placeholder="CH-#####-AM"
                  value={formData.numero_permis}
                  onChange={e => setFormData({...formData, numero_permis: e.target.value})}
                  className="w-full bg-white border border-black p-2 pl-9 text-xs font-bold text-black focus:outline-none"
                />
              </div>
            </div>

            <button type="submit" className="w-full bg-[#1B8B9C] text-white font-black text-xs uppercase py-2.5 tracking-wider hover:opacity-90 transition-opacity cursor-pointer">
              Inscrire à la Flotte locale
            </button>
          </form>
        </div>

        {/* LISTE DES CHAUFFEURS */}
        <div className="space-y-4 lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase text-black/60 tracking-widest flex items-center gap-2 border-b border-black pb-2">
              <Layers size={14} /> Effectif en service ({chauffeurs.length})
            </h3>
            
            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
              {chauffeurs.map(c => (
                <div 
                  key={c.id} 
                  onClick={() => inspecterChauffeur(c)}
                  className={`p-3 border text-left cursor-pointer transition-all flex items-center justify-between ${
                    selectedChauffeur?.id === c.id ? 'bg-black text-white border-black' : 'bg-white border-black/10 hover:border-black text-black'
                  }`}
                >
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-tight">{c.nom_complet}</h4>
                    <p className={`text-[10px] ${selectedChauffeur?.id === c.id ? 'text-white/60' : 'text-black/50'}`}>Permis: {c.numero_permis || 'Non spécifié'}</p>
                  </div>
                  <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 border ${
                    c.statut === 'disponible' 
                      ? 'border-[#1B8B9C]/30 bg-[#1B8B9C]/5 text-[#1B8B9C]' 
                      : 'border-yellow-600/30 bg-yellow-50 text-yellow-700'
                  }`}>
                    {c.statut}
                  </span>
                </div>
              ))}
              {chauffeurs.length === 0 && (
                <p className="text-xs italic text-black/40">Aucun chauffeur enregistré pour cette gare.</p>
              )}
            </div>
          </div>

          {/* INSPECTION EN TEMPS RÉEL */}
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase text-black/60 tracking-widest flex items-center gap-2 border-b border-black pb-2">
              <History size={14} /> Inspection Activité
            </h3>

            {selectedChauffeur ? (
              <div className="border border-black p-4 space-y-4 bg-white text-black">
                <div>
                  <span className="text-[9px] text-black/40 block font-mono">ID UNIQUE: {selectedChauffeur.id.substring(0,8)}</span>
                  <h4 className="text-sm font-black uppercase text-black">{selectedChauffeur.nom_complet}</h4>
                  <p className="text-xs font-mono text-black/70">{selectedChauffeur.telephone}</p>
                </div>

                <div className="border-t border-black/10 pt-3 space-y-2">
                  <span className="text-[10px] font-black uppercase text-black/40 tracking-wider block">Statut Logistique</span>
                  {detailsEtat ? (
                    <div className="space-y-2">
                      {/* 🏠 Agence administrative d'attachement */}
                      <div className="p-2 border border-black/10 bg-black/[0.02] flex items-center justify-between">
                        <span className="text-xs flex items-center gap-1.5"><Home size={12}/> Attachement :</span>
                        <span className="text-xs font-bold uppercase text-black/60">
                          {detailsEtat.nom_agence_attachement}
                        </span>
                      </div>

                      {/* 📍 Position Géographique Actuelle (En temps réel) */}
                      <div className="p-2 border border-black p-2 bg-[#1B8B9C]/5 flex items-center justify-between">
                        <span className="text-xs flex items-center gap-1.5 font-bold text-[#1B8B9C]"><MapPin size={12}/> Position Actuelle :</span>
                        <span className="text-xs font-black uppercase text-[#1B8B9C]">
                          {detailsEtat.nom_agence_actuelle}
                        </span>
                      </div>

                      {/* Mission active */}
                      <div className="p-2 border border-black/10 bg-black/[0.02] flex items-center justify-between">
                        <span className="text-xs flex items-center gap-1.5"><Bus size={12}/> Mission Active :</span>
                        <span className="text-xs font-bold uppercase text-black">
                          {detailsEtat.en_voyage ? `OUI (Bus ${detailsEtat.numero_plaque_actuel})` : "AUCUNE — Au dépôt"}
                        </span>
                      </div>
                      
                      {/* Compteur d'historique */}
                      <div className="p-2 border border-black/10 bg-black/[0.02] flex items-center justify-between">
                        <span className="text-xs flex items-center gap-1.5"><FileText size={12}/> Voyages validés :</span>
                        <span className="text-xs font-mono font-bold text-[#1B8B9C]">{detailsEtat.historique_voyages_clos_count} terminés</span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-[11px] text-black/40 italic">Analyse des archives en cours...</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="border border-dashed border-black/20 p-6 text-center text-xs text-black/40 italic">
                Sélectionnez un chauffeur pour interroger sa position et son historique de route.
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default GestionPersonnel;