import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "../../styles/solicitudesUsu.css";
import BarraSuperior from "../../components/barraSuperior";

function SolicitudesU() {
  const navigate = useNavigate();
  const location = useLocation();

  // Estado inicial del formulario
  const [form, setForm] = useState({
    nombre: "",
    cc: "",
    email: "",
    celular: "",
    municipio: "",
    descripcion: "",
    tipo_tramite: location.state?.tipo || "General", // Recibe el tipo de la pantalla anterior
    archivo: null,
  });

  const [wordCount, setWordCount] = useState(0);

  // Efecto para contar palabras en la descripción
  useEffect(() => {
    const words = form.descripcion.trim() ? form.descripcion.trim().split(/\s+/).length : 0;
    setWordCount(words);
  }, [form.descripcion]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setForm({ ...form, [name]: files[0] });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (wordCount > 70) {
      alert("La descripción supera el límite de 70 palabras sugeridas.");
      // No bloqueamos el envío, pero avisamos. Puedes hacerlo restrictivo si prefieres.
    }

    // Generar radicado (Esto idealmente lo hace el backend, pero para el flujo visual:)
    const radicado = "RAD-" + Math.floor(100000 + Math.random() * 900000);

    navigate("/radicado-solicitud", {
      state: { 
        radicado,
        tipo: form.tipo_tramite 
      },
    });
  };

  return (
    <div className="solicitudes-container-page">
      <BarraSuperior />
      
      <div className="container py-5">
        <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
          <div className="card-header bg-success text-white py-3">
            <h2 className="text-center mb-0 fw-bold">FORMULARIO DE SOLICITUD</h2>
            <p className="text-center mb-0 small text-white-50">Trámite: {form.tipo_tramite}</p>
          </div>
          
          <div className="card-body p-4 p-md-5">
            <form onSubmit={handleSubmit}>
              <div className="row g-4">
                
                {/* Columna: Datos Personales */}
                <div className="col-lg-6">
                  <h5 className="text-success border-bottom pb-2 mb-3">Información del Solicitante</h5>
                  
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Nombre Completo <span className="text-danger">*</span></label>
                    <input type="text" className="form-control" name="nombre" value={form.nombre} onChange={handleChange} required placeholder="Juan Pérez" />
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold">Identificación (C.C) <span className="text-danger">*</span></label>
                      <input type="text" className="form-control" name="cc" value={form.cc} onChange={handleChange} required />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold">Celular <span className="text-danger">*</span></label>
                      <input type="tel" className="form-control" name="celular" value={form.celular} onChange={handleChange} required placeholder="300..." />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Email <span className="text-danger">*</span></label>
                    <input type="email" className="form-control" name="email" value={form.email} onChange={handleChange} required placeholder="correo@ejemplo.com" />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Municipio <span className="text-danger">*</span></label>
                    <select className="form-select" name="municipio" value={form.municipio} onChange={handleChange} required>
                      <option value="">Seleccione...</option>
                      <option value="Bogotá">Bogotá</option>
                      <option value="Medellín">Medellín</option>
                      <option value="Cali">Cali</option>
                    </select>
                  </div>
                </div>

                {/* Columna: Detalles de la Solicitud */}
                <div className="col-lg-6">
                  <h5 className="text-success border-bottom pb-2 mb-3">Detalles del Requerimiento</h5>
                  
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Descripción de la Solicitud <span className="text-danger">*</span></label>
                    <textarea 
                      className="form-control" 
                      name="descripcion" 
                      rows="8" 
                      value={form.descripcion} 
                      onChange={handleChange} 
                      required 
                      placeholder="Explique detalladamente su solicitud..."
                    ></textarea>
                    <div className="text-end">
                      <small className={wordCount > 70 ? "text-danger" : "text-muted"}>
                        {wordCount} / 70 palabras
                      </small>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Documentos de Soporte (Opcional)</label>
                    <div className="input-group">
                      <input 
                        type="file" 
                        className="form-control" 
                        name="archivo" 
                        accept=".jpg,.jpeg,.png,.pdf" 
                        onChange={handleChange} 
                      />
                    </div>
                    <small className="text-muted">Formatos: PDF, JPG, PNG (Máx 100MB)</small>
                  </div>
                </div>
              </div>

              <div className="alerta-info bg-light p-3 rounded-3 border-start border-success border-4 mt-4">
                <p className="mb-0 small">
                  <i className="bi bi-info-circle-fill me-2 text-success"></i>
                  Al registrar su solicitud, recibirá un <strong>mensaje de texto (SMS)</strong> con su número de radicado. 
                  Consérvelo para realizar seguimiento en el sistema.
                </p>
              </div>

              <div className="text-center mt-4">
                <button type="button" className="btn btn-outline-secondary px-4 me-2" onClick={() => navigate(-1)}>Volver</button>
                <button type="submit" className="btn btn-success btn-lg px-5 shadow">Enviar Solicitud</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SolicitudesU;