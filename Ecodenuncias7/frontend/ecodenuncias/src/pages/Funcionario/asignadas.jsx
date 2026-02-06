import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, Table, Form, Button, Badge } from "react-bootstrap";
import { FaEye, FaPlus, FaFileUpload, FaPaperPlane } from "react-icons/fa";
import apiClient from '../../api/client'; 

// Estilos
import "../../styles/DenunciasJefe.css"; 
import "../../styles/asignadas.css"; 

// Recursos
import iconoFuncionario from "../../assets/icons/funcionario.png";
import BarraSuperior from "../../components/barraSuperior";

const Asignadas = () => {
    const navigate = useNavigate();

    // ===============================
    // ESTADOS
    // ===============================
    const [userProfile, setUserProfile] = useState(null);
    const [busqueda, setBusqueda] = useState("");
    const [datos, setDatos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [paginaActual, setPaginaActual] = useState(1);
    const resultadosPorPagina = 5;

    const [asignacionActiva, setAsignacionActiva] = useState(null); 
    const [descripcion, setDescripcion] = useState('');
    const [archivoActa, setArchivoActa] = useState(null);
    const [archivoRespuesta, setArchivoRespuesta] = useState(null);
    const [idAsignacionRespuesta, setIdAsignacionRespuesta] = useState(null);

    // ===============================
    // CARGA DE DATOS
    // ===============================
    const cargarTodo = async () => {
        try {
            setCargando(true);
            const resProfile = await apiClient.get('/api/profile/');
            setUserProfile(resProfile.data);

            const response = await apiClient.get('/api/asignaciones/mis-asignaciones/');
            setDatos(response.data);
        } catch (error) {
            console.error("❌ Error en la carga:", error);
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarTodo();
    }, []);

    // ===============================
    // LÓGICA DE NEGOCIO
    // ===============================
    
    const enviarSeguimiento = async (a) => {
        if (!descripcion.trim()) {
            alert('Debes escribir la descripción del seguimiento');
            return;
        }
        try {
            const formData = new FormData();
            formData.append('requerimiento', a.requerimiento);
            formData.append('funcionario', a.funcionario);
            formData.append('descripcion', descripcion);
            if (archivoActa) formData.append('archivo_actas', archivoActa);

            await apiClient.post('/api/seguimientos/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            alert('Seguimiento guardado correctamente');
            setAsignacionActiva(null);
            setDescripcion('');
            setArchivoActa(null);
            cargarTodo();
        } catch (err) {
            alert('Error al enviar seguimiento');
        }
    };

    const enviarRespuesta = async (a) => {
        if (!archivoRespuesta) {
            alert('Debes seleccionar un archivo de respuesta primero');
            return;
        }
        try {
            const formData = new FormData();
            formData.append('requerimiento', a.requerimiento);
            formData.append('funcionario', a.funcionario);
            formData.append('seguimiento_requerimiento', a.ultimo_seguimiento_id || "");
            formData.append('archivo_respuesta', archivoRespuesta);

            await apiClient.post('/api/respuestas/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            alert('Respuesta cargada correctamente. Ahora puede enviar al jefe.');
            setArchivoRespuesta(null);
            setIdAsignacionRespuesta(null);
            cargarTodo();
        } catch (err) {
            alert('Error al cargar respuesta. Verifique que exista un seguimiento previo.');
        }
    };

    const enviarAlJefe = async (asignacion) => {
        if (!window.confirm("¿Estás seguro de enviar este requerimiento terminado al jefe?")) return;
        try {
            // 1. Actualizar el estado de la asignación
            await apiClient.patch(`/api/asignaciones/${asignacion.id}/`, {
                estado_asignacion: 'Contestada'
            });

            // 2. Actualizar el estado del requerimiento principal para el ciudadano
            // Esto asegura que el ciudadano vea "Respondida" y el PDF
            await apiClient.patch(`/api/requerimientos/${asignacion.requerimiento}/`, {
                estado: 'Respondida'
            });

            alert('Requerimiento enviado al jefe. El ciudadano ya puede visualizar la respuesta.');
            cargarTodo();
        } catch (err) {
            console.error(err);
            alert('Error al enviar al jefe');
        }
    };

    // ===============================
    // FILTRADO Y PAGINACIÓN
    // ===============================
    const resultadosFiltrados = datos.filter((item) => {
        const texto = busqueda.toLowerCase();
        return Object.values(item).some(val => String(val).toLowerCase().includes(texto));
    });

    const indiceUltimo = paginaActual * resultadosPorPagina;
    const indicePrimero = indiceUltimo - resultadosPorPagina;
    const datosPaginados = resultadosFiltrados.slice(indicePrimero, indiceUltimo);
    const totalPaginas = Math.ceil(resultadosFiltrados.length / resultadosPorPagina);

    return (
        <div className="jd-container" style={{ minHeight: "100vh"}}>
            <BarraSuperior />
            
            <header className="jd-header d-flex align-items-center">
                <img src={iconoFuncionario} width="50px" alt="icon" />
                <div className="ms-3">
                    <h1>GESTIÓN DE ASIGNADAS</h1>
                </div>
            </header>

            <main className="jd-main">
                <aside className="jd-sidebar">
                    <div className="jd-user">
                        <div className="jd-avatar">
                            {userProfile?.username?.charAt(0).toUpperCase() || "U"}
                        </div>
                        <h6>{userProfile?.username || "Usuario"}</h6>
                        <h6 className="text-success fw-bold">FUNCIONARIO</h6>
                    </div>
                    <nav className="jd-menu">
                        <button onClick={() => navigate("/funcionario/denuncias")}>Inicio</button>
                        <button className="active" onClick={() => navigate("/asignadas")}>Asignadas</button>
                        <button onClick={() => navigate("/profile")}>Perfil</button>
                        <button onClick={() => { localStorage.clear(); navigate("/login"); }}>Salir</button>
                    </nav>
                </aside>

                <div className="cont-denuncia w-100 p-4">
                    <Container fluid>
                        <Card className="border-0 shadow-sm p-4" style={{ borderRadius: "15px" }}>
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <h3 className="fw-bold m-0" style={{ color: "#2e7d32" }}>Listado de Requerimientos</h3>
                                <Button variant="outline-secondary" onClick={() => navigate('/funcionario/denuncias')}>
                                    ⬅ Volver al Panel
                                </Button>
                            </div>

                            <Row className="mb-4">
                                <Col md={4}>
                                    <Form.Control
                                        type="text"
                                        placeholder="Buscar por radicado o municipio..."
                                        value={busqueda}
                                        onChange={(e) => setBusqueda(e.target.value)}
                                        className="search-input"
                                    />
                                </Col>
                            </Row>

                            <div className="table-responsive">
                                <Table hover className="tabla-asignadas custom-table">
                                    <thead>
                                        <tr>
                                            <th>RADICADO</th>
                                            <th>FECHA ASIG.</th>
                                            <th>ESTADO</th>
                                            <th>SEGUIMIENTO Y RESPUESTA</th>
                                            <th>ACCIONES</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {cargando ? (
                                            <tr><td colSpan="5" className="text-center">Cargando datos...</td></tr>
                                        ) : datosPaginados.map((a) => (
                                            <tr key={a.id}>
                                                <td className="fw-bold text-primary">{a.radicado || 'N/A'}</td>
                                                <td>{new Date(a.fecha_asignacion).toLocaleDateString()}</td>
                                                <td>
                                                    <Badge bg={a.estado_asignacion === "Pendiente" ? "warning" : "success"}>
                                                        {a.estado_asignacion}
                                                    </Badge>
                                                </td>
                                                <td style={{ minWidth: "320px" }}>
                                                    {/* SECCIÓN SEGUIMIENTO */}
                                                    {asignacionActiva === a.id ? (
                                                        <div className="p-2 border rounded bg-light mb-2 shadow-sm">
                                                            <Form.Control 
                                                                as="textarea" rows={2} 
                                                                placeholder="Describa el avance..." 
                                                                value={descripcion}
                                                                onChange={e => setDescripcion(e.target.value)}
                                                                className="mb-2 form-control-sm"
                                                            />
                                                            <Form.Label className="small mb-1">Adjuntar Acta (opcional):</Form.Label>
                                                            <Form.Control type="file" size="sm" onChange={e => setArchivoActa(e.target.files[0])} />
                                                            <div className="mt-2 d-flex justify-content-end gap-2">
                                                                <Button size="sm" variant="success" onClick={() => enviarSeguimiento(a)}>Guardar</Button>
                                                                <Button size="sm" variant="outline-danger" onClick={() => setAsignacionActiva(null)}>Cancelar</Button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <Button size="sm" variant="outline-primary" className="mb-2 w-100" onClick={() => setAsignacionActiva(a.id)}>
                                                            <FaPlus className="me-1" /> Registrar Seguimiento
                                                        </Button>
                                                    )}

                                                    <hr className="my-2"/>

                                                    {/* SECCIÓN CARGA PDF */}
                                                    <div className="d-flex gap-1 align-items-center">
                                                        <Form.Control 
                                                            type="file" size="sm" 
                                                            accept=".pdf"
                                                            onChange={(e) => {
                                                                setArchivoRespuesta(e.target.files[0]);
                                                                setIdAsignacionRespuesta(a.id);
                                                            }} 
                                                        />
                                                        <Button 
                                                            size="sm" variant="info" 
                                                            disabled={idAsignacionRespuesta !== a.id}
                                                            onClick={() => enviarRespuesta(a)}
                                                            title="Subir PDF de respuesta"
                                                        >
                                                            <FaFileUpload color="white" />
                                                        </Button>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="d-flex flex-column gap-2">
                                                        <Button variant="outline-dark" size="sm" onClick={() => navigate(`/detalles/${a.radicado}`)}>
                                                            <FaEye className="me-1" /> Detalles
                                                        </Button>
                                                        
                                                        {/* BOTÓN FINAL: Solo se habilita si hay seguimiento y respuesta cargada */}
                                                        {a.tiene_seguimiento && a.tiene_respuesta && a.estado_asignacion === 'Pendiente' && (
                                                            <Button variant="success" size="sm" onClick={() => enviarAlJefe(a)}>
                                                                <FaPaperPlane className="me-1" /> ENVIAR AL JEFE
                                                            </Button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            </div>

                            <div className="d-flex justify-content-between align-items-center mt-4">
                                <Button variant="outline-success" onClick={() => setPaginaActual(p => p - 1)} disabled={paginaActual === 1}>Anterior</Button>
                                <span className="fw-bold">Página {paginaActual} de {totalPaginas}</span>
                                <Button variant="outline-success" onClick={() => setPaginaActual(p => p + 1)} disabled={paginaActual === totalPaginas}>Siguiente</Button>
                            </div>
                        </Card>
                    </Container>
                </div>
            </main>
        </div>
    );
};

export default Asignadas;