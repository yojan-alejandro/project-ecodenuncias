import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "../../styles/consulta.css";
import BarraSuperior from "../../components/barraSuperior.jsx";

const Consulta = () => {
  const [formData, setFormData] = useState({
    identificacion: "",
    radicado: "",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const consultarRequerimiento = async (e) => {
    e.preventDefault();
    const { identificacion, radicado } = formData;

    // Validación básica en cliente
    if (!identificacion.trim() || !radicado.trim()) {
      return alert("Debe completar todos los campos obligatorios");
    }

    try {
      setLoading(true);

      const response = await fetch("http://10.3.43.142:8000/api/consultar-directo/", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json" 
        },
        body: JSON.stringify({ 
          identificacion: identificacion.trim(), 
          radicado: radicado.trim() 
        }),
      });

      // Si el servidor responde con error (403, 404, 500), manejamos el JSON de error
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.mensaje || `Error del servidor (${response.status})`);
      }

      const data = await response.json();
      console.log("Respuesta del servidor:", data);

      if (data.ok) {
        // Redirección dinámica según el tipo devuelto por el Backend
        const ruta = data.tipo === "denuncia" ? "consulta-denuncia" : "consulta-solicitud";
        console.log("Redirigiendo a:", `/${ruta}/${data.id}`);
        navigate(`/${ruta}/${data.id}`);
      } else {
        alert(data.mensaje || "No se encontró ningún requerimiento con esos datos.");
      }
    } catch (error) {
      console.error("Error en consulta:", error);
      alert(error.message || "Hubo un error al realizar la consulta.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <BarraSuperior />

      <div className="consulta-fondo py-5">
        <div className="container">
          <h1 className="text-center titulo-consulta mb-5">CONSULTA DE REQUERIMIENTO</h1>

          <div className="formulario-box shadow-sm p-4 bg-white rounded mx-auto" style={{ maxWidth: "700px" }}>
            <h3 className="fw-bold mb-2">Acceso a Consulta</h3>
            <p className="text-muted mb-4">
              Ingrese los datos del registro para conocer el estado de su trámite.
            </p>

            <form onSubmit={consultarRequerimiento}>
              {/* Identificación */}
              <div className="row mb-3 align-items-center">
                <label htmlFor="identificacion" className="col-sm-4 col-form-label">
                  Número de identificación <span className="text-danger">*</span>
                </label>
                <div className="col-sm-8">
                  <input
                    id="identificacion"
                    name="identificacion"
                    type="text"
                    className="form-control"
                    placeholder="Ej: 12345678"
                    value={formData.identificacion}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Número de Radicado */}
              <div className="row mb-4 align-items-center">
                <label htmlFor="radicado" className="col-sm-4 col-form-label">
                  Número de radicado <span className="text-danger">*</span>
                </label>
                <div className="col-sm-8">
                  <input
                    id="radicado"
                    name="radicado"
                    type="text"
                    className="form-control"
                    placeholder="Ej: RAD-2024-001"
                    value={formData.radicado}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <hr />

              <div className="d-flex justify-content-between align-items-center mt-4">
                <button
                  type="button"
                  className="btn btn-link text-decoration-none p-0"
                  onClick={() => navigate("/ayuda")}
                >
                  ¿Olvidó su radicado?
                </button>
                
                <button
                  type="submit"
                  className="btn btn-success px-5 py-2 fw-bold"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Consultando...
                    </>
                  ) : (
                    "CONSULTAR"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default Consulta;