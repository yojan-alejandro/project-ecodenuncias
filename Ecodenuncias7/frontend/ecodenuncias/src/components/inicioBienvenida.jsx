import React, { useState } from "react";
import { Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/inicioBienvenida.css";
import logoTexto from "../assets/logo_texto.png";

const InicioBienvenida = () => {
  const [activo, setActivo] = useState(false);

  const handleLogoClick = () => {
    setActivo(!activo);
  };

  return (
    <div className="fondo-container" style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      flexDirection: 'column' 
    }}>

      {/* Barra superior */}
      <div className="barra-superior" style={{ width: '100%' }}>
        <a
          href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=167988"
          target="_blank"
          rel="noopener noreferrer"
          className="ley-text text-decoration-none fw-bold"
        >
          Ley 2111 de 2021
        </a>
      </div>

      {/* Contenedor principal centrado */}
      <div 
        className="container d-flex flex-column flex-md-row align-items-center justify-content-center contenido" 
        style={{ flex: 1, padding: '20px 0' }}
      >

        {/* LOGO */}
        <div className="logo-section mb-4 mb-md-0 d-flex justify-content-center">
          <img
            src={logoTexto}
            alt="EcoDenuncias"
            className={`logo-img ${activo ? "activo" : ""}`}
            onClick={handleLogoClick}
            style={{ maxWidth: '100%', height: 'auto' }}
          />
        </div>

        {/* TARJETA + BOTÓN */}
        <div className="d-flex flex-column align-items-center col-12 col-md-7 col-lg-6">

          {/* TARJETA */}
          <div className="card bienvenida p-4 shadow-lg" style={{ border: 'none', borderRadius: '15px' }}>
            <h2 className="text-center mb-3" style={{ color: '#1b5e20' }}>¡Bienvenidos!</h2>

            <p>
              Nos complace enormemente contar con su participación activa en la
              protección de nuestro invaluable patrimonio natural.
            </p>

            <p>
              Esta plataforma ha sido diseñada como un espacio seguro y
              confidencial para que los ciudadanos como usted puedan reportar
              cualquier información relacionada con actividades que atenten
              contra el medio ambiente en nuestro departamento.
            </p>

            <p>
              Su reporte es fundamental para identificar y combatir flagelos
              como la deforestación, la contaminación ambiental, el tráfico de
              especies, la minería ilegal y cualquier otra acción que cause daño
              a nuestros ecosistemas.
            </p>

            <p>
              Le aseguramos que cada denuncia será tratada con la seriedad y la
              diligencia que merece, garantizando siempre la confidencialidad de
              su identidad.
            </p>

            <p className="text-center fw-semibold mt-3" style={{ color: '#2e7d32' }}>
              ¡Gracias por unirse a esta importante causa!
            </p>
          </div>

          {/* BOTÓN DEBAJO DE LA TARJETA */}
          <Link
            to="/inicio"
            className="btn btn-success btn-ingresar px-5 py-2 rounded-pill mt-4 shadow"
            style={{ fontWeight: 'bold', letterSpacing: '1px' }}
          >
            INGRESAR
          </Link>

        </div>
      </div>
    </div>
  );
};

export default InicioBienvenida;