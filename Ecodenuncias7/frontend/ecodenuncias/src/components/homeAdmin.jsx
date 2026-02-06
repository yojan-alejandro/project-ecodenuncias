// import React, { useState } from "react";
// // import Sidebar from "../components/sidebar.jsx";
// import Sidebar from "./Sidebar";
// import fondo from "../assets/fondo.png";
// import logo from "../assets/logo_texto.png";
// import "../styles/homeAdmin.css";

// export default function Home() {
//   const user = { username: "" };

//   const handleLogout = () => {
//     console.log("Cerrar sesión...");
//   };

//   const [isOpen, setIsOpen] = useState(true);
//   const toggleSidebar = () => setIsOpen(!isOpen);

//   return (
//     <div
//       className="home-container"
//       style={{
//         backgroundImage: `url(${fondo})`,
//         backgroundSize: "cover",
//         backgroundPosition: "center",
//         backgroundRepeat: "no-repeat",
//         backgroundAttachment: "fixed",
//         height: "100vh",
//         width: "100vw",
//         display: "flex",
//         overflow: "hidden",
//         position: "relative" // Necesario para la barra
//       }}
//     >
//       {/* 🔹 Barra superior (Ley 2111) */}
//       <div className="barra-superior">
//         <a
//           href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=167988"
//           target="_blank"
//           rel="noopener noreferrer"
//           className="ley-text"
//         >
//           Ley 2111 de 2021
//         </a>
//       </div>

//       {/* 🔹 Sidebar */}
//       <Sidebar
//         user={user}
//         onLogout={handleLogout}
//         isOpen={isOpen}
//         toggleSidebar={toggleSidebar}
//       />

//       {/* 🔹 Logo centrado */}
//       <div className="logo-content">
//         <img src={logo} alt="Logo EcoDenuncias" className="home-logo" />
//       </div>
//     </div>
//   );
// }