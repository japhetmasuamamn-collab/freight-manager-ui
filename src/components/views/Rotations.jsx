import React, { useState, useEffect } from 'react';
import { Navigation, Calendar, Bus as BusIcon, User, ArrowRight, Play, CheckCircle, AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const Rotations = () => {
  // Données de base
  const [agences, setAgences] = useState([]);
  const [lignes, setLignes] = useState([]);
  const [busDisponibles, setBusDisponibles] = useState([]);
  const [voyages, setVoyages] = useState([]);

  // États de sélection (Simuler l'agence connectée/sélectionnée)
  const [selectedAgence, setSelectedAgence] = useState('');
  
  // Formulaire de planification
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [formData, setFormData] = useState({
    id_bus: '',
    id_chauffeur: '', 
    id_ligne: '',
    id_agence_depart: '',
    id_agence_destination: '',
    date_depart: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedAgence) {
      fetchDataPourAgence(selectedAgence);
      setFormData(prev => ({ ...prev, id_agence_depart: selectedAgence }));
    }
  }, [selectedAgence]);

  const fetchInitialData = async () => {
    try {
      const resAgences = await axios.get(`${import.meta.env.VITE_API_URL}/agences`);
      setAgences(resAgences.data);
      const resVoyages = await axios.get(`${import.meta.env.VITE_API_URL}/voyages`); 
      setVoyages(resVoyages.data || []);
    } catch (e) {
      console.error("Erreur d'initialisation", e);
    }
  };

  const fetchDataPourAgence = async (agenceId) => {
    try {
      const resLignes = await axios.get(`${import.meta.env.VITE_API_URL}/lignes/depart/${agenceId}`);
      setLignes(resLignes.data);

      const resBus = await axios.get(`${import.meta.env.VITE_API_URL}/bus/disponibles/${agenceId}`);
      setBusDisponibles(resBus.data);
    } catch (e) {
      console.error("Erreur lors du chargement des données locales", e);
    }
  };

  const handlePlanifier = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/voyages/planifier`, formData);
      setShowPlanModal(false);
      fetchInitialData(); 
      if (selectedAgence) fetchDataPourAgence(selectedAgence); 
    } catch (err) {
      setError(err.response?.data?.detail || "Une erreur est survenue lors de la planification.");
    } finally {
      setLoading(false);
    }
  };

  const handlePartir = async (voyageId) => {
    if (!window.confirm("Confirmer le départ réel du bus ? Les colis passeront 'En transit'.")) return;
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/voyages/${voyageId}/partir`);
      fetchInitialData();
    } catch (e) {
      alert(e.response?.data?.detail || "Erreur lors du départ.");
    }
  };

  const handleArriver = async (voyageId) => {
    if (!window.confirm("Confirmer l'arrivée au terminus ? Le bus sera libéré dans l'agence d'arrivée.")) return;
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/voyages/${voyageId}/arriver`);
      fetchInitialData();
      if (selectedAgence) fetchDataPourAgence(selectedAgence);
    } catch (e) {
      alert(e.response?.data?.detail || "Erreur lors de la clôture.");
    }
  };

  return (
    <div className="animate-in fade-in duration-300 space-y-6 p-2 text-zinc-900">
      
      {/* --- MODAL DE PLANIFICATION --- */}
      <AnimatePresence>
        {showPlanModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPlanModal(false)}
              className="absolute inset-0 bg-zinc-950/40 backdrop-blur-xs" 
            />
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              className="relative bg-white border border-zinc-200 p-6 max-w-md w-full text-left rounded-none shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3 mb-4">
                <h3 className="text-[10px] font-mono font-bold tracking-widest text-zinc-400 uppercase flex items-center gap-2">
                  <Navigation size={12} /> planifier_nouvelle_rotation
                </h3>
                <button onClick={() => setShowPlanModal(false)} className="text-zinc-400 hover:text-zinc-900">
                  <X size={14} />
                </button>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 font-mono text-[11px] uppercase flex items-start gap-2">
                  <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handlePlanifier} className="space-y-4 font-mono text-xs">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase">Ligne Logistique</label>
                  <select 
                    required
                    className="w-full bg-zinc-50 border border-zinc-200 p-2 rounded-none focus:outline-zinc-900"
                    onChange={(e) => setFormData({...formData, id_ligne: e.target.value})}
                  >
                    <option value="">-- Choisir une ligne --</option>
                    {lignes.map(l => (
                      <option key={l.id} value={l.id}>{l.nom_ligne} ({l.code_ligne})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase">Bus Disponible (Sur Site)</label>
                  <select 
                    required
                    className="w-full bg-zinc-50 border border-zinc-200 p-2 rounded-none focus:outline-zinc-900"
                    onChange={(e) => setFormData({...formData, id_bus: e.target.value})}
                  >
                    <option value="">-- Choisir un bus physique --</option>
                    {busDisponibles.map(b => (
                      <option key={b.id} value={b.id}>{b.numero_plaque} - {b.marque} ({b.capacite}kg)</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase">Terminus / Destination</label>
                  <select 
                    required
                    className="w-full bg-zinc-50 border border-zinc-200 p-2 rounded-none focus:outline-zinc-900"
                    onChange={(e) => setFormData({...formData, id_agence_destination: e.target.value})}
                  >
                    <option value="">-- Sélectionner l'agence cible --</option>
                    {agences.filter(a => a.id !== selectedAgence).map(a => (
                      <option key={a.id} value={a.id}>{a.ville} - {a.nom_agence}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase">Date & Heure de Départ</label>
                  <input 
                    type="datetime-local" 
                    required
                    className="w-full bg-zinc-50 border border-zinc-200 p-2 rounded-none focus:outline-zinc-900"
                    onChange={(e) => setFormData({...formData, date_depart: e.target.value})}
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full bg-zinc-900 text-white py-2.5 rounded-none font-bold text-xs uppercase tracking-wider hover:bg-black transition-colors disabled:opacity-50 mt-2"
                >
                  {loading ? "Initialisation..." : "Valider la rotation"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- HEADER CONTROLLER --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-zinc-200/80 pb-4 gap-4">
        <div className="space-y-0.5">
          <h2 className="text-[10px] font-mono font-bold tracking-widest text-zinc-400 uppercase">
            [flux] dispatch_center
          </h2>
          <p className="text-zinc-900 font-mono text-lg font-bold tracking-tight uppercase">
            Suivi des Rotations Flotte
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          <div className="flex items-center gap-2 border border-zinc-200 px-3 py-1.5 bg-zinc-50/50">
            <span className="text-[10px] font-bold text-zinc-400 uppercase">Poste de contrôle :</span>
            <select 
              value={selectedAgence} 
              onChange={(e) => setSelectedAgence(e.target.value)}
              className="bg-transparent border-none font-bold uppercase focus:outline-none text-zinc-900"
            >
              <option value="">Sélectionner une agence...</option>
              {agences.map(a => (
                <option key={a.id} value={a.id}>{a.ville} ({a.nom_agence})</option>
              ))}
            </select>
          </div>

          <button 
            disabled={!selectedAgence}
            onClick={() => {
              setError('');
              setShowPlanModal(true);
            }}
            className="bg-transparent text-zinc-900 border border-zinc-300 hover:border-zinc-900 px-3 py-1.5 rounded-none font-bold text-[11px] uppercase tracking-wider flex items-center gap-2 transition-colors disabled:opacity-40 disabled:pointer-events-none"
          >
            <Navigation size={12} className="text-zinc-400" /> Initialiser une rotation
          </button>
        </div>
      </div>

      {/* --- REQUÊTE SELECTION AGENCE --- */}
      {!selectedAgence && (
        <div className="p-8 border border-dashed border-zinc-200 text-center font-mono text-xs text-zinc-400 uppercase tracking-wider">
          // Spécifier un poste de contrôle pour surveiller les départs et arrivées
        </div>
      )}

      {/* --- TABLEAU DES ROTATIONS --- */}
      {selectedAgence && (
        <div className="divide-y divide-zinc-200/60 border-b border-zinc-200/60">
          {voyages.length === 0 ? (
            <p className="py-6 text-center font-mono text-xs text-zinc-400">// Aucun mouvement de flotte sur ce noeud</p>
          ) : (
            voyages.map((v) => (
              <div 
                key={v.id} 
                className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors hover:bg-zinc-50/50 px-2"
              >
                <div className="flex items-start gap-4 min-w-[240px]">
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className={`h-1.5 w-1.5 rounded-full ${
                      v.statut === 'en_preparation' ? 'bg-amber-500 animate-pulse' :
                      v.statut === 'en_route' ? 'bg-blue-500 animate-pulse' : 'bg-zinc-300'
                    }`} />
                    <span className={`text-[9px] font-mono font-bold tracking-wider uppercase ${
                      v.statut === 'en_preparation' ? 'text-amber-600' :
                      v.statut === 'en_route' ? 'text-blue-600' : 'text-zinc-400'
                    }`}>
                      {v.statut.replace('_', ' ')}
                    </span>
                  </div>
                  
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs font-mono font-bold text-zinc-900 uppercase tracking-wide">
                        {v.ligne?.nom_ligne || "Ligne Transit"}
                      </h3>
                      <span className="text-[10px] font-mono text-zinc-400">[{v.ligne?.code_ligne || "SYS"}]</span>
                    </div>
                    <div className="flex items-center gap-3 text-zinc-500 font-mono text-[11px] mt-1">
                      <span className="flex items-center gap-1"><BusIcon size={11} /> {v.bus?.numero_plaque || "N/A"}</span>
                      {v.chauffeur && <span className="flex items-center gap-1"><User size={11} /> {v.chauffeur}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 max-w-md flex-1 font-mono text-xs text-zinc-600">
                  <div className="bg-zinc-100 px-2 py-0.5 border border-zinc-200 font-bold uppercase text-[10px] text-zinc-900">
                    {v.agence_depart?.ville || "Origin"}
                  </div>
                  <ArrowRight size={12} className="text-zinc-400 shrink-0" />
                  <div className="bg-zinc-900 px-2 py-0.5 text-white font-bold uppercase text-[10px]">
                    {v.agence_destination?.ville || "Terminus"}
                  </div>
                </div>

                <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-500 min-w-[150px]">
                  <Calendar size={12} className="text-zinc-400" />
                  <span>{new Date(v.date_depart).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</span>
                </div>

                <div className="flex items-center justify-end gap-3 shrink-0 min-w-[160px]">
                  {v.statut === "en_preparation" && (
                    <button 
                      onClick={() => handlePartir(v.id)}
                      className="bg-zinc-900 text-white border border-zinc-900 hover:bg-black px-2.5 py-1 rounded-none font-mono font-bold text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition-colors"
                    >
                      <Play size={10} fill="currentColor" /> Top Départ
                    </button>
                  )}

                  {v.statut === "en_route" && (
                    <button 
                      onClick={() => handleArriver(v.id)}
                      className="bg-transparent text-emerald-700 border border-emerald-300 hover:border-emerald-600 px-2.5 py-1 rounded-none font-mono font-bold text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition-colors"
                    >
                      <CheckCircle size={10} /> Clôturer
                    </button>
                  )}

                  {v.statut === "arrive" && (
                    <span className="text-[9px] font-mono text-zinc-400 border border-zinc-200/80 px-2 py-0.5 uppercase bg-zinc-50">
                      complet_archive
                    </span>
                  )}
                </div>

              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Rotations;