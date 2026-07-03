// import React, { useState, useEffect } from 'react';
// import {
//   Eye,
//   Package,
//   Calendar as CalendarIcon,
//   X,
//   ChevronLeft,
//   ChevronRight
// } from 'lucide-react';
// import axios from 'axios';
// import { QRCodeSVG } from 'qrcode.react';

// const Expeditions = () => {
//   const session = JSON.parse(localStorage.getItem('auth_session'));

//   const [colis, setColis] = useState([]);
//   const [selectedDate, setSelectedDate] = useState(new Date());
//   const [selectedColis, setSelectedColis] = useState(null);
//   const [statut, setStatut] = useState("");
//   const [typeFlux, setTypeFlux] = useState("");

//   const formatDate = (date) =>
//     new Date(date).toISOString().split("T")[0];

//   const fetchColis = async () => {
//     const res = await axios.get(`${import.meta.env.VITE_API_URL}/colis`, {
//       headers: { "agence-id": session.agence_id },
//       params: {
//         target_date: formatDate(selectedDate),
//         statut: statut || undefined,
//         type_flux: typeFlux || undefined
//       }
//     });
//     setColis(res.data);
//   };

//   useEffect(() => {
//     fetchColis();
//   }, [selectedDate, statut, typeFlux]);

//   const changeDate = (days) => {
//     const d = new Date(selectedDate);
//     d.setDate(d.getDate() + days);
//     setSelectedDate(d);
//   };

//   const getStatutStyle = (statut) => {
//     switch (statut) {
//       case "Reçu":
//         return "bg-orange-100 text-orange-600";
//       case "En transit":
//         return "bg-blue-100 text-blue-600";
//       case "Arrivé":
//         return "bg-purple-100 text-purple-600";
//       case "Livré":
//         return "bg-green-100 text-green-600";
//       default:
//         return "bg-gray-100 text-gray-600";
//     }
//   };

//   return (
//     <div className="animate-in slide-in-from-bottom-4 duration-500">

//       {/* HEADER */}
//       <div className="flex justify-between items-center mb-8">
//         <div>
//           <h2 className="text-3xl font-black italic uppercase tracking-tight">
//             {session.agence_nom}
//           </h2>
//           <p className="text-gray-400 text-sm italic">
//             Registre des opérations logistiques
//           </p>
//         </div>

//         {/* CALENDRIER */}
//         <div className="flex items-center bg-white p-2 rounded-[30px] shadow border">
//           <button onClick={() => changeDate(-1)} className="p-2">
//             <ChevronLeft />
//           </button>

//           <div className="px-6 flex items-center gap-3">
//             <CalendarIcon size={16} />
//             <span className="font-bold text-sm">
//               {selectedDate.toLocaleDateString('fr-FR', {
//                 weekday: 'long',
//                 day: 'numeric',
//                 month: 'long'
//               })}
//             </span>
//           </div>

//           <button onClick={() => changeDate(1)} className="p-2">
//             <ChevronRight />
//           </button>
//         </div>
//       </div>

//       {/* FILTRES */}
//       <div className="flex gap-3 mb-6">
//         <select onChange={(e) => setStatut(e.target.value)} className="px-3 py-2 border rounded-xl">
//           <option value="">Statut</option>
//           <option value="Reçu">Reçu</option>
//           <option value="En transit">En transit</option>
//           <option value="Arrivé">Arrivé</option>
//           <option value="Livré">Livré</option>
//         </select>

//         <select onChange={(e) => setTypeFlux(e.target.value)} className="px-3 py-2 border rounded-xl">
//           <option value="">Flux</option>
//           <option value="expedition">Expédition</option>
//           <option value="reception">Réception</option>
//         </select>
//       </div>

//       {/* TABLE PREMIUM */}
//       <div className="bg-white rounded-[40px] shadow-sm border overflow-hidden">
//         <table className="w-full">
//           <thead>
//             <tr className="text-left text-xs uppercase text-gray-400">
//               <th className="p-6">Tracking</th>
//               <th>Expéditeur</th>
//               <th>Destinataire</th>
//               <th>Statut</th>
//               <th>Flux</th>
//               <th></th>
//             </tr>
//           </thead>

//           <tbody className="divide-y">
//             {colis.map((c) => (
//               <tr key={c.id} className="hover:bg-gray-50 transition">
//                 <td className="p-6">
//                   <div className="flex items-center gap-3">
//                     <div className="p-2 bg-gray-100 rounded-lg">
//                       <Package size={16} />
//                     </div>
//                     <span className="font-black">{c.tracking_code}</span>
//                   </div>
//                 </td>

//                 <td className="font-medium">{c.expediteur_nom}</td>
//                 <td className="font-medium">{c.destinataire_nom}</td>

//                 <td>
//                   <span className={`px-3 py-1 text-xs rounded-full font-bold ${getStatutStyle(c.statut)}`}>
//                     {c.statut}
//                   </span>
//                 </td>

//                 <td>
//                   <span className="text-xs font-bold">
//                     {c.id_agence_depart === session.agence_id
//                       ? "🚚 Expédition"
//                       : "📦 Réception"}
//                   </span>
//                 </td>

//                 <td>
//                   <button
//                     onClick={() => setSelectedColis(c)}
//                     className="p-2 bg-gray-100 rounded-xl hover:bg-black hover:text-white transition"
//                   >
//                     <Eye size={16} />
//                   </button>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>

//       {/* MODAL PREMIUM */}
//       {selectedColis && (
//         <>
//           <div
//             className="fixed inset-0 bg-black/60 backdrop-blur"
//             onClick={() => setSelectedColis(null)}
//           />

//           <div className="fixed right-4 top-4 w-[380px] bg-[#f8f8f8] rounded-[40px] p-8 shadow-2xl">

//             <button onClick={() => setSelectedColis(null)} className="mb-4">
//               <X />
//             </button>

//             {/* QR */}
//             <div className="bg-white p-6 rounded-[30px] flex flex-col items-center shadow">
//               <QRCodeSVG
//                 value={selectedColis.qr_code_data || selectedColis.tracking_code}
//                 size={160}
//               />
//               <p className="mt-4 font-black text-lg">
//                 {selectedColis.tracking_code}
//               </p>
//             </div>

//             {/* INFOS */}
//             <div className="mt-6 space-y-3">
//               <p><b>Contenu :</b> {selectedColis.nature_contenu}</p>
//               <p><b>Poids :</b> {selectedColis.poids_kg} KG</p>
//               <p><b>Prix :</b> {selectedColis.prix_transport} $</p>
//             </div>

//           </div>
//         </>
//       )}
//     </div>
//   );
// };

// export default Expeditions;