import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';

const ConfigurationMagasin = () => {
  // --- ÉTATS GLOBAUX ---
  const [agences, setAgences] = useState([]);
  const [selectedAgenceId, setSelectedAgenceId] = useState('');
  
  const [zones, setZones] = useState([]);
  const [selectedZoneId, setSelectedZoneId] = useState('');
  
  const [racks, setRacks] = useState([]);
  const [selectedRackId, setSelectedRackId] = useState('');
  const [emplacements, setEmplacements] = useState([]);

  // --- ÉTATS FORMULAIRES ---
  const [nomZone, setNomZone] = useState('');
  const [descZone, setDescZone] = useState('');
  
  const [nomRack, setNomRack] = useState('');
  const [nbSections, setNbSections] = useState(1);
  const [hauteurLettre, setHauteurLettre] = useState('A');

  // --- ÉTATS UI / FEEDBACK / INTERACTION ---
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [emplacementSelectionne, setEmplacementSelectionne] = useState(null);
  
  const [colisDeLEmplacement, setColisDeLEmplacement] = useState([]);
  const [loadingContenu, setLoadingContenu] = useState(false);
  // File d'attente des éléments à imprimer
  const [itemsToPrint, setItemsToPrint] = useState([]);

  const API_BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => { fetchAgences(); }, []);

  useEffect(() => {
    if (selectedAgenceId) {
      fetchZones(selectedAgenceId);
      resetZoneAndBelow();
    }
  }, [selectedAgenceId]);

  useEffect(() => {
    if (selectedZoneId) {
      fetchRacks(selectedZoneId);
      resetRackAndBelow();
    }
  }, [selectedZoneId]);

  useEffect(() => {
    if (selectedRackId) {
      fetchEmplacements(selectedRackId);
    } else {
      setEmplacements([]);
    }
    setEmplacementSelectionne(null);
  }, [selectedRackId]);

  // --- APPELS API ---
  const fetchAgences = async () => {
    try {
        const baseUrl = API_BASE_URL.endsWith('/api') ? API_BASE_URL.replace('/api', '') : API_BASE_URL;
        const res = await axios.get(`${baseUrl}/admin/agences-options`);
        setAgences(res.data);
    } catch (err) {
        showFeedback('error', 'Impossible de charger la liste des agences.');
    }
  };

  const fetchZones = async (agenceId) => {
    try {
      const baseUrl = API_BASE_URL.endsWith('/api') ? API_BASE_URL : `${API_BASE_URL}/api`;
      const res = await axios.get(`${baseUrl}/magasin/agences/${agenceId}/zones`);
      setZones(res.data);
    } catch (err) {
      showFeedback('error', 'Erreur lors de la récupération des zones.');
    }
  };

  const fetchRacks = async (zoneId) => {
    try {
      const baseUrl = API_BASE_URL.endsWith('/api') ? API_BASE_URL : `${API_BASE_URL}/api`;
      const res = await axios.get(`${baseUrl}/magasin/zones/${zoneId}/racks`);
      setRacks(res.data);
    } catch (err) {
      showFeedback('error', 'Erreur lors de la récupération des racks.');
    }
  };

  const fetchEmplacements = async (rackId) => {
    setLoading(true);
    try {
      const baseUrl = API_BASE_URL.endsWith('/api') ? API_BASE_URL : `${API_BASE_URL}/api`;
      const res = await axios.get(`${baseUrl}/magasin/racks/${rackId}/emplacements`);
      setEmplacements(res.data);
    } catch (err) {
      showFeedback('error', 'Erreur lors du chargement cellulaire de la grille.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateZone = async (e) => {
    e.preventDefault();
    if (!selectedAgenceId || !nomZone) return;
    try {
      const baseUrl = API_BASE_URL.endsWith('/api') ? API_BASE_URL : `${API_BASE_URL}/api`;
      await axios.post(`${baseUrl}/magasin/agences/${selectedAgenceId}/zones`, { code_zone: nomZone, description: descZone });
      showFeedback('success', `Zone ${nomZone.toUpperCase()} créée avec succès.`);
      setNomZone(''); setDescZone(''); fetchZones(selectedAgenceId);
    } catch (err) {
      showFeedback('error', err.response?.data?.detail || 'Erreur création zone.');
    }
  };

  const handleCreateRack = async (e) => {
    e.preventDefault();
    if (!selectedZoneId || !nomRack) return;
    try {
      const baseUrl = API_BASE_URL.endsWith('/api') ? API_BASE_URL : `${API_BASE_URL}/api`;
      await axios.post(`${baseUrl}/magasin/zones/${selectedZoneId}/racks`, {
        code_rack: nomRack,
        nombre_sections: parseInt(nbSections, 10),
        hauteur_max_lettre: hauteurLettre.toUpperCase()
      });
      showFeedback('success', `Étagère ${nomRack.toUpperCase()} générée.`);
      setNomRack(''); setNbSections(1); setHauteurLettre('A'); fetchRacks(selectedZoneId);
    } catch (err) {
      showFeedback('error', err.response?.data?.detail || "Erreur génération infrastructure.");
    }
  };

  useEffect(() => {
    const fetchContenuEmplacement = async () => {
      if (!emplacementSelectionne) {
        setColisDeLEmplacement([]);
        return;
      }
      
      setLoadingContenu(true);
      try {
        const baseUrl = API_BASE_URL.endsWith('/api') ? API_BASE_URL : `${API_BASE_URL}/api`;
        const res = await axios.get(`${baseUrl}/magasin/emplacements/${emplacementSelectionne.id}/contenu`);
        setColisDeLEmplacement(res.data);
      } catch (err) {
        console.error("Erreur lors de la récupération des colis de l'emplacement", err);
        setColisDeLEmplacement([]);
      } finally {
        setLoadingContenu(false);
      }
    };

    fetchContenuEmplacement();
  }, [emplacementSelectionne]);

  // --- STRATÉGIES D'IMPRESSION ---
  const triggerPrint = (items) => {
    setItemsToPrint(items);
    setTimeout(() => {
      window.print();
    }, 300);
  };

  const imprimerUnique = (cellule) => {
    triggerPrint([cellule]);
  };

  const imprimerSection = (sectionIndex) => {
    const cellulesSection = emplacements.filter(emp => emp.section_index === sectionIndex);
    triggerPrint(cellulesSection);
  };

  const imprimerRackComplet = () => {
    triggerPrint(emplacements);
  };

  // --- RESTRUCTURATION GRILLE ---
  const reresenterGrilleVisuelle = () => {
    const grille = {};
    const niveaux = new Set();
    const sections = new Set();

    emplacements.forEach(emp => {
      niveaux.add(emp.niveau_index);
      sections.add(emp.section_index);
      if (!grille[emp.niveau_index]) grille[emp.niveau_index] = {};
      grille[emp.niveau_index][emp.section_index] = emp;
    });

    const listeNiveauxTries = Array.from(niveaux).sort().reverse();
    const listeSectionsTriees = Array.from(sections).sort();
    return { grille, listeNiveauxTries, listeSectionsTriees };
  };

  const showFeedback = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const resetZoneAndBelow = () => { setZones([]); setSelectedZoneId(''); resetRackAndBelow(); };
  const resetRackAndBelow = () => { setRacks([]); setSelectedRackId(''); setEmplacements([]); setEmplacementSelectionne(null); };

  const { grille, listeNiveauxTries, listeSectionsTriees } = reresenterGrilleVisuelle();

  // Style standard partagé pour les contours simples des inputs/selects
  const inputStyle = {
    width: '100%',
    padding: '8px 12px',
    borderRadius: '4px',
    border: '1px solid #000000',
    boxSizing: 'border-box',
    outline: 'none',
    backgroundColor: 'transparent'
  };

  return (
    <div style={{ padding: '24px', fontFamily: 'Arial, sans-serif', minHeight: '100vh' }}>
      
      {/* 🧾 STYLE INTERNE INJECTÉ POUR LA GESTION DE L'IMPRESSION */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-capture-area, #print-capture-area * {
            visibility: visible;
          }
          #print-capture-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            display: grid !important;
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 12px !important;
            background: white;
          }
          .coupon-ticket {
            border: 1px dashed #000 !important;
            padding: 12px !important;
            display: flex !important;
            flex-direction: row-reverse !important;
            align-items: center !important;
            justify-content: space-between !important;
            page-break-inside: avoid;
            height: 90px !important;
            background: white !important;
          }
          .coupon-text h3 {
            font-size: 18px !important;
            margin: 0 !important;
            font-family: 'Courier New', Courier, monospace !important;
            font-weight: bold !important;
          }
          .coupon-text p {
            font-size: 10px !important;
            margin: 4px 0 0 0 !important;
            color: #333 !important;
          }
        }
      `}</style>

      {/* ZONE D'IMPRESSION CACHÉE SUR L'ÉCRAN */}
      <div id="print-capture-area" style={{ display: 'none' }}>
        {itemsToPrint.map((item, index) => (
          <div key={index} className="coupon-ticket">
            <div style={{ marginLeft: '10px' }}>
              <QRCodeSVG value={item.code_emplacement} size={65} level="M" />
            </div>
            <div className="coupon-text" style={{ textAlign: 'left' }}>
              <h3>{item.code_emplacement}</h3>
              <p>Classic Coach Transit<br />Section: {item.section_index} · Niveau: {item.niveau_index}</p>
            </div>
          </div>
        ))}
      </div>

      {/* HEADER */}
      <div style={{ marginBottom: '24px', borderBottom: '1px solid #cbd5e1', paddingBottom: '12px' }}>
        <h1 style={{ color: '#1e293b', fontSize: '24px', fontWeight: 'bold' }}>Configuration Infrastructures Magasins</h1>
        <p style={{ color: '#64748b', fontSize: '14px' }}>Cartographiez les zones et étagères de stockage pour chaque agence Classic Coach.</p>
      </div>

      {/* ALERT FEEDBACK */}
      {message.text && (
        <div style={{
          padding: '12px 16px', borderRadius: '4px', marginBottom: '16px', fontWeight: '500', fontSize: '14px',
          backgroundColor: message.type === 'success' ? '#bbf7d0' : '#fecaca',
          color: message.type === 'success' ? '#15803d' : '#b91c1c',
          border: `1px solid ${message.type === 'success' ? '#86efac' : '#fca5a5'}`
        }}>
          {message.text}
        </div>
      )}

      {/* SÉLECTION DE L'AGENCE */}
      <div style={{ marginBottom: '24px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#475569', fontSize: '14px' }}>Sélectionner une agence de transit :</label>
        <select 
          value={selectedAgenceId} 
          onChange={(e) => setSelectedAgenceId(e.target.value)}
          style={inputStyle}
        >
          <option value="">-- Choisissez une agence --</option>
          {agences.map(ag => <option key={ag.id} value={ag.id}>{ag.nom_agence || ag.ville}</option>)}
        </select>
      </div>

      {selectedAgenceId && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start' }}>
          
          {/* COLONNE GAUCHE */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* PANNEAU 1 : FORMULAIRE ZONE */}
            <div>
              <h2 style={{ fontSize: '16px', fontWeight: 'bold', color: '#1e293b', marginBottom: '16px' }}>1. Configurer une Nouvelle Zone / Allée</h2>
              <form onSubmit={handleCreateZone}>
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#64748b' }}>Nom/Code de la zone *</label>
                  <input type="text" value={nomZone} onChange={(e) => setNomZone(e.target.value)} placeholder="Ex: ZONE-A, ALLÉE-SUD" required
                    style={inputStyle} />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#64748b' }}>Description libre</label>
                  <textarea value={descZone} onChange={(e) => setDescZone(e.target.value)} placeholder="Ex: Réservé aux colis lourds" rows="2"
                    style={inputStyle} />
                </div>
                <button type="submit" style={{ backgroundColor: '#2563eb', color: '#fff', padding: '10px 16px', border: 'none', borderRadius: '4px', fontWeight: '500', cursor: 'pointer', width: '100%' }}>
                  Ajouter la Zone
                </button>
              </form>
            </div>

            {/* PANNEAU 2 : FORMULAIRE RACK */}
            <div>
              <h2 style={{ fontSize: '16px', fontWeight: 'bold', color: '#1e293b', marginBottom: '12px' }}>2. Installer une Étagère (Rack) intelligent</h2>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#64748b' }}>Choisir la zone d'implantation :</label>
                <select value={selectedZoneId} onChange={(e) => setSelectedZoneId(e.target.value)} style={inputStyle}>
                  <option value="">-- Sélectionner une zone --</option>
                  {zones.map(z => <option key={z.id} value={z.id}>{z.code_zone}</option>)}
                </select>
              </div>

              {selectedZoneId && (
                <form onSubmit={handleCreateRack}>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#64748b' }}>Code de l'Étagère *</label>
                    <input type="text" value={nomRack} onChange={(e) => setNomRack(e.target.value)} placeholder="Ex: AA, RACK-05" required
                      style={inputStyle} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#64748b' }}>Nombre de Sections *</label>
                      <input type="number" min="1" max="20" value={nbSections} onChange={(e) => setNbSections(e.target.value)} required
                        style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#64748b' }}>Niveau Max Vertical (A-Z) *</label>
                      <select value={hauteurLettre} onChange={(e) => setHauteurLettre(e.target.value)} style={inputStyle}>
                        {["A","B","C","D","E","F","G","H","I","J"].map(l => <option key={l} value={l}>Hauteur {l}</option>)}
                      </select>
                    </div>
                  </div>
                  <button type="submit" style={{ backgroundColor: '#10b981', color: '#fff', padding: '10px 16px', border: 'none', borderRadius: '4px', fontWeight: '500', cursor: 'pointer', width: '100%' }}>
                    Générer l'Infrastructure Cellulaire
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* COLONNE DROITE : VISUALISATION */}
          <div style={{ minHeight: '460px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>3. Grille d'Étagères</h2>
              {emplacements.length > 0 && (
                <button 
                  onClick={imprimerRackComplet}
                  style={{ backgroundColor: '#e2e8f0', color: '#334155', padding: '6px 12px', border: 'none', borderRadius: '4px', fontSize: '11px', fontWeight: '600', cursor: 'pointer' }}
                >
                  🖨️ Tout le Rack ({emplacements.length})
                </button>
              )}
            </div>
            
            {selectedZoneId ? (
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#64748b' }}>Sélectionner un Rack :</label>
                <select value={selectedRackId} onChange={(e) => setSelectedRackId(e.target.value)} style={inputStyle}>
                  <option value="">-- Choisissez un Rack --</option>
                  {racks.map(r => <option key={r.id} value={r.id}>{r.code_rack} (Max: {r.hauteur_max_lettre})</option>)}
                </select>
              </div>
            ) : (
              <p style={{ color: '#94a3b8', fontSize: '14px', textAlign: 'center', marginTop: '40px' }}>Sélectionnez une zone pour lister ses étagères.</p>
            )}

            {loading ? (
              <p style={{ textAlign: 'center', color: '#64748b', fontSize: '14px' }}>Chargement cellulaire de la grille...</p>
            ) : selectedRackId && emplacements.length > 0 ? (
              <div>
                <div style={{ overflowX: 'auto', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px', marginBottom: '20px' }}>
                  <div style={{ display: 'inline-block', minWidth: '100%' }}>
                    
                    {/* ENTÊTE SECTIONS */}
                    <div style={{ display: 'flex', marginBottom: '6px', alignItems: 'center' }}>
                      <div style={{ width: '40px', minWidth: '40px' }}></div>
                      {listeSectionsTriees.map(sec => (
                        <div key={sec} style={{ flex: '1', minWidth: '75px', textAlign: 'center' }}>
                          <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#64748b' }}>Sec. {sec}</div>
                          <button 
                            onClick={() => imprimerSection(sec)}
                            title="Imprimer cette section uniquement"
                            style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: '10px', cursor: 'pointer', padding: '2px' }}
                          >
                            🖨️ col
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* LIGNES DES NIVEAUX VERTICAUX */}
                    {listeNiveauxTries.map(niv => (
                      <div key={niv} style={{ display: 'flex', marginBottom: '6px', alignItems: 'center' }}>
                        <div style={{ width: '40px', minWidth: '40px', fontSize: '12px', fontWeight: 'bold', color: '#475569', textAlign: 'center' }}>
                          Niv {niv}
                        </div>
                        
                        {/* CELLULES */}
                        {listeSectionsTriees.map(sec => {
                          const cell = grille[niv]?.[sec];
                          if (!cell) return <div key={sec} style={{ flex: '1', minWidth: '75px' }}></div>;
                          
                          const estAuSol = niv === 'A';
                          const estSelectionne = emplacementSelectionne?.id === cell.id;
                          
                          return (
                            <div 
                              key={sec} 
                              onClick={() => setEmplacementSelectionne(cell)}
                              style={{
                                flex: '1', minWidth: '75px', margin: '0 3px', padding: '10px 4px', borderRadius: '4px',
                                textAlign: 'center', fontSize: '11px', fontWeight: '600', cursor: 'pointer',
                                backgroundColor: cell.statut === 'disponible' ? (estAuSol ? '#dbeafe' : '#f1f5f9') : '#fee2e2',
                                color: cell.statut === 'disponible' ? (estAuSol ? '#1e40af' : '#475569') : '#991b1b',
                                border: estSelectionne ? '2px solid #2563eb' : `1px solid ${cell.statut === 'disponible' ? (estAuSol ? '#bfdbfe' : '#e2e8f0') : '#fca5a5'}`,
                                transform: estSelectionne ? 'scale(1.02)' : 'none',
                                transition: 'all 0.15s ease'
                              }}
                            >
                              <span style={{ display: 'block', fontSize: '10px', opacity: 0.8 }}>{niv}-{sec}</span>
                              <span style={{ fontSize: '9px', fontWeight: 'normal', color: '#94a3b8' }}>{cell.poids_max_kg}kg</span>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>

                {/* PANNEAU : ACTION IMPRESSION UNIQUE ET CONTENU DE LA CASE */}
                {emplacementSelectionne && (
                  <div style={{ 
                    padding: '16px', borderRadius: '4px', 
                    border: '1px dashed #000000', display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '12px'
                  }}>
                    
                    {/* En-tête de l'emplacement */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
                      <div style={{ flex: 1 }}>
                        <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#2563eb', textTransform: 'uppercase' }}>📍 Emplacement Actif</span>
                        <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1e293b', margin: '2px 0' }}>{emplacementSelectionne.code_emplacement}</h3>
                        <p style={{ color: '#64748b', fontSize: '12px', margin: '0' }}>
                          Section {emplacementSelectionne.section_index} · Niveau {emplacementSelectionne.niveau_index} · Max {emplacementSelectionne.poids_max_kg}kg
                        </p>
                      </div>
                      
                      {/* QR Code */}
                      <div style={{ padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff' }}>
                        <QRCodeSVG value={emplacementSelectionne.code_emplacement} size={70} level="H" />
                      </div>
                    </div>

                    {/* NOUVEAU : LISTE DES COLIS PRÉSENTS DANS CETTE CASE */}
                    <div style={{ borderTop: '1px solid #cbd5e1', paddingTop: '12px' }}>
                      <h4 style={{ fontSize: '13px', fontWeight: 'bold', color: '#1e293b', marginBottom: '8px' }}>
                        📦 Marchandises en dépôt ({colisDeLEmplacement.length})
                      </h4>
                      
                      {loadingContenu ? (
                        <p style={{ fontSize: '12px', color: '#64748b' }}>Inventaire en cours...</p>
                      ) : colisDeLEmplacement.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {colisDeLEmplacement.map((colis) => (
                            <div 
                              key={colis.id} 
                              style={{ 
                                padding: '8px', 
                                border: '1px solid #000000', 
                                borderRadius: '4px', 
                                fontSize: '12px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                            >
                              <div>
                                <strong style={{ color: '#1e293b' }}>Code Pièce: {colis.sub_tracking_code}</strong>
                                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                  Colis Global : <span style={{ fontFamily: 'monospace' }}>{colis.tracking_code_global}</span>
                                </div>
                              </div>
                              <div style={{ textAlign: 'right' }}>
                                <span style={{ fontWeight: 'bold' }}>{colis.poids_kg} kg</span>
                                <div style={{ fontSize: '10px', color: '#10b981' }}>{colis.statut_item}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p style={{ fontSize: '12px', color: '#94a3b8', fontStyle: 'italic', margin: 0 }}>
                          Aucun colis n'est actuellement affecté à cette cellule. (Case vide)
                        </p>
                      )}
                    </div>

                    {/* Bouton d'impression en bas */}
                    <button 
                      onClick={() => imprimerUnique(emplacementSelectionne)}
                      style={{ backgroundColor: '#1e293b', color: '#fff', padding: '8px 12px', border: 'none', borderRadius: '4px', fontSize: '12px', fontWeight: '500', cursor: 'pointer', width: '100%', marginTop: '4px' }}
                    >
                      🖨️ Imprimer le Coupon d'Emplacement
                    </button>
                    
                  </div>
                )}
              </div>
            ) : selectedRackId ? (
              <p style={{ color: '#94a3b8', fontSize: '14px', textAlign: 'center' }}>Aucune case générée pour ce rack.</p>
            ) : (
              <p style={{ color: '#94a3b8', fontSize: '14px', textAlign: 'center', marginTop: '40px' }}>Sélectionnez une étagère pour afficher sa structure.</p>
            )}
          </div>

        </div>
      )}
    </div>
  );
};

export default ConfigurationMagasin;