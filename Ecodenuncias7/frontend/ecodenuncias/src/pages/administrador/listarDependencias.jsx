import React, { useEffect, useState } from 'react';
import { getDependencias } from '../../api/dependencias';

const ListarDependencias = () => {
  const [dependencias, setDependencias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargarDependencias = async () => {
      try {
        const data = await getDependencias();
        setDependencias(data);
        setLoading(false);
      } catch (err) {
        setError(err.message || 'Error al cargar las dependencias');
        setLoading(false);
      }
    };

    cargarDependencias();
  }, []);

  return (
    <div style={{ padding: '30px', maxWidth: '900px', margin: '0 auto' }}>
      <h1 style={{ color: '#1b5e20', marginBottom: '30px', textAlign: 'center' }}>
        Dependencias Registradas
      </h1>

      {loading && (
        <p style={{ textAlign: 'center', fontSize: '18px' }}>
          Cargando dependencias...
        </p>
      )}

      {error && (
        <div style={{ color: 'red', background: '#ffebee', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {!loading && !error && dependencias.length === 0 && (
        <p style={{ textAlign: 'center', fontStyle: 'italic', color: '#666' }}>
          No hay dependencias registradas en el sistema.
        </p>
      )}

      {!loading && !error && dependencias.length > 0 && (
        <div style={{ display: 'grid', gap: '20px' }}>
          {dependencias.map((dep) => (
            <div
              key={dep.id}
              style={{
                padding: '25px',
                border: '2px solid #388e3c',
                borderRadius: '12px',
                backgroundColor: '#e8f5e9',
                boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
              }}
            >
              <h2 style={{ margin: '0 0 10px 0', color: '#1b5e20' }}>
                {dep.nombre_dependencia}
              </h2>

              <p style={{ margin: '8px 0', fontSize: '16px' }}>
                <strong>Territorial:</strong> {dep.territorial_nombre || 'No asignada'}
              </p>

              <p style={{ margin: '8px 0' }}>
                <strong>Tipos de Denuncia que maneja:</strong>
                <br />
                <span style={{ color: '#d32f2f', fontWeight: '500' }}>
                  {dep.tipos_denuncia_display || 'Ninguno'}
                </span>
              </p>

              <p style={{ margin: '8px 0' }}>
                <strong>Tipos de Solicitud que maneja:</strong>
                <br />
                <span style={{ color: '#1976d2', fontWeight: '500' }}>
                  {dep.tipos_solicitud_display || 'Ninguno'}
                </span>
              </p>

              {dep.descripcion_dependencia && (
                <p style={{ marginTop: '15px', fontStyle: 'italic', color: '#555' }}>
                  {dep.descripcion_dependencia}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ListarDependencias;