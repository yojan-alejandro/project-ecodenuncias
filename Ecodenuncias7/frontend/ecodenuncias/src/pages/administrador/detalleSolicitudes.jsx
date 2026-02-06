import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, Button, Badge, ListGroup, Spinner } from "react-bootstrap";
import "../../styles/detalleSolicitud.css";
import { getListarSolicitudes } from "../../api/listarSolicitudes";

const DetalleSolicitud = () => {
  const { radicado } = useParams(); 
  const navigate = useNavigate();
  const [solicitud, setSolicitud] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setLoading(true);
        const data = await getListarSolicitudes();
        // Buscamos por radicado (asegúrate de que coincida el tipo de dato)
        const encontrada = data.find((s) => String(s.radicado) === String(radicado));
        setSolicitud(encontrada);
      } catch (error) {
        console.error("Error al cargar detalle:", error);
      } finally {
        setLoading(false);
      }
    };
    cargarDatos();
  }, [radicado]);

  // Función para calcular días transcurridos
  const calcularDias = (fecha) => {
    if (!fecha) return 0;
    const inicio = new Date(fecha.split(' ')[0].split('/').reverse().join('-'));
    const hoy = new Date();
    const diferencia = hoy - inicio;
    return Math.floor(diferencia / (1000 * 60 * 60 * 24));
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 bg-dark">
        <Spinner animation="border" variant="success" />
      </div>
    );
  }

  if (!solicitud) {
    return (
      <div className="text-center mt-5">
        <h3 className="text-white">No se encontró la solicitud con radicado: {radicado}</h3>
        <Button variant="success" onClick={() => navigate(-1)}>Volver al listado</Button>
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1500&q=80')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "100vh",
        padding: "30px",
      }}
    >
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-white fw-bold m-0">GESTIÓN DE SOLICITUDES</h2>
        <Button variant="light" className="fw-bold text-success" onClick={() => navigate(-1)}>
           Regresar
        </Button>
      </div>

      <Card className="p-4 shadow bg-white bg-opacity-90 rounded-4 border-0">
        <h4 className="fw-bold mb-4 text-dark border-bottom pb-2">Expediente Digital</h4>

        <div className="row">
          {/* COLUMNA IZQUIERDA: ESTADO Y ADJUNTOS */}
          <div className="col-lg-3 col-12 mb-3">
            
            <Card className="p-3 shadow-sm mb-3 rounded-4 border-0 bg-white">
              <h6 className="fw-bold text-muted small uppercase">Estado Actual</h6>
              <Badge 
                bg={solicitud.estado === "Registrada" ? "warning" : "success"} 
                className={`p-2 mb-3 w-100 ${solicitud.estado === "Registrada" ? "text-dark" : "text-white"}`}
              >
                {solicitud.estado.toUpperCase()}
              </Badge>

              <hr />
              
              <h6 className="fw-bold text-muted small">Días de Gestión</h6>
              <p className="fs-4 fw-bold text-success mb-1">{calcularDias(solicitud.fecha_creacion)} días</p>
              <small className="text-muted d-block mb-3">Desde su apertura</small>

              <h6 className="fw-bold text-muted small">Municipio Jurisdicción</h6>
              <p className="fw-bold text-dark">{solicitud.municipio}</p>
            </Card>

            <Card className="p-3 shadow-sm rounded-4 border-0 bg-white">
              <h6 className="fw-bold text-muted small mb-3">Evidencias Adjuntas</h6>
              <ListGroup variant="flush" className="mb-3">
                {solicitud.multimedias && solicitud.multimedias.length > 0 ? (
                  solicitud.multimedias.map((m, idx) => (
                    <ListGroup.Item key={idx} className="bg-transparent px-0 border-0 d-flex align-items-center">
                      <i className={`bi ${m.tipo === "Imagen" ? "bi-image" : "bi-file-earmark-play"} text-success me-2`}></i>
                      <a href={m.url} target="_blank" rel="noreferrer" className="text-truncate small text-decoration-none text-dark">
                        Ver {m.tipo} {idx + 1}
                      </a>
                    </ListGroup.Item>
                  ))
                ) : (
                  <p className="small text-muted italic">Sin archivos adjuntos</p>
                )}
              </ListGroup>
              <Button variant="outline-success" size="sm" className="w-100">
                + Cargar Documento
              </Button>
            </Card>
          </div>

          {/* COLUMNA DERECHA: INFORMACIÓN DETALLADA */}
          <div className="col-lg-9 col-12">
            
            <Card className="p-4 shadow-sm mb-3 rounded-4 border-0 bg-white">
              <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-4">
                <span className="text-muted fw-bold">NÚMERO DE RADICADO</span>
                <span className="badge bg-dark fs-6">#{solicitud.radicado}</span>
              </div>

              <div className="row mb-4">
                <div className="col-md-6 mb-3">
                  <label className="text-muted small fw-bold d-block">ASUNTO</label>
                  <span className="text-dark fw-bold">{solicitud.nombre_solicitud}</span>
                </div>
                <div className="col-md-6 mb-3">
                  <label className="text-muted small fw-bold d-block">LOCALIZACIÓN (COORDENADAS)</label>
                  {solicitud.multimedias?.[0]?.latitud ? (
                     <a 
                       href={`https://www.google.com/maps?q=${solicitud.multimedias[0].latitud},${solicitud.multimedias[0].longitud}`} 
                       target="_blank" 
                       rel="noreferrer"
                       className="text-primary text-decoration-none fw-bold"
                     >
                       📍 Ver Ubicación en Google Maps
                     </a>
                  ) : <span className="text-muted">No registradas</span>}
                </div>
                <div className="col-md-6">
                  <label className="text-muted small fw-bold d-block">FECHA DE REGISTRO</label>
                  <span className="text-dark">{solicitud.fecha_creacion}</span>
                </div>
              </div>

              <div className="bg-light p-3 rounded-3">
                <label className="text-muted small fw-bold d-block mb-2">MOTIVOS / DESCRIPCIÓN</label>
                <p className="text-dark m-0" style={{ whiteSpace: 'pre-wrap' }}>
                  {solicitud.descripcion || "No hay una descripción detallada para este requerimiento."}
                </p>
              </div>
            </Card>

            <Card className="p-4 shadow-sm rounded-4 border-0 bg-white">
              <h6 className="fw-bold text-success mb-3">Registro de Actividades y Seguimiento</h6>
              <textarea
                className="form-control mb-3 border bg-light"
                rows="4"
                placeholder="Describa las acciones tomadas para resolver esta solicitud..."
                style={{ resize: "none" }}
              />

              <div className="d-flex justify-content-end gap-2">
                <Button variant="outline-dark">Generar PDF</Button>
                <Button variant="success" className="px-4">Guardar Actividad</Button>
              </div>
            </Card>
          </div>
        </div>
      </Card>
      
      <p className="text-center text-white-50 mt-4 small">
        Sistema de Gestión Ambiental - EcoDenuncias 2026
      </p>
    </div>
  );
};

export default DetalleSolicitud;