import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

export default function Confirmacion() {
  const location = useLocation();
  const navigate = useNavigate();

  const { radicado, nombre_denuncia, descripcion, fecha } = location.state || {};

  if (!radicado) {
    // Si entra sin datos (por error)
    return (
      <div className="container text-center mt-5">
        <h4>⚠️ No hay datos de denuncia registrados.</h4>
        <button className="btn btn-success mt-3" onClick={() => navigate("/")}>
          📝 Registrar nueva denuncia
        </button>
      </div>
    );
  }

  return (
    <div className="container text-center mt-5">
      <h2 className="text-success mb-4">✅ ¡Denuncia registrada exitosamente!</h2>

      <div className="card shadow-sm p-4 mx-auto" style={{ maxWidth: "500px" }}>
        <p><strong>Radicado:</strong> {radicado}</p>
        <p><strong>Tipo de denuncia:</strong> {nombre_denuncia}</p>
        <p><strong>Descripción:</strong> {descripcion}</p>
        <p><strong>Fecha:</strong> {fecha}</p>
      </div>

      <button className="btn btn-success mt-4" onClick={() => navigate("/")}>
        📝 Registrar otra denuncia
      </button>
    </div>
  );
}
