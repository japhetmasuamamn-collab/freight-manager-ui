import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { UserPlus, Shield, Landmark, User } from 'lucide-react';

const AgentsManagement = () => {
  const [agents, setAgents] = useState([]);
  const [agences, setAgences] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    nom_complet: '',
    username: '',
    id_agence: '',
    role: 'agent_colis' // Rôle initial par défaut
  });

  const fetchData = async () => {
    try {
      const [resAgences, resAgents] = await Promise.all([
        axios.get(`${import.meta.env.VITE_API_URL}/admin/agences`),
        axios.get(`${import.meta.env.VITE_API_URL}/admin/agents`)
      ]);
      setAgences(resAgences.data);
      setAgents(resAgents.data);
      if (resAgences.data.length > 0) {
        setForm(prev => ({ ...prev, id_agence: resAgences.data[0].id }));
      }
    } catch (err) {
      console.error("Erreur lors du chargement des données", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/admin/agents`, form);
      alert("Agent créé avec succès ! Mot de passe par défaut : 123456");
      setForm({ ...form, nom_complet: '', username: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.detail || "Erreur lors de la création de l'agent");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-black">
      {/* Formulaire de Création */}
      <div className="bg-white/80 backdrop-blur-md p-6 rounded-3xl shadow-xl border border-white/40 h-fit">
        <div className="flex items-center gap-3 mb-4">
          <UserPlus className="text-[#1B8B9C]" size={20} />
          <h3 className="text-lg font-black uppercase tracking-tight">Ajouter un Agent</h3>
        </div>
        <p className="text-xs text-black/60 font-medium mb-4 uppercase">Le mot de passe initial sera automatiquement configuré sur "123456".</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-black/75">Nom Complet</label>
            <input 
              type="text" 
              required
              className="w-full bg-white/60 border border-black/10 rounded-xl p-3 text-sm focus:outline-none focus:border-[#1B8B9C] transition-all"
              placeholder="Ex: Patrick Lumumba"
              value={form.nom_complet}
              onChange={e => setForm({...form, nom_complet: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-black/75">Identifiant (Username)</label>
            <input 
              type="text" 
              required
              className="w-full bg-white/60 border border-black/10 rounded-xl p-3 text-sm focus:outline-none focus:border-[#1B8B9C] transition-all"
              placeholder="Ex: patrick243"
              value={form.username}
              onChange={e => setForm({...form, username: e.target.value.toLowerCase().replace(/\s+/g, '')})}
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-black/75">Agence d'Affectation</label>
            <select 
              className="w-full bg-white border border-black/10 rounded-xl p-3 text-sm focus:outline-none focus:border-[#1B8B9C] transition-all"
              value={form.id_agence}
              onChange={e => setForm({...form, id_agence: e.target.value})}
            >
              {agences.map(a => (
                <option key={a.id} value={a.id}>{a.nom_agence} ({a.ville})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-black/75">Rôle & Droits d'accès</label>
            <select 
              className="w-full bg-white border border-black/10 rounded-xl p-3 text-sm focus:outline-none focus:border-[#1B8B9C] transition-all"
              value={form.role}
              onChange={e => setForm({...form, role: e.target.value})}
            >
              <option value="agent_colis">Agent Colis & Fret</option>
              {/* Nouvelle Nomenclature mise en place ici */}
              <option value="chef_agence">Chef d'Agence (Planification + Billetterie)</option>
              <option value="agent_billetterie">Agent Billetterie (Vente Guichet)</option>
              <option value="agent">Agent de Terrain (Scanner Mobile Uniquement)</option>
              <option value="admin">Administrateur Général (Direction)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1B8B9C] text-white p-3.5 rounded-xl text-xs uppercase tracking-wider font-black shadow-md hover:bg-[#156E7B] transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? "Création en cours..." : "Enregistrer le compte"}
          </button>
        </form>
      </div>

      {/* Liste des comptes actifs */}
      <div className="lg:col-span-2 bg-white/40 backdrop-blur-sm p-6 rounded-3xl border border-white/20 shadow-xl">
        <h3 className="text-lg font-black uppercase tracking-tight text-white mb-4">Membres du Réseau Activés</h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/20 text-white/80 text-[10px] uppercase font-black tracking-widest">
                <th className="pb-3">Agent</th>
                <th className="pb-3">Username</th>
                <th className="pb-3">Agence</th>
                <th className="pb-3">Niveau d'Accréditation</th>
              </tr>
            </thead>
            <tbody className="text-sm font-semibold divide-y divide-white/10 text-slate-900">
              {agents.map(a => {
                const agenceAssociee = agences.find(ag => ag.id === a.id_agence);
                return (
                  <tr key={a.id} className="hover:bg-white/10 transition-colors">
                    <td className="py-3 flex items-center gap-2 font-bold text-white">
                      <div className="bg-white/80 p-2 rounded-lg text-[#1B8B9C]"><User size={14} /></div>
                      {a.nom_complet}
                    </td>
                    <td className="py-3 text-white/90 font-mono text-xs">{a.username}</td>
                    <td className="py-3 text-white/90">
                      <span className="inline-flex items-center gap-1 bg-white/20 px-2.5 py-1 rounded-md text-xs">
                        <Landmark size={12} /> {a.id_agence && agenceAssociee ? agenceAssociee.nom_agence : 'Non assigné'}
                      </span>
                    </td>
                    <td className="py-3">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider font-black ${
                        a.role === 'admin' ? 'bg-red-500 text-white' :
                        a.role === 'chef_agence' ? 'bg-purple-600 text-white' :
                        a.role === 'agent_billetterie' ? 'bg-amber-400 text-slate-900' :
                        a.role === 'agent_colis' ? 'bg-blue-500 text-white' : 'bg-slate-700 text-white'
                      }`}>
                        <Shield size={10} /> {a.role ? a.role.replace('_', ' ') : 'aucun'}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {agents.length === 0 && (
                <tr>
                  <td colSpan="4" className="py-6 text-center text-white/60 text-xs uppercase tracking-wide">Aucun compte agent configuré pour le moment.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AgentsManagement;