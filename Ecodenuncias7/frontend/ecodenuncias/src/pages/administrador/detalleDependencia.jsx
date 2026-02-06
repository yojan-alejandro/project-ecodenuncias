// src/pages/administrador/DetalleDependencia.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDependenciaDetalleCompleto } from '../../api/dependenciaDetalle';

const DetalleDependencia = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargar = async () => {
      try {
        const resultado = await getDependenciaDetalleCompleto(id);
        setData(resultado);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    cargar();
  }, [id]);

  if (loading) return <div style={{textAlign: 'center', padding: '60px'}}>Cargando detalle completo...</div>;
  if (error) return <div style={{textAlign: 'center', color: 'red', padding: '60px'}}>
    <h3>Error</h3>
    <p>{error}</p>
    <button onClick={() => navigate(-1)}>← Volver</button>
  </div>;

  const { dependencia, jefes, funcionarios, denunciasPermitidas, solicitudesPermitidas } = data;

  return (
    <div style={{ padding: '40px', maxWidth: '1100px', margin: '0 auto' }}>
      <button onClick={() => navigate(-1)} style={{ marginBottom: '30px', padding: '12px 20px', background: '#4caf50', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
        ← Volver
      </button>

      <div style={{ padding: '40px', border: '3px solid #2e7d32', borderRadius: '15px', backgroundColor: '#f1f8e9', boxShadow: '0 8px 16px rgba(0,0,0,0.1)' }}>
        <h1 style={{ color: '#1b5e20' }}>{dependencia.nombre_dependencia}</h1>
        <p><strong>Territorial:</strong> {dependencia.territorial_nombre}</p>

        <div style={{ margin: '30px 0' }}>
          <h3 style={{ color: '#d32f2f' }}>Tipos de Denuncia que maneja</h3>
          <p style={{ fontWeight: 'bold' }}>{dependencia.tipos_denuncia_display || 'Ninguno'}</p>
        </div>

        <div style={{ margin: '30px 0' }}>
          <h3 style={{ color: '#1976d2' }}>Tipos de Solicitud que maneja</h3>
          <p style={{ fontWeight: 'bold' }}>{dependencia.tipos_solicitud_display || 'Ninguno'}</p>
        </div>

        <hr style={{ border: '1px dashed #4caf50', margin: '40px 0' }} />

        <h2 style={{ color: '#2e7d32' }}>Denuncias que le corresponden ({denunciasPermitidas.length})</h2>
        {denunciasPermitidas.length > 0 ? (
          <ul style={{ paddingLeft: '20px' }}>
            {denunciasPermitidas.map(d => (
              <li key={d.id} style={{ margin: '15px 0', padding: '10px', background: '#fff3e0', borderRadius: '6px' }}>
                <strong>Radicado:</strong> {d.radicado}<br />
                <strong>Tipo:</strong> {d.nombre_denuncia}<br />
                <strong>Municipio:</strong> {d.municipio_nombre}<br />
                <strong>Estado:</strong> {d.estado}<br />
                <small>Fecha: {d.fecha_creacion}</small>
              </li>
            ))}
          </ul>
        ) : (
          <p style={{ fontStyle: 'italic' }}>No hay denuncias que esta dependencia pueda manejar actualmente.</p>
        )}

        <h2 style={{ color: '#2e7d32', marginTop: '40px' }}>Solicitudes que le corresponden ({solicitudesPermitidas.length})</h2>
        {solicitudesPermitidas.length > 0 ? (
          <ul style={{ paddingLeft: '20px' }}>
            {solicitudesPermitidas.map(s => (
              <li key={s.id} style={{ margin: '15px 0', padding: '10px', background: '#e3f2fd', borderRadius: '6px' }}>
                <strong>Radicado:</strong> {s.radicado}<br />
                <strong>Tipo:</strong> {s.nombre_solicitud}<br />
                <strong>Municipio:</strong> {s.municipio_nombre}<br />
                <strong>Estado:</strong> {s.estado}<br />
                <small>Fecha: {s.fecha_creacion}</small>
              </li>
            ))}
          </ul>
        ) : (
          <p style={{ fontStyle: 'italic' }}>No hay solicitudes que esta dependencia pueda manejar actualmente.</p>
        )}

        <hr style={{ border: '1px dashed #4caf50', margin: '40px 0' }} />

        <h2 style={{ color: '#2e7d32' }}>Jefe y Funcionarios</h2>
        <p><strong>Jefe:</strong> {jefes.length > 0 ? jefes.map(j => j.usuario_username).join(', ') : 'Ninguno'}</p>
        <p><strong>Funcionarios:</strong> {funcionarios.length > 0 ? funcionarios.length : 'Ninguno'}</p>
      </div>
    </div>
  );
};

export default DetalleDependencia;