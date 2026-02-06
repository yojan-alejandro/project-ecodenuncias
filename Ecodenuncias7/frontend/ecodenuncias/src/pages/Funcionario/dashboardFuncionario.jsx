import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';

const DashboardFuncionario = () => {
  const [asignaciones, setAsignaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Estado para controlar qué asignación se está editando (seguimiento)
  const [asignacionActiva, setAsignacionActiva] = useState(null);
  const [descripcion, setDescripcion] = useState('');
  const [archivoActa, setArchivoActa] = useState(null);

  // Estado para la respuesta (ahora asociado a un ID para evitar confusiones)
  const [archivoRespuesta, setArchivoRespuesta] = useState(null);
  const [idAsignacionRespuesta, setIdAsignacionRespuesta] = useState(null);

  const cargarAsignaciones = async () => {
    try {
      const res = await apiClient.get('/api/asignaciones/mis-asignaciones/');
      setAsignaciones(res.data);
    } catch (err) {
      setError('Error al cargar asignaciones');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarAsignaciones();
  }, []);

  const enviarSeguimiento = async () => {
    if (!descripcion.trim() || !asignacionActiva) {
      alert('Debes escribir la descripción del seguimiento');
      return;
    }

    try {
      const formData = new FormData();
      // Usamos los datos de la asignación seleccionada
      formData.append('requerimiento', asignacionActiva.requerimiento);
      formData.append('funcionario', asignacionActiva.funcionario);
      formData.append('descripcion', descripcion);

      if (archivoActa) {
        formData.append('archivo_actas', archivoActa);
      }

      await apiClient.post('/api/seguimientos/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      alert('Seguimiento guardado correctamente');
      
      // Limpiar estados
      setAsignacionActiva(null);
      setDescripcion('');
      setArchivoActa(null);
      cargarAsignaciones();

    } catch (err) {
      console.error(err.response?.data || err);
      alert('Error al enviar seguimiento');
    }
  };

  const enviarRespuesta = async (asignacion) => {
    if (!archivoRespuesta) {
      alert('Debes seleccionar un archivo de respuesta primero');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('requerimiento', asignacion.requerimiento);
      formData.append('funcionario', asignacion.funcionario);
      // Importante: Tu backend debe enviar este ID en el listado de asignaciones
      formData.append('seguimiento_requerimiento', asignacion.ultimo_seguimiento_id || "");
      formData.append('archivo_respuesta', archivoRespuesta);

      await apiClient.post('/api/respuestas/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      alert('Respuesta cargada correctamente');
      setArchivoRespuesta(null);
      setIdAsignacionRespuesta(null);
      cargarAsignaciones();

    } catch (err) {
      console.error(err.response?.data || err);
      alert('Error al cargar respuesta. Verifique que exista un seguimiento previo.');
    }
  };

  const enviarAlJefe = async (asignacionId) => {
    try {
      await apiClient.patch(`/api/asignaciones/${asignacionId}/`, {
        estado_asignacion: 'Contestada'
      });
      alert('Requerimiento enviado al jefe con éxito');
      cargarAsignaciones();
    } catch (err) {
      console.error(err.response?.data || err);
      alert('Error al enviar al jefe');
    }
  };

  if (loading) return <p style={styles.center}>Cargando dashboard...</p>;

  const pendientes = asignaciones.filter(a => a.estado_asignacion === 'Pendiente');
  const contestados = asignaciones.filter(a => a.estado_asignacion === 'Contestada');

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>Dashboard de Funcionario</h1>
      </div>

      <div style={styles.resumen}>
        <div style={styles.resumenCard}>
          <h4>Total Asignados</h4>
          <p style={{ fontSize: '32px', margin: 0 }}>{asignaciones.length}</p>
        </div>
      </div>

      <div style={styles.grid}>
        <div style={styles.panel}>
          <h2>Requerimientos en Trámite</h2>
          {pendientes.length === 0 ? <p>No hay pendientes.</p> : (
            pendientes.map(a => (
              <div key={a.id} style={styles.card}>
                <p><b>Radicado:</b> {a.radicado}</p>
                <p><b>Fecha:</b> {new Date(a.fecha_asignacion).toLocaleDateString()}</p>
                
                <hr />

                {/* SECCIÓN DE SEGUIMIENTO */}
                {asignacionActiva?.id === a.id ? (
                  <div style={styles.sectionForm}>
                    <h4>Nuevo Seguimiento</h4>
                    <textarea
                      style={styles.textarea}
                      placeholder="Escribe los avances..."
                      value={descripcion}
                      onChange={e => setDescripcion(e.target.value)}
                    />
                    <input
                      type="file"
                      onChange={e => setArchivoActa(e.target.files[0])}
                    />
                    <div style={{marginTop: '10px'}}>
                        <button style={styles.btnSuccess} onClick={enviarSeguimiento}>Guardar Seguimiento</button>
                        <button style={styles.btnCancel} onClick={() => setAsignacionActiva(null)}>Cancelar</button>
                    </div>
                  </div>
                ) : (
                  <button style={styles.btnPrimary} onClick={() => setAsignacionActiva(a)}>
                    + Añadir Seguimiento
                  </button>
                )}

                {/* SECCIÓN DE RESPUESTA */}
                <div style={{...styles.sectionForm, marginTop: '15px', borderTop: '1px solid #eee', paddingTop: '10px'}}>
                  <h4>Cargar Respuesta Final</h4>
                  <input
                    type="file"
                    onChange={(e) => {
                        setArchivoRespuesta(e.target.files[0]);
                        setIdAsignacionRespuesta(a.id);
                    }}
                  />
                  <button
                    style={styles.btnPrimary}
                    disabled={idAsignacionRespuesta !== a.id}
                    onClick={() => enviarRespuesta(a)}
                  >
                    Subir Respuesta
                  </button>
                </div>

                {/* BOTÓN FINAL AL JEFE */}
                {a.tiene_seguimiento && a.tiene_respuesta && (
                  <button
                    style={{...styles.btnSuccess, width: '100%', marginTop: '20px', fontWeight: 'bold'}}
                    onClick={() => enviarAlJefe(a.id)}
                  >
                    ENVIAR TERMINADO AL JEFE
                  </button>
                )}
              </div>
            ))
          )}

          <h2 style={{ marginTop: '40px' }}>Enviados a Revisión (Jefe)</h2>
          {contestados.map(a => (
            <div key={a.id} style={{...styles.card, opacity: 0.8}}>
              <p><b>Radicado:</b> {a.radicado}</p>
              <p style={{color: 'green'}}><b>Estado:</b> {a.estado_asignacion}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { padding: '40px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'Arial, sans-serif' },
  header: { background: '#2e7d32', color: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px' },
  resumen: { marginBottom: '20px' },
  resumenCard: { background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', width: '200px', textAlign: 'center' },
  grid: { display: 'block' },
  panel: { background: '#f9f9f9', padding: '20px', borderRadius: '8px' },
  card: { background: '#fff', padding: '20px', borderRadius: '8px', marginBottom: '20px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' },
  sectionForm: { display: 'flex', flexDirection: 'column', gap: '10px' },
  textarea: { width: '100%', minHeight: '80px', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' },
  btnPrimary: { padding: '10px 15px', background: '#0277bd', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginTop: '5px' },
  btnSuccess: { padding: '10px 15px', background: '#2e7d32', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  btnCancel: { padding: '10px 15px', background: '#d32f2f', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginLeft: '5px' },
  center: { textAlign: 'center', marginTop: '50px' }
};

export default DashboardFuncionario;