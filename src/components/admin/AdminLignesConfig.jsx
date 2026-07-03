import React, { useState, useEffect } from 'react';
import { MapPin, DollarSign, Save, RefreshCw } from 'lucide-react';
import axios from 'axios';

const AdminLignesConfig = () => {
  const [lignes, setLignes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingLigne, setEditingLigne] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });
  
  // Unique déclaration de l'état du formulaire
  const [tarifForm, setTarifForm] = useState({ prix_ticket_passager: '',  devise_ticket: 'FC' });

  const apiUrl = import.meta.env.VITE_API_URL || '';

  const chargerLignes = async () => {
    setLoading(true);
    try {
      // AJOUT D'UN CACHE-BUSTER (_t) POUR FORCER LE NAVIGATEUR À REPRENDRE LES DONNÉES DE LA BDD
      const res = await axios.get(`${apiUrl}/admin/lignes?_t=${new Date().getTime()}`);
      
      // INSPECTION VISUELLE : Ouvre ta console de navigateur (F12) pour voir ce que le serveur t'envoie
      console.log("DONNÉES REÇUES PAR LE FRONT :", res.data);
      
      setLignes(res.data);
    } catch (err) {
      console.error("Erreur de chargement des lignes:", err);
      showStatus("Impossible de charger les lignes logistiques.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    chargerLignes();
  }, []);

  const showStatus = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  const initEdition = (ligne) => {
    setEditingLigne(ligne.id);
    setTarifForm({
      prix_ticket_passager: ligne.prix_ticket_passager || '',
      devise_ticket: ligne.devise_ticket || 'FC'
    });
  };

  const handleSauvegarderTarif = async (idLigne) => {
    if (!tarifForm.prix_ticket_passager || parseFloat(tarifForm.prix_ticket_passager) < 0) return;

    try {
      const payload = {
        prix_ticket_passager: parseFloat(tarifForm.prix_ticket_passager),
        devise_ticket: String(tarifForm.devise_ticket).toUpperCase().trim()
      };

      await axios.patch(`${apiUrl}/admin/lignes/${idLigne}/tarif`, payload);

      showStatus("Tarification de la ligne enregistrée avec succès.", "success");
      setEditingLigne(null);
      
      // Petite temporisation de 300ms pour laisser à la BDD le temps de respirer avant le reload
      setTimeout(() => {
        chargerLignes();
      }, 300);
      
    } catch (err) {
      console.error("Erreur de configuration du prix:", err);
      showStatus(err.response?.data?.detail || "Erreur lors de la sauvegarde comptable.", "error");
    }
  };

  return (
    <div className="space-y-8 bg-transparent text-black antialiased font-mono">
      {/* HEADER */}
      <div className="flex justify-between items-center py-4 border-b border-black">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight m-0 text-black">Configuration des Trajets & Tarifs</h2>
          <p className="text-xs text-black uppercase tracking-widest opacity-70">Espace Administrateur — Gestion de la valeur des lignes</p>
        </div>
      </div>

      {message.text && (
        <div className="p-3 text-xs font-bold uppercase border border-black bg-transparent text-black">
          [{message.type.toUpperCase()}] {message.text}
        </div>
      )}

      {/* TABLEAU DES LIGNES */}
      <div className="border border-black bg-transparent overflow-hidden">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-transparent text-black uppercase text-[10px] tracking-wider border-b border-black">
              <th className="p-3 font-black border-r border-black">Identifiant Ligne</th>
              <th className="p-3 font-black border-r border-black">Axe Routier</th>
              <th className="p-3 font-black border-r border-black text-center">Tarif Actuel</th>
              <th className="p-3 font-black text-right">Actions Configuration</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black">
            {loading ? (
              <tr>
                <td colSpan="4" className="p-8 text-center font-bold text-black">
                  <RefreshCw size={16} className="animate-spin inline mr-2" /> Chargement du réseau logistique...
                </td>
              </tr>
            ) : lignes.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-8 text-center font-bold text-black">Aucune ligne créée pour le moment.</td>
              </tr>
            ) : (
              lignes.map((ligne) => (
                <tr key={ligne.id} className="hover:bg-black/5 transition-colors">
                  <td className="p-3 font-bold uppercase tracking-tight border-r border-black text-black">
                    LIGNE-{ligne.id.toString().substring(0, 8)}
                  </td>
                  <td className="p-3 text-black border-r border-black">
                    <div className="flex items-center gap-1">
                      <MapPin size={12} />
                      <span className="font-bold">
                        {ligne.id_agence_depart_nom || ligne.agence_depart?.nom_agence || "Gare Départ"} → {ligne.id_agence_destination_nom || ligne.agence_destination?.nom_agence || "Gare Arrivée"}
                      </span>
                    </div>
                  </td>
                  
                  {/* ZONE MUTABLE */}
                  <td className="p-3 text-center border-r border-black">
                    {editingLigne === ligne.id ? (
                      <div className="flex items-center justify-center gap-2 max-w-[200px] mx-auto">
                        <input
                          type="number"
                          value={tarifForm.prix_ticket_passager}
                          onChange={(e) => setTarifForm({ ...tarifForm, prix_ticket_passager: e.target.value })}
                          className="w-20 bg-transparent border border-black p-1 text-xs font-bold text-center text-black focus:outline-none"
                          placeholder="0.00"
                        />

                        <select
                          value={tarifForm.devise_ticket}
                          onChange={(e) => setTarifForm({ ...tarifForm,  devise_ticket: e.target.value })}
                          className="bg-transparent border border-black p-1 text-xs font-bold text-black focus:outline-none cursor-pointer"
                        >
                          <option value="FC" className="text-black bg-white font-mono">FC</option>
                          <option value="USD" className="text-black bg-white font-mono">USD</option>
                        </select>
                      </div>
                    ) : (
                      <span className="font-black px-2 py-1 border border-black text-black bg-transparent">
                        {ligne.prix_ticket_passager 
                          ? `${Number(ligne.prix_ticket_passager).toLocaleString('fr-FR')} ${ligne.devise_ticket || 'FC'}`
                          : "NON CONFIGURÉ"
                        }
                      </span>
                    )}
                  </td>

                  <td className="p-3 text-right">
                    {editingLigne === ligne.id ? (
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleSauvegarderTarif(ligne.id)}
                          className="border border-black text-black font-black uppercase text-[10px] px-2.5 py-1.5 hover:bg-black hover:text-white tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Save size={12} /> Enregistrer
                        </button>
                        <button
                          onClick={() => setEditingLigne(null)}
                          className="border border-black text-black font-black uppercase text-[10px] px-2.5 py-1.5 hover:bg-black hover:text-white tracking-wider cursor-pointer transition-colors"
                        >
                          Annuler
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => initEdition(ligne)}
                        className="border border-black text-black font-black uppercase text-[10px] px-2.5 py-1.5 hover:bg-black hover:text-white tracking-wider flex items-center gap-1 ml-auto cursor-pointer transition-colors"
                      >
                        <DollarSign size={12} /> Ajuster Prix
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminLignesConfig;