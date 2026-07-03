import React, { useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

const ActionPanne = ({ voyage, agenceId, onActionComplete }) => {
  const [declarerPanne, setDeclarerPanne] = useState(false);

  const declencherSecours = async () => {
    if (!window.confirm("Confirmer la panne en route ? Le bus actuel sera immobilisé.")) return;
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      const res = await fetch(`${apiUrl}/agence-operations/voyages/${voyage.id}/incident-panne?id_agence=${agenceId}`, {
        method: 'POST'
      });
      if (res.ok && onActionComplete) onActionComplete();
    } catch (err) { console.error(err); }
  };

  return (
    <div className="pt-2 border-t border-black/10">
      {!declarerPanne ? (
        <button 
          onClick={() => setDeclarerPanne(true)}
          className="w-full bg-red-50 hover:bg-red-100 border border-red-300 text-red-700 text-[10px] font-bold uppercase py-1 flex items-center justify-center gap-1.5 transition-all"
        >
          <AlertTriangle size={12} /> Signaler un incident / Panne
        </button>
      ) : (
        <div className="bg-red-50 border border-red-400 p-2 space-y-2">
          <p className="text-[10px] font-mono text-red-700 leading-tight">Le véhicule actuel sera marqué en panne.</p>
          <div className="flex gap-1.5">
            <button onClick={() => setDeclarerPanne(false)} className="w-1/2 border border-black text-xs py-1">Annuler</button>
            <button onClick={declencherSecours} className="w-1/2 bg-red-700 text-white font-bold text-[10px] uppercase py-1 flex items-center justify-center gap-1">
              <RefreshCw size={10}/> Confirmer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActionPanne;