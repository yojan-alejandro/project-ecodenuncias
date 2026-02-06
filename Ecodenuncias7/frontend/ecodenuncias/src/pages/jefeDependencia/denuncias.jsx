import React, { useEffect, useState, useCallback } from 'react';
import apiClient from '../../api/client';
import { getDependenciaDetalleCompleto } from '../../api/dependenciaDetalle';
import { useNavigate } from "react-router-dom";
import BarraSuperior from "../../components/barraSuperior";

import "../../styles/DenunciasJefe.css";
import funcionarioIcon from "../../assets/icons/funcionario.png";

const DenunciasJefe = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  
  const [asignandoId, setAsignandoId] = useState(null);
  const [funcionarioId, setFuncionarioId] = useState('');
  const [jefeId, setJefeId] = useState(null);
  const [vista, setVista] = useState("denuncias"); 

  const navigate = useNavigate();

  const cargarDashboard = useCallback(async () => {
    try {
      const profileResponse = await apiClient.get('/api/profile/');
      setUserProfile(profileResponse.data);

      const jefesResponse = await apiClient.get('/api/jefe_dependencia/');
      const miRegistroJefe = jefesResponse.data.find(j =>
        j.usuario_username === profileResponse.data.username ||
        j.usuario?.username === profileResponse.data.username
      );

      if (!miRegistroJefe) {
        setError('No tienes permisos de Jefe de Dependencia.');
        setLoading(false);
        return;
      }

      setJefeId(miRegistroJefe.id);
      const detalle = await getDependenciaDetalleCompleto(miRegistroJefe.dependencia);
      setData(detalle);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError('Error al conectar con el servidor.');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarDashboard();
  }, [cargarDashboard]);

  // --- LÓGICA DE ASIGNACIÓN ---
  const asignarRequerimiento = async (requerimientoId) => {
    if (!funcionarioId) {
      alert('Por favor selecciona un funcionario');
      return;
    }
    try {
      const payload = {
        requerimiento: Number(requerimientoId),
        funcionario: Number(funcionarioId),
        jefe_dependencia: Number(jefeId),
        estado_asignacion: 'Pendiente',
      };
      await apiClient.post('/api/asignaciones/', payload);
      alert('Asignación realizada con éxito');
      setAsignandoId(null);
      setFuncionarioId('');
      cargarDashboard(); 
    } catch (err) {
      alert('Error: ' + (err.response?.data?.detail || 'Verifique los datos'));
    }
  };

  // --- LÓGICA DE ARCHIVADO ---
  const archivarRequerimiento = async (id) => {
    try {
      await apiClient.patch(`/api/requerimientos/${id}/`, {
        estado: 'Archivado'
      });
      alert('Requerimiento enviado al archivo con éxito');
      cargarDashboard();
    } catch (err) {
      alert('Error al archivar el requerimiento');
    }
  };

  if (loading) return <div className="jd-loading">Cargando panel de control...</div>;
  if (error) return <div className="jd-error"><h2>Error</h2><p>{error}</p></div>;

  const { dependencia, denunciasPermitidas, solicitudesPermitidas, funcionarios } = data;

  let requerimientosAMostrar = [];
  if (vista === "denuncias") requerimientosAMostrar = denunciasPermitidas;
  else if (vista === "solicitudes") requerimientosAMostrar = solicitudesPermitidas;
  else if (vista === "todos") requerimientosAMostrar = [...denunciasPermitidas, ...solicitudesPermitidas];

  return (
    <div className="jd-container">
      <BarraSuperior />

      <header className="jd-header d-flex align-items-center">
        <img src={funcionarioIcon} width="50px" alt="icon" />
        <div className="ms-3">
          <h1>JEFE DE DEPENDENCIA</h1>
        </div>
      </header>

      <main className="jd-main">
        <aside className="jd-sidebar">
          <div className="jd-user">
            <div className="jd-avatar">
              {userProfile?.username?.charAt(0).toUpperCase()}
            </div>
            <h6>{userProfile?.username || "Usuario"}</h6>
            <h6 className="text-success fw-bold">{dependencia.nombre_dependencia}</h6>
          </div>

          <nav className="jd-menu">
            <button onClick={() => setVista("denuncias")}>Inicio</button>
            <button 
              onClick={() => setVista("todos")} 
              className={vista === "todos" ? "active" : ""}
            >
              Requerimientos
            </button> 
            <button onClick={() => navigate("/profile")}>Perfil</button>
            <button onClick={() => {
              localStorage.clear();
              navigate("/login");
            }}>Salir</button>
          </nav>
        </aside>

        <div className="cont-denuncia">
          <section className="jd-tabs">
            <button className={vista === "denuncias" ? "active" : ""} onClick={() => setVista("denuncias")}>DENUNCIAS</button>
            <button className={vista === "solicitudes" ? "active" : ""} onClick={() => setVista("solicitudes")}>SOLICITUDES</button>
            <button className={vista === "funcionarios" ? "active" : ""} onClick={() => setVista("funcionarios")}>EQUIPO</button>
            <button className={vista === "estadisticas" ? "active" : ""} onClick={() => setVista("estadisticas")}>ESTADÍSTICAS</button>
          </section>

          {vista === "estadisticas" ? (
             <div className="p-4 bg-white rounded shadow"><h3>En desarrollo...</h3></div>
          ) : vista === "funcionarios" ? (
             <div className="jd-table shadow" style={{ maxHeight: '500px', overflowY: 'auto' }}>
               <h6 className="p-3 fw-bold">Equipo de Trabajo</h6>
               <table className="table">
                 <thead>
                   <tr><th>ID</th><th>Nombre</th><th>Estado</th></tr>
                 </thead>
                 <tbody>
                   {funcionarios.map(f => (
                     <tr key={f.id}>
                       <td>{f.id}</td>
                       <td>{f.usuario_username}</td>
                       <td><span className="badge bg-success">Activo</span></td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
          ) : (
            <div className="cont-cards">
              <section className="jd-cards">
                <div className="jd-card green">
                  <h5>REGISTRADAS</h5>
                  <h2>{requerimientosAMostrar.filter(r => r.estado === 'Registrada').length}</h2>
                </div>
                <div className="jd-card blue">
                  <h5>EN TRÁMITE</h5>
                  <h2>{requerimientosAMostrar.filter(r => r.estado === 'En Proceso' || r.estado === 'Asignada').length}</h2>
                </div>
                <div className="jd-card red">
                  <h5>RESPONDIDAS</h5>
                  <h2>{requerimientosAMostrar.filter(r => r.estado === 'Respondida').length}</h2>
                </div>
                <div className="jd-card total">
                  <h5>TOTAL VISTA</h5>
                  <h2>{requerimientosAMostrar.length}</h2>
                </div>
              </section>

              {/* TABLA CON SCROLL INTERNO Y GESTIÓN COMPLETA */}
              <section className="jd-table shadow mt-4">
                <h6 className="p-3 fw-bold">
                  {vista === "todos" ? "Todos los Requerimientos" : `Listado de ${vista}`}
                </h6>
                <div className="tabla-scroll-container" style={{ maxHeight: '450px', overflowY: 'auto' }}>
                    <table className="table table-hover align-middle">
                    <thead style={{ position: 'sticky', top: 0, background: '#f8f9fa', zIndex: 10 }}>
                        <tr>
                        <th>RADICADO</th>
                        <th>NOMBRE</th>
                        <th>MUNICIPIO</th>
                        <th>FECHA RECEPCIÓN</th>
                        <th>ESTADO</th>
                        <th>RESPONSABLE</th>
                        <th className="text-center">GESTIÓN</th>
                        </tr>
                    </thead>
                    <tbody>
                        {requerimientosAMostrar.map(r => (
                        <tr key={r.id}>
                            <td className="fw-bold">{r.radicado}</td>
                            <td>{r.categoria_nombre || "General"}</td>
                            <td>{r.municipio_nombre}</td>
                            <td>{r.fecha_creacion || "No registrada"}</td>
                            <td>
                              <span className={`badge-estado ${r.estado.toLowerCase().replace(/\s+/g, '-')}`}>
                                  {r.estado}
                              </span>
                            </td>
                            {/* <td>
                              {r.funcionario_username ? (
                                <span className="text-dark fw-bold">👤 {r.funcionario_username}</span>
                              ) : (
                                <span className="text-danger small">Sin asignar</span>
                              )}
                            </td> */}
                            
                            {/* hacer que funcione */}
                            <td>
                                {(() => {
                                    // Buscamos el nombre en diferentes posibles rutas del objeto
                                    const nombre = r.funcionario_username || 
                                                r.funcionario?.username || 
                                                r.nombre_responsable || 
                                                (r.asignacion_detalle && r.asignacion_detalle.funcionario_name);

                                    return nombre ? (
                                    <span className="text-dark fw-bold">👤 {nombre}</span>
                                    ) : (
                                    <span className="text-danger small">Sin asignar</span>
                                    );
                                })()}
                            </td>

                            <td className="text-center">
                              <div className="d-flex flex-column gap-2 align-items-center">
                                
                                <button 
                                  className="btn-ver-tabla w-100" 
                                  onClick={() => navigate(`/detalles/${r.radicado}`)}
                                >
                                  Ver Detalle
                                </button>

                                {/* LÓGICA DINÁMICA DE BOTONES SEGÚN ESTADO */}
                                {r.estado === 'Registrada' && (
                                  asignandoId === r.id ? (
                                    <div className="d-flex gap-1">
                                        <select 
                                          className="form-select form-select-sm"
                                          value={funcionarioId} 
                                          onChange={e => setFuncionarioId(e.target.value)}
                                        >
                                        <option value="">¿A quién?</option>
                                        {funcionarios.map(f => (
                                            <option key={f.id} value={f.id}>{f.usuario_username}</option>
                                        ))}
                                        </select>
                                        <button className="btn btn-sm btn-success" onClick={() => asignarRequerimiento(r.requerimiento)}>✔</button>
                                        <button className="btn btn-sm btn-danger" onClick={() => setAsignandoId(null)}>✖</button>
                                    </div>
                                  ) : (
                                    <button className="btn-asignar-tabla w-100" onClick={() => setAsignandoId(r.id)}>
                                      Asignar
                                    </button>
                                  )
                                )}

                                {r.estado === 'Respondida' && (
                                  <button 
                                    className="btn btn-sm btn-success w-100" 
                                    onClick={() => archivarRequerimiento(r.id)}
                                  >
                                    Archivar Case
                                  </button>
                                )}
                              </div>
                            </td>
                        </tr>
                        ))}
                    </tbody>
                    </table>
                </div>
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default DenunciasJefe;