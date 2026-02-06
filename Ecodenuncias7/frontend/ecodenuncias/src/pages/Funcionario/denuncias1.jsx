import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Card } from "react-bootstrap";
import apiClient from '../../api/client'; 
import {
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";

// Estilos
import "../../styles/DenunciasJefe.css"; 
import "../../styles/Denuncias1.css";

// Recursos
import iconoFuncionario from "../../assets/icons/funcionario.png";
import BarraSuperior from "../../components/barraSuperior";

const Denuncias1 = () => {
    const navigate = useNavigate();
    const [userProfile, setUserProfile] = useState(null);

    // Datos reales (puedes conectar esto a tu API de requerimientos luego)
    // Para que las tarjetas funcionen, extraemos los datos de dataPie
    const dataPie = [
        { name: "Pendientes", value: 28 },
        { name: "Resueltas", value: 15 },
        { name: "En Trámite", value: 9 },
        { name: "Vencidas", value: 2 },
    ];

    const stats = {
        pendientes: dataPie.find(d => d.name === "Pendientes")?.value || 0,
        resueltas: dataPie.find(d => d.name === "Resueltas")?.value || 0,
        tramite: dataPie.find(d => d.name === "En Trámite")?.value || 0,
        vencidas: dataPie.find(d => d.name === "Vencidas")?.value || 0,
        total: 28 + 15 + 9 + 2 // Suma de todos
    };

    const COLORS = ["#ffc107", "#28a745", "#00bcd4", "#dc3545"];

    const dataBar = [
        { mes: "Ene", Asignadas: 120, Resueltas: 100 },
        { mes: "Feb", Asignadas: 80, Resueltas: 70 },
        { mes: "Mar", Asignadas: 60, Resueltas: 50 },
        { mes: "Abr", Asignadas: 100, Resueltas: 80 },
        { mes: "May", Asignadas: 140, Resueltas: 110 },
        { mes: "Jun", Asignadas: 90, Resueltas: 70 },
    ];

    const cumplimiento = 90;

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await apiClient.get('/api/profile/');
                setUserProfile(response.data);
            } catch (err) {
                console.error("Error cargando perfil", err);
            }
        };
        fetchProfile();
    }, []);

    return (
        <div className="jd-container" style={{ minHeight: "100vh" }}>
            <BarraSuperior />
            
            <header className="jd-header d-flex align-items-center">
                <img src={iconoFuncionario} width="50px" alt="icon" />
                <div className="ms-3">
                    <h1>FUNCIONARIO</h1>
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
                        <button className="active" onClick={() => navigate("/funcionario/denuncias")}>Inicio</button>
                        <button onClick={() => navigate("/asignadas")}>Asignadas</button>
                        <button onClick={() => {}}>Notificaciones</button>
                        <button onClick={() => navigate("/profile")}>Perfil</button>
                        <button onClick={() => {
                            localStorage.clear();
                            navigate("/login");
                        }}>Salir</button>
                    </nav>
                </aside>

                <div className="cont-denuncia w-100">
                    <Container fluid>
                        
                        {/* NUEVAS TARJETAS ESTILO JEFE CON DATOS REALES */}
                        <section className="jd-cards mb-5">
                            <div className="jd-card green">
                                <h5>PENDIENTES</h5>
                                <h2>{stats.pendientes}</h2>
                            </div>
                            <div className="jd-card blue">
                                <h5>EN TRÁMITE</h5>
                                <h2>{stats.tramite}</h2>
                            </div>
                            <div className="jd-card red">
                                <h5>VENCIDAS</h5>
                                <h2>{stats.vencidas}</h2>
                            </div>
                            <div className="jd-card total">
                                <h5>TOTAL VISTA</h5>
                                <h2>{stats.total}</h2>
                            </div>
                        </section>

                        {/* Gráficos (Se mantienen igual) */}
                        <Row className="g-4 mb-4">
                            <Col lg={4}>
                                <Card className="border-0 shadow-sm p-3 h-100" style={{ borderRadius: "15px" }}>
                                    <Card.Title className="text-center mb-4 small fw-bold">Estado de Denuncias</Card.Title>
                                    <ResponsiveContainer width="100%" height={250}>
                                        <PieChart>
                                            <Pie data={dataPie} cx="50%" cy="50%" outerRadius={80} dataKey="value">
                                                {dataPie.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </Card>
                            </Col>
                            <Col lg={4}>
                                <Card className="border-0 shadow-sm p-3 h-100" style={{ borderRadius: "15px" }}>
                                    <Card.Title className="text-center mb-4 small fw-bold">Asignación Mensual</Card.Title>
                                    <ResponsiveContainer width="100%" height={250}>
                                        <BarChart data={dataBar} margin={{ left: -25 }}>
                                            <XAxis dataKey="mes" fontSize={11} />
                                            <YAxis fontSize={11} />
                                            <Tooltip />
                                            <Legend />
                                            <Bar dataKey="Asignadas" fill="#28a745" barSize={12} radius={[4, 4, 0, 0]} />
                                            <Bar dataKey="Resueltas" fill="#ff00aa" barSize={12} radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </Card>
                            </Col>
                            <Col lg={4}>
                                <Card className="border-0 shadow-sm p-3 h-100 text-center" style={{ borderRadius: "15px" }}>
                                    <Card.Title className="mb-4 small fw-bold">Cumplimiento de Plazos</Card.Title>
                                    <div className="d-flex flex-column align-items-center justify-content-center h-100">
                                        <div className="gauge-arc" style={{ width: "160px", height: "80px", overflow: "hidden", position: "relative" }}>
                                            <div className="gauge-fill" style={{ 
                                                width: "160px", height: "160px", borderRadius: "50%", 
                                                border: "20px solid #28a745", transform: `rotate(${(cumplimiento / 100) * 180}deg)`,
                                                borderBottomColor: "transparent", borderLeftColor: "transparent",
                                                position: "absolute", top: 0, left: 0
                                            }}></div>
                                        </div>
                                        <h3 className="mt-3 fw-bold">{cumplimiento}%</h3>
                                    </div>
                                </Card>
                            </Col>
                        </Row>

                        <div className="mt-4 pb-4">
                            <h4 className="fw-bold mb-3">Notificaciones</h4>
                            <Card className="border-0 shadow-sm" style={{ borderRadius: "15px", overflow: "hidden" }}>
                                <textarea
                                    className="form-control border-0 p-4"
                                    rows="4"
                                    placeholder="Sin nuevas notificaciones..."
                                    style={{ backgroundColor: "#fff", resize: "none" }}
                                    readOnly
                                ></textarea>
                            </Card>
                        </div>
                    </Container>
                </div>
            </main>
        </div>
    );
};

export default Denuncias1;