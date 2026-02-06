import { useParams, useNavigate } from "react-router-dom";
import React, { useEffect, useState, useRef } from "react";
import {
  Container, Row, Col, Card, Button, Modal, Form, Spinner, Alert
} from "react-bootstrap";

import "../../styles/DenunciasJefe.css";
import "../../styles/detalle.css";
import iconoFuncionario from "../../assets/icons/funcionario.png"

import { getDenunciaByRadicado } from "../../api/radicado";
import { actualizarDenuncia } from "../../api/actualizarDenuncia";
import apiClient from '../../api/client'; 
import BarraSuperior from "../../components/barraSuperior";

const Detalles = () => {
  const { radicado } = useParams();
  const navigate = useNavigate();

  const [denuncia, setDenuncia] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userProfile, setUserProfile] = useState(null);

  const [showAgregarActividad, setShowAgregarActividad] = useState(false);
  const [nuevaActividad, setNuevaActividad] = useState("");
  const [guardando, setGuardando] = useState(false);

  const [showSeguimientoModal, setShowSeguimientoModal] = useState(false);
  const [descripcionSeguimiento, setDescripcionSeguimiento] = useState("");
  const [archivoActa, setArchivoActa] = useState(null);
  const [guardandoSeguimiento, setGuardandoSeguimiento] = useState(false);

  const [archivoRespuesta, setArchivoRespuesta] = useState(null);
  const [subiendoRespuesta, setSubiendoRespuesta] = useState(false);

  const fileInputRef = useRef(null);

  const loadData = async () => {
    try {
      const [denunciaData, profileRes] = await Promise.all([
        getDenunciaByRadicado(radicado),
        apiClient.get('/api/profile/')
      ]);
      setDenuncia(denunciaData);
      setUserProfile(profileRes.data);
    } catch (err) {
      setError("No se pudo cargar la información necesaria.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [radicado]);

  const handleGuardarSeguimiento = async () => {
    if (!descripcionSeguimiento.trim()) return alert("Debe escribir la descripción del seguimiento");
    setGuardandoSeguimiento(true);
    try {
      const formData = new FormData();
      formData.append('requerimiento', denuncia.id_asignacion || denuncia.id);
      formData.append('funcionario', userProfile.id);
      formData.append('descripcion', descripcionSeguimiento);
      if (archivoActa) formData.append('archivo_actas', archivoActa);

      await apiClient.post('/api/seguimientos/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      alert('Seguimiento guardado correctamente');
      setShowSeguimientoModal(false);
      setDescripcionSeguimiento('');
      setArchivoActa(null);
      loadData();
    } catch (err) {
      alert('Error al enviar seguimiento');
    } finally {
      setGuardandoSeguimiento(false);
    }
  };

  const handleSubirRespuesta = async () => {
    if (!archivoRespuesta) return alert('Debes seleccionar un archivo primero');
    setSubiendoRespuesta(true);
    try {
      const formData = new FormData();
      formData.append('requerimiento', denuncia.id_asignacion || denuncia.id);
      formData.append('funcionario', userProfile.id);
      formData.append('seguimiento_requerimiento', denuncia.ultimo_seguimiento_id || "");
      formData.append('archivo_respuesta', archivoRespuesta);

      await apiClient.post('/api/respuestas/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      alert('Respuesta cargada correctamente');
      setArchivoRespuesta(null);
      loadData();
    } catch (err) {
      alert('Error al cargar respuesta.');
    } finally {
      setSubiendoRespuesta(false);
    }
  };

  const handleEnviarAlJefe = async () => {
    try {
      await apiClient.patch(`/api/asignaciones/${denuncia.id_asignacion}/`, {
        estado_asignacion: 'Contestada'
      });
      alert('Requerimiento enviado al jefe con éxito');
      navigate("/asignadas");
    } catch (err) {
      alert('Error al enviar al jefe');
    }
  };

  const handleGuardarActividad = async () => {
    if (!nuevaActividad.trim()) return alert("Debe escribir una actividad.");
    setGuardando(true);
    const result = await actualizarDenuncia(denuncia.radicado, denuncia.tipo_denuncia, nuevaActividad);
    setGuardando(false);
    if (result.success) {
      setShowAgregarActividad(false);
      setNuevaActividad("");
      loadData();
    } else {
      alert("Error: " + result.error);
    }
  };

  const renderEstadoBadge = (estado) => {
    const clases = { Pendiente: "bg-warning", "En Proceso": "bg-info", Resuelto: "bg-success" };
    return <span className={`badge ${clases[estado] || "bg-secondary"} p-2`}>{estado}</span>;
  };

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <Spinner animation="border" variant="success" />
    </div>
  );

  if (error || !denuncia) return <h2 className="text-danger text-center mt-5">{error}</h2>;

  return (
    <div className="jd-container" style={{ minHeight: "100vh" }}>
      <BarraSuperior />
      <header className="jd-header d-flex align-items-center">
        <img src={iconoFuncionario} width="50px" alt="icon" />
        <div className="ms-3"><h1>DETALLES DEL RADICADO</h1></div>
      </header>

      <main className="jd-main">
        <aside className="jd-sidebar">
          <div className="jd-user">
            <div className="jd-avatar">{userProfile?.username?.charAt(0).toUpperCase()}</div>
            <h6>{userProfile?.username}</h6>
            <h6 className="text-success fw-bold">FUNCIONARIO</h6>
          </div>
          <nav className="jd-menu">
            <button onClick={() => navigate("/funcionario/denuncias")}>Inicio</button>
            <button onClick={() => navigate("/asignadas")}>Asignadas</button>
            <button onClick={() => navigate("/profile")}>Perfil</button>
            <button onClick={() => { localStorage.clear(); navigate("/login"); }}>Salir</button>
          </nav>
        </aside>

        <div className="cont-denuncia w-100 p-4">
          <Container fluid>
            <Card className="border-0 shadow-sm" style={{ borderRadius: "15px", overflow: "hidden" }}>
              <Card.Header className="bg-white border-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                <h3 className="fw-bold m-0 text-success">Radicado: {denuncia.radicado}</h3>
                <Button variant="outline-secondary" size="sm" onClick={() => navigate("/asignadas")}>⬅ Regresar</Button>
              </Card.Header>
              
              <Card.Body className="p-4">
                <Row className="g-4">
                  <Col lg={4}>
                    <Card className="h-100 border-0 bg-light p-3" style={{ borderRadius: "12px" }}>
                      <div className="mb-4">
                        <label className="text-muted small fw-bold d-block mb-1">ESTADO ACTUAL</label>
                        {renderEstadoBadge(denuncia.estado_asignacion || denuncia.estado)}
                      </div>
                      <div className="mb-3">
                        <h6 className="fw-bold">Información de Control</h6>
                        <hr className="my-2" />
                        <p className="mb-1"><strong>Usuario:</strong> </p>
                        <p className="mb-1"><strong>Requerimiento:</strong> {denuncia.tipo_denuncia}</p>
                        <p className="mb-1"><strong>Categoria:</strong> {denuncia.denunciante}</p>
                        <p className="mb-1"><strong>Días abierta:</strong> {denuncia.dias_abierta}</p>
                        <p className="mb-1"><strong>Expira el:</strong> {denuncia.fecha_expira}</p>
                      </div>

                      {/* SECCIÓN ACTUALIZADA DE ADJUNTOS */}
                      <Card className="sub-card adjuntos-card mt-auto">
                        <Card.Body className="d-flex flex-column">

                          <h5 className="sub-card-title titulo-adjuntos">Adjuntos</h5>

                          <div className="scroll-content-container">
                            {Array.isArray(denuncia.multimedias) && denuncia.multimedias.length > 0 ? (
                              denuncia.multimedias.map((m, idx) => {
                                  const raw = m.url || m.url_file || "";
                                  const baseURL = apiClient.defaults.baseURL?.replace(/\/$/, "");
                                  const url = raw.startsWith("http")
                                    ? raw
                                    : `${baseURL}${raw}`;


                                const esImagen = /\.(jpg|jpeg|png|gif|webp)$/i.test(url);
                                const esVideo = /\.(mp4|mov|avi|mkv)$/i.test(url);

                                return (
                                  <div key={idx} className="mb-4 text-center">
                                    {esImagen && (
                                      <img
                                        src={url}
                                        alt={`Evidencia ${idx + 1}`}
                                        style={{
                                          width: "100%",
                                          maxWidth: "250px",
                                          borderRadius: 10,
                                          border: "2px solid #4caf50"
                                        }}
                                      />
                                    )}

                                    {esVideo && (
                                      <video
                                        controls
                                        autoPlay
                                        loop
                                        muted
                                        style={{
                                          width: "100%",
                                          maxWidth: "250px",
                                          borderRadius: 10,
                                          border: "2px solid #2196f3"
                                        }}
                                      >
                                        <source src={url} type="video/mp4" />
                                      </video>
                                    )}

                                    {!esImagen && !esVideo && <em>Archivo no compatible</em>}

                                    {(m.latitud && m.longitud) ? (
                                      <a
                                        className="btn btn-outline-secondary btn-sm mt-3"
                                        href={`https://www.google.com/maps?q=${m.latitud},${m.longitud}`}
                                        target="_blank"
                                        rel="noreferrer"
                                      >
                                        📍 Ver ubicación en Google Maps
                                      </a>
                                    ) : (
                                      <small className="d-block mt-2">Sin ubicación</small>
                                    )}

                                    <small style={{ display: "block", marginTop: 6 }}>
                                      Subido: {m.fecha ?? "Sin fecha"}
                                    </small>
                                  </div>
                                );
                              })
                            ) : (
                              <em>No hay multimedia disponible</em>
                            )}
                          </div>

                        </Card.Body>
                      </Card>
                    </Card>
                    </Col>
                    {/* </Card> */}
                  {/* </Col> */}

                  <Col lg={8}>
                    {/* ... Resto del contenido igual (Descripción, Seguimiento, Respuesta, Enviar al Jefe) ... */}
                    <Card className="border-0 shadow-sm mb-4" style={{ backgroundColor: "#f8fafc" }}>
                      <Card.Body>
                        <h5 className="fw-bold text-success mb-3">Descripción del Caso</h5>
                        <Form.Control as="textarea" rows={3} readOnly value={denuncia.descripcion} className="bg-white border-0" style={{ resize: "none" }} />
                      </Card.Body>
                    </Card>

                    <Card className="border-0 shadow-sm mb-4 border-start border-success border-4">
                      <Card.Body>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <h5 className="fw-bold text-success m-0">1. Seguimiento y Avances (Acta)</h5>
                          <Button variant="success" size="sm" onClick={() => setShowSeguimientoModal(true)}>+ Nuevo Seguimiento</Button>
                        </div>
                        <p className="text-muted small">Registre aquí los avances oficiales y adjunte el acta correspondiente.</p>
                      </Card.Body>
                    </Card>

                    <Card className="border-0 shadow-sm mb-4 border-start border-primary border-4">
                      <Card.Body>
                        <h5 className="fw-bold text-primary mb-3">2. Cargar Respuesta Final</h5>
                        <Row className="align-items-center">
                          <Col md={8}>
                            <Form.Control type="file" onChange={(e) => setArchivoRespuesta(e.target.files[0])} />
                          </Col>
                          <Col md={4}>
                            <Button variant="primary" className="w-100" disabled={!archivoRespuesta || subiendoRespuesta} onClick={handleSubirRespuesta}>
                              {subiendoRespuesta ? <Spinner size="sm" animation="border" /> : "Subir Respuesta"}
                            </Button>
                          </Col>
                        </Row>
                        {denuncia.tiene_respuesta && <Alert variant="success" className="mt-2 py-1 small">✓ Respuesta cargada en el sistema</Alert>}
                      </Card.Body>
                    </Card>

                    {(denuncia.tiene_seguimiento && denuncia.tiene_respuesta) && (
                      <Card className="border-0 shadow-sm bg-success text-white">
                        <Card.Body className="d-flex justify-content-between align-items-center">
                          <div>
                            <h5 className="m-0 fw-bold">¿Desea finalizar el trámite?</h5>
                            <small>Se enviará la respuesta cargada al Jefe para su revisión.</small>
                          </div>
                          <Button variant="light" className="fw-bold text-success" onClick={handleEnviarAlJefe}>ENVIAR AL JEFE</Button>
                        </Card.Body>
                      </Card>
                    )}
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Container>
        </div>
      </main>

      {/* MODAL ACTIVIDAD (EXISTENTE) */}
      <Modal show={showAgregarActividad} onHide={() => setShowAgregarActividad(false)} centered>
        <Modal.Header closeButton><Modal.Title>Nueva Actividad</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form.Control as="textarea" rows={5} value={nuevaActividad} onChange={(e) => setNuevaActividad(e.target.value)} className="bg-light border-0" />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="success" onClick={handleGuardarActividad} disabled={guardando}>Guardar Actividad</Button>
        </Modal.Footer>
      </Modal>

      {/* MODAL SEGUIMIENTO (NUEVO) */}
      <Modal show={showSeguimientoModal} onHide={() => setShowSeguimientoModal(false)} centered>
        <Modal.Header closeButton className="border-0"><Modal.Title className="fw-bold">Registrar Seguimiento</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label className="text-muted small fw-bold">DESCRIPCIÓN DEL AVANCE</Form.Label>
            <Form.Control as="textarea" rows={4} value={descripcionSeguimiento} onChange={(e) => setDescripcionSeguimiento(e.target.value)} placeholder="Ej: Se realizó visita técnica..." className="bg-light border-0" />
          </Form.Group>
          <Form.Group>
            <Form.Label className="text-muted small fw-bold">ADJUNTAR ACTA (PDF)</Form.Label>
            <Form.Control type="file" onChange={(e) => setArchivoActa(e.target.files[0])} />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer className="border-0">
          <Button variant="light" onClick={() => setShowSeguimientoModal(false)}>Cancelar</Button>
          <Button variant="success" onClick={handleGuardarSeguimiento} disabled={guardandoSeguimiento}>
            {guardandoSeguimiento ? <Spinner size="sm" animation="border" /> : "Guardar Seguimiento"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Detalles;