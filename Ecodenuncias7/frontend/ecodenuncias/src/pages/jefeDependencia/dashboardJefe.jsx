import React, { useEffect, useState, useCallback } from 'react';
import apiClient from '../../api/client';
import { getDependenciaDetalleCompleto } from '../../api/dependenciaDetalle';
import { Link } from "react-router-dom";

const DashboardJefe = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [asignandoId, setAsignandoId] = useState(null);
  const [funcionarioId, setFuncionarioId] = useState('');
  const [jefeId, setJefeId] = useState(null);

  const cargarDashboard = useCallback(async () => {
    try {
      const profileResponse = await apiClient.get('/api/profile/');
      const user = profileResponse.data;

      const jefesResponse = await apiClient.get('/api/jefe_dependencia/');
      const miRegistroJefe = jefesResponse.data.find(j =>
        j.usuario_username === user.username ||
        j.usuario?.username === user.username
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
      alert('Error al asignar: ' + (err.response?.data?.detail || 'Verifique los datos'));
    }
  };

  const archivarRequerimiento = async (requerimientoId) => {
    try {
        await apiClient.patch(`/api/requerimientos/${requerimientoId}/`, {
            estado: 'Archivado'
        });
        alert('Requerimiento archivado');
        cargarDashboard();
    } catch (err) {
        alert('Error al archivar');
    }
  };

  if (loading) return <div style={styles.center}>Cargando datos de dependencia...</div>;
  if (error) return <div style={styles.center}><h2>Error</h2><p>{error}</p></div>;

  const { dependencia, denunciasPermitidas, solicitudesPermitidas, funcionarios } = data;

  const todosRequerimientos = [
    ...denunciasPermitidas.map(d => ({ ...d, tipo: 'denuncia' })),
    ...solicitudesPermitidas.map(s => ({ ...s, tipo: 'solicitud' })),
  ];

  // 1. Inbox: Por asignar
  const requerimientosNuevos = todosRequerimientos.filter(r => r.estado === 'Registrada');
  
  // 2. En Proceso: Ya tienen funcionario trabajando
  const requerimientosEnProceso = todosRequerimientos.filter(r => r.estado === 'En Proceso' || r.estado === 'Asignada');
  
  // 3. Finalizados: El funcionario ya respondió
  const requerimientosTerminados = todosRequerimientos.filter(r => r.estado === 'Respondida');

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>🏢 Dependencia: {dependencia.nombre_dependencia}</h1>
        <p>Territorial: {dependencia.territorial_nombre}</p>
        <Link to="/profile" style={{color: 'white'}}>Ver mi Perfil</Link>
      </div>

      <div style={styles.resumen}>
        <Resumen titulo="Denuncias" valor={denunciasPermitidas.length} />
        <Resumen titulo="Solicitudes" valor={solicitudesPermitidas.length} />
        <Resumen titulo="Total" valor={todosRequerimientos.length} />
      </div>

      <div style={styles.layout}>
        <div style={styles.mainColumn}>
          
          <section style={styles.section}>
            <h2 style={styles.sectionTitle}>📥 Requerimientos por Asignar</h2>
            {requerimientosNuevos.length === 0 ? <p>No hay pendientes nuevos.</p> : 
              requerimientosNuevos.map(r => (
                <div key={r.id} style={{...styles.card, borderLeft: r.tipo === 'denuncia' ? '6px solid #d32f2f' : '6px solid #1976d2'}}>
                  <p><b>{r.tipo.toUpperCase()}:</b> {r.radicado}</p>
                  <p><b>Municipio:</b> {r.municipio_nombre}</p>
                  
                  {asignandoId === r.id ? (
                    <div style={{marginTop: '10px'}}>
                      <select 
                        style={styles.select} 
                        value={funcionarioId} 
                        onChange={e => setFuncionarioId(e.target.value)}
                      >
                        <option value="">Seleccione un funcionario...</option>
                        {funcionarios.map(f => (
                          <option key={f.id} value={f.id}>{f.usuario_username}</option>
                        ))}
                      </select>
                      <button style={styles.btnSuccess} onClick={() => asignarRequerimiento(r.requerimiento)}>Confirmar</button>
                      <button style={styles.btnCancel} onClick={() => setAsignandoId(null)}>Cancelar</button>
                    </div>
                  ) : (
                    <button style={styles.btnAssign} onClick={() => setAsignandoId(r.id)}>Asignar a Funcionario</button>
                  )}
                </div>
              ))
            }
          </section>

          <section style={styles.section}>
            <h2 style={styles.sectionTitle}>🧠 En Proceso (Seguimiento)</h2>
            {requerimientosEnProceso.length === 0 ? <p>No hay trámites activos.</p> : 
              requerimientosEnProceso.map(r => (
                <div key={r.id} style={styles.card}>
                  <p><b>Radicado:</b> {r.radicado}</p>
                  <p><b>Estado:</b> <span style={{color: '#f57c00'}}>{r.estado}</span></p>
                  <button style={styles.btnDetail}>Ver Avances</button>
                </div>
              ))
            }
          </section>

          <section style={styles.section}>
            <h2 style={styles.sectionTitle}>✅ Terminados (Para Archivar)</h2>
            {requerimientosTerminados.length === 0 ? <p>No hay terminados.</p> : 
              requerimientosTerminados.map(r => (
                <div key={r.id} style={styles.card}>
                  <p><b>Radicado:</b> {r.radicado}</p>
                  <p style={{color: 'green'}}><b>Respuesta cargada</b></p>
                  <div style={{display: 'flex', gap: '10px'}}>
                    <button style={styles.btnDetail}>Revisar Respuesta</button>
                    <button style={styles.btnSuccess} onClick={() => archivarRequerimiento(r.requerimiento)}>Archivar</button>
                  </div>
                </div>
              ))
            }
          </section>
        </div>

        <div style={styles.sideColumn}>
          <div style={styles.panel}>
            <h3>👥 Equipo de Trabajo</h3>
            <ul style={{listStyle: 'none', padding: 0}}>
              {funcionarios.map(f => (
                <li key={f.id} style={styles.funcItem}>👤 {f.usuario_username}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

const Resumen = ({ titulo, valor }) => (
  <div style={styles.resumenCard}>
    <h4>{titulo}</h4>
    <p style={{ fontSize: '28px', fontWeight: 'bold', margin: 0 }}>{valor}</p>
  </div>
);

const styles = {
  container: { padding: '30px', maxWidth: '1400px', margin: '0 auto', fontFamily: 'sans-serif' },
  header: { background: '#1b5e20', color: 'white', padding: '20px', borderRadius: '8px', marginBottom: '25px' },
  resumen: { display: 'flex', gap: '20px', marginBottom: '30px' },
  resumenCard: { flex: 1, background: 'white', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', textAlign: 'center' },
  layout: { display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '30px' },
  section: { marginBottom: '40px' },
  sectionTitle: { borderBottom: '2px solid #ddd', paddingBottom: '10px', marginBottom: '15px', color: '#333' },
  card: { background: 'white', padding: '15px', borderRadius: '8px', marginBottom: '15px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' },
  panel: { background: '#eee', padding: '15px', borderRadius: '8px' },
  funcItem: { padding: '8px 0', borderBottom: '1px solid #ccc' },
  select: { padding: '8px', width: '100%', marginBottom: '10px' },
  btnAssign: { background: '#ff9800', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer' },
  btnSuccess: { background: '#4caf50', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer', marginRight: '5px' },
  btnCancel: { background: '#9e9e9e', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer' },
  btnDetail: { background: '#1976d2', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer' },
  center: { textAlign: 'center', padding: '50px' }
};

export default DashboardJefe;