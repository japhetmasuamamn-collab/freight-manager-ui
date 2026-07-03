// src/config.js

// Si on est en développement sur ton PC, on peut garder le .env
// Sinon, on détecte l'IP du PC actuel automatiquement
const API_BASE_URL = import.meta.env.MODE === 'development' 
    ? import.meta.env.VITE_API_URL 
    : `http://${window.location.hostname}:8000`;

export default API_BASE_URL;