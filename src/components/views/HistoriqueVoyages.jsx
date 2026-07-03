import React, { useState, useEffect } from 'react';
import { 
  Folder, 
  Upload, 
  Download, 
  ArrowRight, 
  Search, 
  FileText, 
  Loader2 
} from 'lucide-react'; 

import ColisEmbarques from './ColisEmbarques';

const HistoriqueVoyages = ({ idAgence }) => {
    const [voyages, setVoyages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filtreFlux, setFiltreFlux] = useState('all'); 
    const [recherche, setRecherche] = useState('');

    const [selectedVoyage, setSelectedVoyage] = useState(null);
    const [isColisModalOpen, setIsColisModalOpen] = useState(false);

    useEffect(() => {
        if (idAgence) {
            chargerHistorique();
        }
    }, [idAgence, filtreFlux]);

    const chargerHistorique = async () => {
        setLoading(true);
        try {
            const API_URL = import.meta.env.VITE_API_URL;
            const response = await fetch(`${API_URL}/voyages/historique?id_agence=${idAgence}&flux=${filtreFlux}`);
            if (response.ok) {
                const data = await response.json();
                setVoyages(data);
            }
        } catch (error) {
            console.error("Erreur lors du chargement de l'historique:", error);
        } finally {
            setLoading(false);
        }
    };

    const gererImpressionManifeste = (e, voyage) => {
        e.stopPropagation(); 
        setSelectedVoyage(voyage);
        setIsColisModalOpen(true);
    };

    // 🔍 FILTRAGE INTELLIGENT (Dates, Noms, Bus, Lignes)
    const voyagesFiltrés = voyages.filter(v => {
        const terme = recherche.toLowerCase().trim();
        if (!terme) return true;

        // Extraction pour comparaison de dates résilientes
        const dateObjet = new Date(v.date_depart);
        const jour = dateObjet.getDate();
        const mois = dateObjet.getMonth() + 1;
        const annee = dateObjet.getFullYear();

        const formatCourt = `${jour}/${mois}`;                      // ex: "17/8"
        const formatLong = `${jour.toString().padStart(2, '0')}/${mois.toString().padStart(2, '0')}`; // ex: "17/08"
        const formatAnneeCourte = `${jour}/${mois}/${annee}`;
        const formatAnneeLongue = `${jour.toString().padStart(2, '0')}/${mois.toString().padStart(2, '0')}/${annee}`;

        // Match sur les champs textuels standard
        const matchTexte = 
            v.bus_plaque?.toLowerCase().includes(terme) ||
            v.bus_modele?.toLowerCase().includes(terme) ||
            v.nom_chauffeur?.toLowerCase().includes(terme) ||
            v.agence_depart?.toLowerCase().includes(terme) ||
            v.agence_destination?.toLowerCase().includes(terme);

        // Match sur les variantes de dates
        const matchDate = 
            formatCourt.includes(terme) || 
            formatLong.includes(terme) || 
            formatAnneeCourte.includes(terme) || 
            formatAnneeLongue.includes(terme);

        return matchTexte || matchDate;
    });

    return (
        <div style={styles.container}>
            {/* Injection d'un petit style global pour gérer le hover pur sur le bouton action-btn */}
            <style>{`
                .voyage-row .action-btn {
                    opacity: 0;
                    pointer-events: none;
                    transform: translateX(5px);
                }
                .voyage-row:hover .action-btn {
                    opacity: 1;
                    pointer-events: auto;
                    transform: translateX(0);
                }
            `}</style>

            {/* Header de l'interface */}
            <div style={styles.headerZone}>
                <div>
                    <h2 style={styles.mainTitle}>ARCHIVES & TRAÇABILITÉ DES VOYAGES</h2>
                    <p style={styles.subtitle}>Registre permanent de sécurité des flux de fret interurbains</p>
                </div>
                <div style={styles.searchBarZone}>
                    <div style={styles.searchWrapper}>
                        <Search size={14} style={styles.searchIcon} />
                        <input 
                            type="text" 
                            placeholder="Rechercher bus, chauffeur, date (17/8)..." 
                            value={recherche}
                            onChange={(e) => setRecherche(e.target.value)}
                            style={styles.searchInput}
                        />
                    </div>
                </div>
            </div>

            {/* Onglets de filtrage */}
            <div style={styles.tabBar}>
                <button 
                    onClick={() => setFiltreFlux('all')} 
                    style={{...styles.tab, ...(filtreFlux === 'all' ? styles.activeTab : {})}}
                >
                    <Folder size={14} />
                    Tous les flux
                </button>
                <button 
                    onClick={() => setFiltreFlux('depart')} 
                    style={{...styles.tab, ...(filtreFlux === 'depart' ? styles.activeTab : {})}}
                >
                    <Upload size={14} />
                    Départs de mon agence
                </button>
                <button 
                    onClick={() => setFiltreFlux('destination')} 
                    style={{...styles.tab, ...(filtreFlux === 'destination' ? styles.activeTab : {})}}
                >
                    <Download size={14} />
                    Arrivées dans mon agence
                </button>
            </div>

            {/* Tableau d'affichage */}
            <div style={styles.tableWrapper}>
                {loading ? (
                    <div style={styles.centerText}>
                        <Loader2 size={20} className="animate-spin" style={{ opacity: 0.7 }} />
                        <span>Récupération sécurisée du registre historique...</span>
                    </div>
                ) : voyagesFiltrés.length === 0 ? (
                    <p style={styles.centerText}>Aucun voyage enregistré dans l'historique pour ce filtre.</p>
                ) : (
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>Date Départ</th>
                                <th style={styles.th}>Bus & Matériel</th>
                                <th style={styles.th}>Trajet (Ligne)</th>
                                <th style={styles.th}>Équipage</th>
                                <th style={styles.th}>Fret Total</th>
                                <th style={styles.th}>Statut</th>
                                <th style={styles.th} style={{ ...styles.th, width: '120px', textAlign: 'right' }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {voyagesFiltrés.map((v) => (
                                <tr key={v.id} className="voyage-row" style={styles.tr}>
                                    <td style={styles.td}>
                                        <span style={styles.dateText}>{new Date(v.date_depart).toLocaleDateString('fr-FR')}</span>
                                    </td>
                                    <td style={styles.td}>
                                        <div style={styles.boldText}>{v.bus_plaque}</div>
                                        <div style={styles.subText}>{v.bus_modele}</div>
                                    </td>
                                    <td style={styles.td}>
                                        <div style={styles.routeText}>
                                            <span>{v.agence_depart}</span> 
                                            <ArrowRight size={12} style={{ opacity: 0.5 }} /> 
                                            <span>{v.agence_destination}</span>
                                        </div>
                                    </td>
                                    <td style={styles.td}>{v.nom_chauffeur}</td>
                                    <td style={styles.td}>
                                        <div style={styles.boldText}>{v.nombre_pieces} pièces</div>
                                        <div style={styles.weightBadge}>{v.poids_total} Kg</div>
                                    </td>
                                    <td style={styles.td}>
                                        <span style={{
                                            ...styles.statusBadge, 
                                            backgroundColor: v.statut === 'arrive' ? 'rgba(0, 0, 0, 0.04)' : 'rgba(239, 68, 68, 0.1)',
                                            color: v.statut === 'arrive' ? 'inherit' : '#ef4444',
                                            border: v.statut === 'arrive' ? '1px solid rgba(0,0,0,0.05)' : '1px solid rgba(239, 68, 68, 0.2)'
                                        }}>
                                            {v.statut === 'arrive' ? 'ARRIVÉ' : 'ANNULÉ'}
                                        </span>
                                    </td>
                                    <td style={{ ...styles.td, textAlign: 'right' }}>
                                        {/* Apparaît uniquement au survol du TR */}
                                        <button 
                                            className="action-btn"
                                            onClick={(e) => gererImpressionManifeste(e, v)}
                                            style={styles.actionBtn}
                                        >
                                            <FileText size={12} />
                                            Manifeste
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <ColisEmbarques 
                isOpen={isColisModalOpen}
                onClose={() => setIsColisModalOpen(false)}
                voyageId={selectedVoyage?.id}
                busPlaque={selectedVoyage?.bus_plaque}
            />
        </div>
    );
};

const styles = {
    container: { padding: '24px 0' }, 
    headerZone: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' },
    mainTitle: { margin: 0, fontSize: '16px', fontWeight: '900', letterSpacing: '0.5px', opacity: 0.9 },
    subtitle: { margin: '4px 0 0 0', fontSize: '12px', opacity: 0.5 },
    searchBarZone: { width: '280px' },
    searchWrapper: { display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid rgba(0,0,0,0.08)', borderRadius: '10px', padding: '8px 12px', backgroundColor: 'rgba(0,0,0,0.02)' },
    searchIcon: { opacity: 0.4 },
    searchInput: { width: '100%', border: 'none', background: 'transparent', fontSize: '12px', outline: 'none' },
    tabBar: { display: 'flex', gap: '6px', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '12px', marginBottom: '24px' },
    tab: { display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 14px', border: '1px solid transparent', backgroundColor: 'transparent', borderRadius: '8px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', opacity: 0.5, transition: 'all 0.2s' },
    activeTab: { backgroundColor: 'rgba(0,0,0,0.05)', border: '1px solid rgba(0,0,0,0.03)', opacity: 1 },
    tableWrapper: { overflowX: 'auto' },
    table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12px' },
    th: { padding: '12px 14px', color: 'inherit', fontWeight: '800', borderBottom: '2px solid rgba(0,0,0,0.06)', textTransform: 'uppercase', fontSize: '10px', letterSpacing: '0.5px', opacity: 0.6 },
    tr: { borderBottom: '1px solid rgba(0,0,0,0.04)' },
    td: { padding: '14px 14px', verticalAlign: 'middle' },
    boldText: { fontWeight: '700' },
    subText: { fontSize: '10.5px', opacity: 0.5, fontFamily: 'monospace', marginTop: '2px' },
    dateText: { fontWeight: '600', opacity: 0.8 },
    routeText: { fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' },
    weightBadge: { display: 'inline-block', fontSize: '10px', fontWeight: '800', backgroundColor: 'rgba(0,0,0,0.04)', padding: '1px 5px', borderRadius: '4px', marginTop: '4px', border: '1px solid rgba(0,0,0,0.03)' },
    statusBadge: { padding: '4px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: '900', letterSpacing: '0.3px' },
    actionBtn: { display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', backgroundColor: 'rgba(0,0,0,0.04)', border: '1px solid rgba(0,0,0,0.02)', borderRadius: '8px', fontWeight: '800', fontSize: '11px', cursor: 'pointer', transition: 'all 0.2s ease-in-out' },
    centerText: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', textAlign: 'center', padding: '60px 0', opacity: 0.5, fontSize: '13px' }
};

export default HistoriqueVoyages;