import React, { useState, useEffect } from 'react';

const ActionChauffeur = ({ voyage, agenceId, onActionComplete }) => {
  const [chauffeurs, setChauffeurs] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // 💡 ÉTAT LOCAL : Synchronisé sur id_vrai_chauffeur
  const [selectedChauffeurId, setSelectedChauffeurId] = useState(voyage.id_vrai_chauffeur || "");

  // Synchroniser l'état si le voyage change depuis le parent
  useEffect(() => {
    setSelectedChauffeurId(voyage.id_vrai_chauffeur || "");
  }, [voyage.id_vrai_chauffeur]);

  useEffect(() => {
    const fetchChauffeurs = async () => {
      if (!agenceId) return;
      try {
        const apiUrl = import.meta.env.VITE_API_URL || '';
        const res = await fetch(`${apiUrl}/agence-operations/chauffeurs-disponibles?id_agence=${agenceId}`);
        if (res.ok) {
          const data = await res.json();
          setChauffeurs(data);
        }
      } catch (err) { 
        console.error("Erreur récupération chauffeurs dispo:", err); 
      }
    };
    fetchChauffeurs();
  }, [agenceId]);

  const attribuerChauffeur = async (idChauffeur) => {
    // Sauvegarde de l'ancienne valeur avec id_vrai_chauffeur en cas de rollback
    const ancienneValeur = voyage.id_vrai_chauffeur || "";
    
    // Mise à jour visuelle immédiate (optimiste)
    setSelectedChauffeurId(idChauffeur);
    if (!idChauffeur) return; 

    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      
      const res = await fetch(`${apiUrl}/agence-operations/voyages/${voyage.id}/chauffeur?id_agence=${agenceId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_chauffeur: idChauffeur }) // Conserve le schéma attendu par ton Back
      });

      if (res.ok) {
        if (onActionComplete) onActionComplete();
      } else {
        const err = await res.json();
        setSelectedChauffeurId(ancienneValeur);
        alert(`Erreur logistique : ${err.detail || "Impossible d'assigner le chauffeur."}`);
      }
    } catch (err) { 
      console.error(err); 
      setSelectedChauffeurId(ancienneValeur);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2 pt-2 border-t border-black/10">
      <label className="text-[10px] font-mono uppercase text-black/60 block">Conducteur Affecté</label>
      <select 
        onChange={(e) => attribuerChauffeur(e.target.value)}
        value={selectedChauffeurId} 
        disabled={loading}
        className="w-full bg-white border border-black p-1.5 text-xs font-bold text-black focus:outline-none font-mono"
      >
        <option value="">-- Aucun chauffeur assigné --</option>

        {/* ⚡ SYNCHRONISATION PARFAITE : id_vrai_chauffeur est maintenant peuplé par l'API */}
        {voyage.id_vrai_chauffeur && (
          <option value={voyage.id_vrai_chauffeur}>
            {voyage.nom_chauffeur || "Chauffeur Actuel"} (Assigné)
          </option>
        )}

        {/* Filtrage pour éviter les doublons dans la liste déroulante */}
        {chauffeurs
          .filter(c => String(c.id) !== String(voyage.id_vrai_chauffeur))
          .map(c => (
            <option key={c.id} value={c.id}>
              {c.nom_complet} ({c.telephone})
            </option>
          ))
        }
      </select>
    </div>
  );
};

export default ActionChauffeur;