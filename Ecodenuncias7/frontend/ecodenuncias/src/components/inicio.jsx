import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/inicio.css";
import logo from "../assets/logo_texto.png";
import fondo from "../assets/fondo.png"; // Importamos el fondo
import consultaIcon from "../assets/icons/consulta.png";
import solicitudIcon from "../assets/icons/solicitud.png";
import { Link } from "react-router-dom";
import BarraSuperior from "./barraSuperior";

const Inicio = () => {
  const [activo, setActivo] = useState(false);

  const handleLogoClick = () => {
    setActivo(true);
    setTimeout(() => {
      setActivo(false);
    }, 400);
  };

  return (
    <div 
      className="inicio-container"
      style={{ 
        backgroundImage: `url(${fondo})`,
        minHeight: '100vh',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <BarraSuperior />

      {/* 🔹 Contenedor principal CENTRADO */}
      <div 
        className="container d-flex flex-column justify-content-center align-items-center" 
        style={{ flex: 1, padding: '40px 20px' }}
      >
        
        {/* 🟢 LOGO (Centrado arriba de las cartas) */}
        <div className="logo-section mb-5 text-center">
          <img
            src={logo}
            alt="EcoDenuncias"
            className={`logo-img ${activo ? "activo" : ""}`}
            onClick={handleLogoClick}
            style={{ cursor: 'pointer', maxWidth: '300px' }}
          />
        </div>

        {/* 🟢 TARJETAS (Grid flexible) */}
        <div 
          className="d-flex flex-wrap justify-content-center gap-4 w-100"
          style={{ maxWidth: '1200px' }}
        >

          <Link to="/consulta-requerimiento" className="boton-card text-center text-decoration-none">
            <img src={consultaIcon} alt="Consultas" className="icono-card" />
            <h5>Consultar Requerimiento</h5>
          </Link>

          <Link to="/menu-solicitud" className="boton-card text-center text-decoration-none">
            <img src={solicitudIcon} alt="Solicitudes" className="icono-card" />
            <h5>Solicitudes</h5>
          </Link>

          <Link to="/profile" className="boton-card text-center text-decoration-none">
            <img src={solicitudIcon} alt="Perfil" className="icono-card" />
            <h5>Perfil</h5>
          </Link>

          <Link to="/ayuda" className="boton-card text-center text-decoration-none">
            <img src={consultaIcon} alt="Ayuda" className="icono-card" />
            <h5>Ayuda</h5>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Inicio;