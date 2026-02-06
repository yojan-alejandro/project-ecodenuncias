import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/menu.css";

// Assets e Iconos
import licencia from "../assets/icons/licencia.png";
import forestal from "../assets/icons/forestal.png";
import aguas from "../assets/icons/agua.png";
import vertimientos from "../assets/icons/vertimiento.png";
import fondo from "../assets/fondo.png";

import BarraSuperior from "./barraSuperior.jsx";

const solicitudes = [
  {
    titulo: "Licencia Ambiental",
    icono: licencia,
    color: "#2e7d32",
    texto: "Autorización para proyectos de gran escala con potencial de afectar recursos naturales o el paisaje.",
    requisitos: "• Formulario Único de Licencia Ambiental\n• Plano de localización del proyecto\n• Estudio de Impacto Ambiental (EIA)\n• Costo estimado de inversión",
  },
  {
    titulo: "Aprovechamiento Forestal",
    icono: forestal,
    color: "#1b5e20",
    texto: "Permiso para el uso sostenible de recursos maderables y no maderables en bosques naturales.",
    requisitos: "• Certificado de libertad y tradición\n• Plan de Manejo Forestal\n• Inventario estadístico (error < 15%)\n• Croquis detallado del área",
  },
  {
    titulo: "Concesión de Aguas",
    icono: aguas,
    color: "#0277bd",
    texto: "Derecho al uso de aguas superficiales o subterráneas para consumo, riego o actividades industriales.",
    requisitos: "• Prueba de propiedad o posesión\n• Formulario de solicitud de aguas\n• Evaluación de caudales requeridos\n• Información sobre el sistema de captación",
  },
  {
    titulo: "Permiso de Vertimientos",
    icono: vertimientos,
    color: "#00838f",
    texto: "Autorización para realizar descargas de aguas residuales a cuerpos de agua o al suelo.",
    requisitos: "• Caracterización de aguas residuales\n• Plan de Gestión del Riesgo para Vertimientos\n• Diseño del sistema de tratamiento\n• Localización exacta del punto de vertido",
  }
];

export default function MenuSolicitudes() {
  const [modal, setModal] = useState({ open: false, texto: "", titulo: "" });
  const navigate = useNavigate();

  const toggleModal = (texto = "", titulo = "") => {
    setModal({ open: !modal.open, texto, titulo });
  };

  return (
    <div className="solicitudes-page-wrapper" style={{ 
      backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${fondo})`,
      backgroundSize: 'cover',
      backgroundAttachment: 'fixed',
      minHeight: '100vh'
    }}>
      <BarraSuperior />

      <div className="container py-5">
        <header className="text-center text-white mb-5">
          <h1 className="display-4 fw-bold">Trámites Ambientales</h1>
          <p className="lead">Seleccione el tipo de solicitud que desea gestionar ante la autoridad competente.</p>
        </header>

        <div className="row g-4 justify-content-center">
          {solicitudes.map((sol, i) => (
            <div key={i} className="col-12 col-md-6 col-lg-3">
              <div className="card h-100 border-0 shadow-lg card-custom-style">
                <div className="card-body text-center d-flex flex-column">
                  <div className="icon-container mb-3" style={{ backgroundColor: `${sol.color}20` }}>
                    <img src={sol.icono} className="img-fluid p-3" alt={sol.titulo} style={{ width: '80px' }} />
                  </div>
                  <h4 className="fw-bold" style={{ color: sol.color }}>{sol.titulo}</h4>
                  <p className="text-muted small flex-grow-1">{sol.texto}</p>

                  <div className="d-grid gap-2 mt-4">
                    <button
                      className="btn btn-outline-secondary btn-sm rounded-pill"
                      onClick={() => toggleModal(sol.requisitos, sol.titulo)}
                    >
                      Ver Requisitos
                    </button>
                    <button
                      className="btn btn-success rounded-pill fw-bold"
                      onClick={() => navigate("/crear-solicitud", { state: { tipo: sol.titulo } })}
                    >
                      Iniciar Solicitud
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Estilizado */}
      {modal.open && (
        <div className="custom-modal-overlay" onClick={() => toggleModal()}>
          <div className="custom-modal-content card shadow-lg" onClick={(e) => e.stopPropagation()}>
            <div className="card-header bg-success text-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Requisitos: {modal.titulo}</h5>
              <button className="btn-close btn-close-white" onClick={() => toggleModal()}></button>
            </div>
            <div className="card-body bg-light">
              <pre className="text-dark p-3" style={{ 
                whiteSpace: 'pre-wrap', 
                fontFamily: 'inherit',
                fontSize: '0.95rem',
                lineHeight: '1.6'
              }}>
                {modal.texto}
              </pre>
            </div>
            <div className="card-footer text-end border-0">
              <button className="btn btn-secondary px-4" onClick={() => toggleModal()}>Entendido</button>
            </div>
          </div>
        </div>
      )}

      {/* CSS embebido para asegurar que se vea "bonito" de inmediato */}
      <style>{`
        .solicitudes-page-wrapper {
          padding-top: 20px;
        }
        .card-custom-style {
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          border-radius: 20px;
          backdrop-filter: blur(10px);
          background-color: rgba(255, 255, 255, 0.9);
        }
        .card-custom-style:hover {
          transform: translateY(-10px);
          box-shadow: 0 15px 35px rgba(0,0,0,0.3) !important;
        }
        .icon-container {
          display: inline-block;
          border-radius: 50%;
          margin: 0 auto;
        }
        .custom-modal-overlay {
          position: fixed;
          top: 0; left: 0; width: 100%; height: 100%;
          background: rgba(0,0,0,0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1050;
          padding: 20px;
        }
        .custom-modal-content {
          width: 100%;
          max-width: 500px;
          border-radius: 15px;
          overflow: hidden;
          animation: slideUp 0.3s ease;
        }
        @keyframes slideUp {
          from { transform: translateY(50px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}