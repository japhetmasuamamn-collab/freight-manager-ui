import React, { useState } from 'react';
import axios from 'axios';
import { Lock, User } from 'lucide-react';
// 1. Importation du logo depuis tes assets
import logoCompany from '../../assets/Artlifesystem.jpeg'; 

const Login = ({ onLoginSuccess }) => {
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/login`, form);
      localStorage.setItem('auth_session', JSON.stringify(res.data));
      onLoginSuccess(res.data);
    } catch (err) {
      alert("Accès refusé - Vérifiez vos identifiants");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-[#25B4C7] via-[#4FD0DD] to-[#1B8B9C] p-4 font-sans">
      
      <div className="w-full max-w-[850px] flex flex-col md:flex-row bg-white rounded-lg shadow-2xl overflow-hidden min-h-[500px]">

        {/* Section Infos (Gauche) */}
        <div className="w-full md:w-5/12 bg-[#1B8B9C] flex flex-col justify-between p-8 md:p-10 text-white">
          <div>
            <h1 className="text-3xl font-black uppercase tracking-wider text-white">
              Classic Coach
            </h1>
            <p className="mt-1 text-[#4FD0DD] text-xs font-semibold tracking-widest uppercase">
              Freight Control System
            </p>
          </div>

          <div className="mt-8 space-y-4 text-sm text-white/90">
            <div className="flex items-start gap-3">
              <span className="text-[#4FD0DD] font-bold">•</span>
              <p className="leading-tight">Suivi des colis en temps réel</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-[#4FD0DD] font-bold">•</span>
              <p className="leading-tight">Gestion des trajets et bus</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-[#4FD0DD] font-bold">•</span>
              <p className="leading-tight">Sécurisation des opérations</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-[#4FD0DD] font-bold">•</span>
              <p className="leading-tight">Optimisation des systèmes</p>
            </div>
          </div>

          <div className="mt-8 md:mt-0 text-[10px] text-white/50 tracking-wider uppercase">
            Internal Platform v1.0
          </div>
        </div>

        {/* Section Formulaire (Droite) */}
        <div className="w-full md:w-7/12 flex flex-col justify-center p-8 md:p-12 bg-white">
          
          {/* En-tête avec l'intégration du Logo */}
          {/* Conteneur centré et agrandi */}
          {/* Logo sans boîte, plus grand et parfaitement centré au milieu */}
          <div className="mb-6 flex justify-center w-full">
            <img 
              src={logoCompany} 
              alt="Classic Coach Logo" 
              className="h-24 md:h-32 w-auto object-contain"
            />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 w-full">

            <div className="relative">
              <User className="absolute left-4 top-3.5 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Nom d'utilisateur"
                className="w-full bg-gray-50 text-gray-800 placeholder-gray-400 rounded-md p-3.5 pl-12 border border-gray-200 
                           focus:border-[#1B8B9C] focus:bg-white focus:ring-1 focus:ring-[#1B8B9C] outline-none transition-all text-sm"
                onChange={e => setForm({...form, username: e.target.value})}
                required
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-3.5 text-gray-400" size={18} />
              <input
                type="password"
                placeholder="Mot de passe"
                className="w-full bg-gray-50 text-gray-800 placeholder-gray-400 rounded-md p-3.5 pl-12 border border-gray-200 
                           focus:border-[#1B8B9C] focus:bg-white focus:ring-1 focus:ring-[#1B8B9C] outline-none transition-all text-sm"
                onChange={e => setForm({...form, password: e.target.value})}
                required
              />
            </div>

            <button className="w-full bg-[#25B4C7] hover:bg-[#1B8B9C] text-white p-3.5 rounded-md font-semibold text-sm tracking-wide
                               active:scale-[0.99] transition-all shadow-sm mt-2">
              {loading ? "Vérification..." : "Authentification"}
            </button>

            <div className="text-center mt-6">
              <span className="text-xs text-gray-400 border-t border-gray-100 pt-4 block w-full">
                Espace sécurisé • Classic Coach Logistics
              </span>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
