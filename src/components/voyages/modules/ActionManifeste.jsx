import React, { useState } from 'react';
import { Printer, ShieldAlert, FileCheck, Loader2, Eye } from 'lucide-react';

const ActionManifeste = ({ voyage, onActionComplete }) => {
  // Le voyage est scellé s'il n'est plus en attente ('en_preparation')
  const estScelle = voyage.statut !== 'en_preparation';
  const [loadingScelle, setLoadingScelle] = useState(false);

  const apiUrl = import.meta.env.VITE_API_URL || '';

  // 1. VOIR L'APERÇU (Ouvre le document sans modifier le statut en BD)
  // Dans ActionManifeste.jsx

  const ouvrirApercuBrouillon = () => {
    const apiUrl = import.meta.env.VITE_API_URL || '';
    window.open(`${apiUrl}/documents/manifeste-${voyage.id}/preview`, '_blank');
  };

  // 2. SCELLER LE VOYAGE (Action définitive)
  const scellerEtCloturer = async () => {
    const confirmer = window.confirm(
      "IMPORTANT : Cette action va SCELLER définitivement le manifeste. Plus aucun passager ou colis ne pourra être ajouté. Continuer ?"
    );
    if (!confirmer) return;

    setLoadingScelle(true);
    try {
      const res = await fetch(`${apiUrl}/agence-operations/voyages/${voyage.id}/sceller`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      });

      if (res.ok) {
        // Ouvrir le PDF officiel et finalisé
        window.open(`${apiUrl}/documents/manifeste-${voyage.id}.pdf`, '_blank');
        if (onActionComplete) onActionComplete();
      } else {
        const err = await res.json();
        alert(`Erreur logistique : ${err.detail || "Impossible de sceller le manifeste."}`);
      }
    } catch (err) {
      console.error("Erreur scellé manifeste:", err);
    } finally {
      setLoadingScelle(false);
    }
  };

  // 3. RE-IMPRIMER UN MANIFESTE DÉJÀ SCELLÉ
  const imprimerManifesteOfficiel = () => {
    window.open(`${apiUrl}/documents/manifeste-${voyage.id}.pdf`, '_blank');
  };

  return (
    <div className="pt-3 border-t border-black/10 flex flex-col gap-2">
      {/* Statut du Manifeste */}
      <div className="flex justify-between items-center mb-1">
        <span className="text-[10px] font-mono uppercase text-black/60">Fret & Passagers</span>
        <span className={`text-[9px] font-mono uppercase px-1.5 py-0.5 border font-bold ${
          estScelle 
            ? 'border-emerald-600 text-emerald-600 bg-emerald-50' 
            : 'border-amber-600 text-amber-600 bg-amber-50'
        }`}>
          {estScelle ? 'Manifeste Scellé' : 'Modifications Ouvertes'}
        </span>
      </div>

      {/* Mode : En cours de préparation (Boutons d'Aperçu + Scellé) */}
      {!estScelle ? (
        <div className="grid grid-cols-2 gap-2">
          {/* Bouton Aperçu */}
          <button 
            type="button"
            onClick={ouvrirApercuBrouillon}
            className="border border-black text-black hover:bg-black/5 text-[10px] font-black uppercase py-2 flex items-center justify-center gap-1.5 transition-all font-mono cursor-pointer"
          >
            <Eye size={12} />
            Aperçu
          </button>

          {/* Bouton Clôturer & Sceller */}
          <button 
            type="button"
            onClick={scellerEtCloturer}
            disabled={loadingScelle}
            className="bg-[#1B8B9C] text-white border border-[#1B8B9C] hover:bg-[#156E7B] text-[10px] font-black uppercase py-2 flex items-center justify-center gap-1.5 transition-all font-mono cursor-pointer disabled:opacity-50"
          >
            {loadingScelle ? (
              <Loader2 size={12} className="animate-spin" />
            ) : (
              <Printer size={12} />
            )}
            Sceller
          </button>
        </div>
      ) : (
        /* Mode : Déjà scellé (Bouton unique de réimpression) */
        <button 
          type="button"
          onClick={imprimerManifesteOfficiel}
          className="w-full border border-emerald-600 text-emerald-600 hover:bg-emerald-600 hover:text-white text-[10px] font-black uppercase py-2 flex items-center justify-center gap-2 transition-all font-mono cursor-pointer"
        >
          <FileCheck size={12} />
          Imprimer le Manifeste Officiel
        </button>
      )}

      {/* Message d'avertissement contextuel */}
      {!estScelle && (
        <p className="text-[9px] font-mono text-black/40 italic flex items-center gap-1 mt-0.5">
          <ShieldAlert size={10} className="text-amber-600 shrink-0" /> 
          Vérifiez l'aperçu avant d'ordonner le scellé de route.
        </p>
      )}
    </div>
  );
};

export default ActionManifeste;