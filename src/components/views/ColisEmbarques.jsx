import React, { useState, useEffect } from 'react';

const ColisEmbarques = ({ isOpen, onClose, voyageId }) => {
    const [donneesManifeste, setDonneesManifeste] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Récupération des données depuis le Backend via VITE_API_URL
    useEffect(() => {
        if (isOpen && voyageId) {
            chargerDonneesManifeste();
        } else {
            setDonneesManifeste(null);
        }
    }, [isOpen, voyageId]);

    const chargerDonneesManifeste = async () => {
        setLoading(true);
        setError(null);
        try {
            const API_URL = import.meta.env.VITE_API_URL;
            const response = await fetch(`${API_URL}/api/voyages/${voyageId}/manifeste`);
            if (!response.ok) {
                throw new Error("Impossible de récupérer le manifeste de chargement.");
            }
            const data = await response.json();
            setDonneesManifeste(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Moteur d'impression mis à jour textuellement selon vos exigences
    const lancerImpressionManifeste = () => {
        if (!donneesManifeste || !donneesManifeste.pieces || donneesManifeste.pieces.length === 0) {
            alert("Le manifeste ne contient aucun colis pour ce voyage.");
            return;
        }

        const { manifeste_details, pieces } = donneesManifeste;

        // Construction du document HTML5 complet pour la mise en page A4 Paysage
        let htmlContent = `
        <!DOCTYPE html>
        <html lang="fr">
        <head>
            <meta charset="UTF-8">
            <title>Manifeste de Chargement - ${manifeste_details.bus.plaque}</title>
            <style>
                /* Force le navigateur à configurer l'impression en A4 Paysage */
                @page { 
                    size: A4 landscape; 
                    margin: 10mm 15mm 10mm 15mm; 
                }
                
                body { 
                    font-family: 'Segoe UI', Arial, sans-serif; 
                    color: #0f172a; 
                    font-size: 11px; 
                    line-height: 1.4; 
                    margin: 0; 
                    padding: 0;
                    background-color: #ffffff;
                }
                
                /* Structure globale de l'entête */
                .header-table { 
                    width: 100%; 
                    border-collapse: collapse; 
                    border: none; 
                    margin-bottom: 20px;
                }
                .header-table td { 
                    border: none; 
                    padding: 0; 
                    background: transparent !important;
                }
                
                .logo-zone { 
                    font-size: 24px; 
                    font-weight: 800; 
                    color: #1e3a8a; 
                    text-transform: uppercase; 
                    letter-spacing: 0.5px;
                }
                .logo-sub { 
                    font-size: 10px; 
                    color: #475569; 
                    font-weight: 500; 
                    margin-top: 2px;
                }
                
                .title-zone { 
                    text-align: center; 
                    vertical-align: middle;
                }
                .title-zone h1 { 
                    margin: 0; 
                    font-size: 20px; 
                    color: #1e293b;
                    letter-spacing: 1px;
                }
                .voyage-badge { 
                    display: inline-block; 
                    background: #f1f5f9; 
                    color: #334155; 
                    padding: 4px 10px; 
                    font-weight: 700; 
                    border-radius: 6px; 
                    font-size: 10px; 
                    margin-top: 6px;
                    border: 1px solid #cbd5e1;
                }
                
                .qr-zone { 
                    text-align: right; 
                    vertical-align: middle;
                }
                .qr-image {
                    width: 95px;
                    height: 95px;
                    border: 1px solid #e2e8f0;
                    padding: 4px;
                    background: white;
                    border-radius: 6px;
                }
                .qr-caption {
                    font-size: 8px;
                    color: #64748b;
                    text-align: right;
                    margin-top: 3px;
                    font-family: monospace;
                    font-weight: bold;
                }

                /* Cartes d'informations logistiques */
                .meta-grid { 
                    display: flex; 
                    gap: 12px; 
                    margin-bottom: 20px; 
                }
                .meta-card { 
                    flex: 1; 
                    background: #f8fafc; 
                    border: 1px solid #cbd5e1; 
                    border-radius: 6px; 
                    padding: 10px 14px; 
                }
                .meta-card h3 { 
                    margin: 0 0 8px 0; 
                    font-size: 11px; 
                    text-transform: uppercase; 
                    color: #1e3a8a; 
                    border-bottom: 1px solid #e2e8f0; 
                    padding-bottom: 4px; 
                }
                .meta-row { 
                    display: flex; 
                    justify-content: space-between; 
                    margin-bottom: 4px; 
                }
                .meta-label { color: #64748b; font-weight: 500; }
                .meta-value { font-weight: 600; color: #0f172a; }

                /* Tableau principal des pièces */
                table.data-table { 
                    width: 100%; 
                    border-collapse: collapse; 
                    margin-bottom: 25px; 
                    border: 1px solid #94a3b8; 
                }
                table.data-table th { 
                    background-color: #1e3a8a; 
                    color: #ffffff; 
                    text-transform: uppercase; 
                    font-size: 9px; 
                    padding: 9px 6px; 
                    text-align: left; 
                    border: 1px solid #94a3b8;
                    letter-spacing: 0.3px;
                }
                table.data-table td { 
                    padding: 7px 6px; 
                    border: 1px solid #cbd5e1; 
                    font-size: 10px; 
                    vertical-align: top; 
                }
                table.data-table tr:nth-child(even) td { 
                    background-color: #f8fafc; 
                }
                
                .font-mono { font-family: monospace; font-size: 10.5px; font-weight: bold; }
                .poids-highlight { background: #e2e8f0; font-weight: bold; padding: 2px 5px; border-radius: 4px; border: 1px solid #cbd5e1; color: #1e293b; }

                /* Espaces de validation et signatures */
                .signature-section { 
                    display: flex; 
                    justify-content: space-between; 
                    margin-top: 30px; 
                    page-break-inside: avoid; 
                }
                .signature-box { 
                    width: 31%; 
                    border: 1px dashed #64748b; 
                    border-radius: 6px; 
                    height: 85px; 
                    padding: 10px; 
                    position: relative; 
                    background: #fdfdfd; 
                }
                .signature-title { 
                    font-size: 10px; 
                    font-weight: bold; 
                    color: #1e293b; 
                    text-transform: uppercase; 
                    border-bottom: 1px solid #e2e8f0; 
                    padding-bottom: 4px; 
                }
                .signature-desc { font-size: 8.5px; color: #475569; margin-top: 5px; line-height: 1.3; }
                .signature-date { position: absolute; bottom: 6px; left: 10px; font-size: 8px; color: #94a3b8; }
            </style>
        </head>
        <body>

            <table class="header-table">
                <tr>
                    <td style="width: 35%;">
                        <div class="logo-zone">CLASSIC COACH</div>
                        <div class="logo-sub">Transport & Logistique de Fret Interurbain</div>
                    </td>
                    <td class="title-zone" style="width: 40%;">
                        <h1>MANIFESTE DE CHARGEMENT</h1>
                        <div class="voyage-badge">DOCUMENT OFFICIEL DE ROUTE</div>
                    </td>
                    <td class="qr-zone" style="width: 25%;">
                        <img class="qr-image" src="${manifeste_details.qrcode_manifeste_url}" alt="QR Code Voyage" />
                        <div class="qr-caption">SCAN ARRIVÉE : ${manifeste_details.voyage_id.substring(0,8).toUpperCase()}</div>
                    </td>
                </tr>
            </table>

            <div class="meta-grid">
                <div class="meta-card">
                    <h3>📍 Ligne & Horaires</h3>
                    <div class="meta-row"><span class="meta-label">Agence Départ :</span><span class="meta-value">${manifeste_details.agence_depart.nom}</span></div>
                    <div class="meta-row"><span class="meta-label">Agence Destination :</span><span class="meta-value">${manifeste_details.agence_destination.nom}</span></div>
                    <div class="meta-row"><span class="meta-label">Date/Heure Départ :</span><span class="meta-value">${manifeste_details.date_depart_prevue}</span></div>
                </div>
                <div class="meta-card">
                    <h3>🚌 Matériel & Équipage</h3>
                    <div class="meta-row"><span class="meta-label">Chauffeur Assigné :</span><span class="meta-value">${manifeste_details.chauffeur}</span></div>
                    <div class="meta-row"><span class="meta-label">Bus & Plaque :</span><span class="meta-value">${manifeste_details.bus.modele} [${manifeste_details.bus.plaque}]</span></div>
                    <div class="meta-row"><span class="meta-label">Capacité Fret :</span><span class="meta-value">${manifeste_details.bus.capacite_max_kg} Kg</span></div>
                </div>
                <div class="meta-card">
                    <h3>📊 Résumé de Chargement</h3>
                    <div class="meta-row"><span class="meta-label">Nombre de pièces :</span><span class="meta-value" style="color:#1e3a8a; font-size:12px;">${manifeste_details.statistiques.nombre_total_pieces}</span></div>
                    <div class="meta-row"><span class="meta-label">Poids Total Fret :</span><span class="meta-value" style="color:#16a34a; font-size:12px;">${manifeste_details.statistiques.poids_total_charge_kg} Kg</span></div>
                    <div class="meta-row"><span class="meta-label">Extrait le :</span><span class="meta-value" style="font-weight:normal; font-size:9px;">${manifeste_details.date_generation}</span></div>
                </div>
            </div>

            <table class="data-table">
                <thead>
                    <tr>
                        <th style="width: 4%;">N°</th>
                        <th style="width: 16%;">Code Pièce (Sub-Track)</th>
                        <th style="width: 16%;">Nature Contenu</th>
                        <th style="width: 7%;">Poids</th>
                        <th style="width: 12%;">Code Principal</th>
                        
                    </tr>
                </thead>
                <tbody>
                    ${pieces.map((piece, index) => `
                        <tr>
                            <td style="text-align: center; font-weight: bold;">${index + 1}</td>
                            <td class="font-mono" style="color: #1e3a8a;">${piece.sub_tracking_code}</td>
                            <td style="font-weight: 600; color: #1e293b;">${piece.nature_piece}</td>
                            <td style="text-align: center;"><span class="poids-highlight">${piece.poids_kg} Kg</span></td>
                            <td class="font-mono" style="color: #475569;">${piece.colis_parent.tracking_code}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>

            <div class="signature-section">
                <div class="signature-box">
                    <div class="signature-title">1. Émetteur (Agence Départ)</div>
                    <div class="signature-desc">Visa pour fermeture, scellé du châssis et validation des inventaires en base.</div>
                    <div class="signature-date">Date: ____/____/______</div>
                </div>
                <div class="signature-box">
                    <div class="signature-title">2. Convoyeur / Chauffeur</div>
                    <div class="signature-desc">Déclare prendre en charge l'intégralité du fret listé ci-dessus en bon état visuel.</div>
                    <div class="signature-date">Signature: </div>
                </div>
                <div class="signature-box">
                    <div class="signature-title">3. Réception (Agence Arrivée)</div>
                    <div class="signature-desc">Décharge de responsabilité finale après contrôle par scan individuel des colis.</div>
                    <div class="signature-date">Date: ____/____/______</div>
                </div>
            </div>

        </body>
        </html>
        `;

        const fenetreImpression = window.open('', '_blank');
        fenetreImpression.document.write(htmlContent);
        fenetreImpression.document.close();
        fenetreImpression.focus();
        
        setTimeout(() => {
            fenetreImpression.print();
            fenetreImpression.close();
        }, 500);
    };

    if (!isOpen) return null;

    return (
        <div style={styles.overlay}>
            <div style={styles.modal}>
                <div style={styles.header}>
                    <h2 style={styles.title}>MANIFESTE DE CHARGEMENT (PRÉVISUALISATION)</h2>
                    <button onClick={onClose} style={styles.closeBtn}>&times;</button>
                </div>

                <div style={styles.body}>
                    {loading && <p style={styles.centerText}>⏳ CHARGEMENT DU MANIFESTE LOGISTIQUE EN COURS...</p>}
                    {error && <p style={styles.errorText}>❌ ERREUR: {error}</p>}

                    {!loading && !error && donneesManifeste && (
                        <div>
                            <div style={styles.summaryBanner}>
                                <div><strong>BUS:</strong> {donneesManifeste.manifeste_details.bus.plaque}</div>
                                <div><strong>PIÈCES TOTALES:</strong> {donneesManifeste.manifeste_details.statistiques.nombre_total_pieces}</div>
                                <div><strong>POIDS TOTAL:</strong> {donneesManifeste.manifeste_details.statistiques.poids_total_charge_kg} Kg</div>
                            </div>

                            <table style={styles.tablePreview}>
                                <thead>
                                    <tr>
                                        <th style={styles.th}>SUB-CODE</th>
                                        <th style={styles.th}>NATURE</th>
                                        <th style={styles.th}>POIDS</th>
                                        {/* <th style={styles.th}>DESTINATAIRE</th> */}
                                    </tr>
                                </thead>
                                <tbody>
                                    {donneesManifeste.pieces.map((p, index) => (
                                        <tr key={index} style={styles.tr}>
                                            <td style={styles.td}><code className="font-mono">{p.sub_tracking_code}</code></td>
                                            <td style={styles.td}>{p.nature_piece}</td>
                                            <td style={styles.td}><strong>{p.poids_kg} Kg</strong></td>
                                            {/* <td style={styles.td}>{p.colis_parent.destinataire}</td> */}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div style={styles.footer}>
                    <button onClick={onClose} style={styles.cancelBtn}>FERMER</button>
                    <button 
                        onClick={lancerImpressionManifeste} 
                        disabled={loading || !donneesManifeste || donneesManifeste.pieces.length === 0} 
                        style={styles.printBtn}
                    >
                        🖨️ IMPRIMER LE MANIFESTE (A4 PAYSAGE)
                    </button>
                </div>
            </div>
        </div>
    );
};

// Styles du Modal de prévisualisation (Ajustés pour s'harmoniser subtilement avec le design épuré)
const styles = {
    overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, backdropFilter: 'blur(4px)' },
    modal: { width: '750px', maxWidth: '95%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' },
    header: { padding: '14px 20px', borderBottom: '1px solid #cbd5e1', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc', borderTopLeftRadius: '8px', borderTopRightRadius: '8px' },
    title: { margin: 0, fontSize: '13px', fontWeight: '700', color: '#1e293b', letterSpacing: '0.5px' },
    closeBtn: { background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#64748b', fontWeight: '600' },
    body: { padding: '20px', overflowY: 'auto', maxHeight: '400px' },
    centerText: { textAlign: 'center', color: '#475569', fontSize: '12px', fontWeight: '600', fontFamily: 'monospace' },
    errorText: { textAlign: 'center', color: '#b91c1c', fontSize: '12px', fontWeight: '600', border: '1px solid #fee2e2', backgroundColor: '#fef2f2', padding: '10px', borderRadius: '6px' },
    summaryBanner: { display: 'flex', justifyContent: 'space-between', padding: '12px 16px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '12px', color: '#334155', marginBottom: '16px' },
    tablePreview: { width: '100%', borderCollapse: 'collapse', fontSize: '11px', border: '1px solid #e2e8f0' },
    th: { textAlign: 'left', padding: '10px 8px', backgroundColor: '#1e3a8a', color: '#ffffff', fontWeight: '600', border: '1px solid #cbd5e1' },
    tr: { borderBottom: '1px solid #e2e8f0' },
    td: { padding: '10px 8px', color: '#334155', borderRight: '1px solid #e2e8f0' },
    footer: { padding: '14px 20px', borderTop: '1px solid #cbd5e1', display: 'flex', justifyContent: 'flex-end', gap: '12px', backgroundColor: '#f8fafc', borderBottomLeftRadius: '8px', borderBottomRightRadius: '8px' },
    cancelBtn: { padding: '8px 16px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#334155', fontWeight: '600', fontSize: '11px', borderRadius: '6px', cursor: 'pointer' },
    printBtn: { padding: '8px 16px', border: 'none', backgroundColor: '#1e3a8a', color: '#ffffff', fontWeight: '600', fontSize: '11px', borderRadius: '6px', cursor: 'pointer' }
};

export default ColisEmbarques;