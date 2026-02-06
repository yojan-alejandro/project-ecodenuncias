import React, { useEffect, useState } from 'react';
import { getMunicipios } from '../../api/municipios';

const ListarMunicipios = () => {
  const [municipios, setMunicipios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargarMunicipios = async () => {
      try {
        const data = await getMunicipios();
        setMunicipios(data);
        setLoading(false);
      } catch (err) {
        setError(err.message || 'Error al cargar los municipios');
        setLoading(false);
      }
    };

    cargarMunicipios();
  }, []);

  return (
    <div style={{ padding: '30px', maxWidth: '900px', margin: '0 auto' }}>
      <h1 style={{ color: '#1b5e20', marginBottom: '30px', textAlign: 'center' }}>
        Municipios Registrados
      </h1>

      {loading && (
        <p style={{ textAlign: 'center', fontSize: '18px' }}>
          Cargando municipios...
        </p>
      )}

      {error && (
        <div style={{ color: 'red', background: '#ffebee', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {!loading && !error && municipios.length === 0 && (
        <p style={{ textAlign: 'center', fontStyle: 'italic', color: '#666' }}>
          No hay municipios registrados en el sistema.
        </p>
      )}

      {!loading && !error && municipios.length > 0 && (
        <div style={{ display: 'grid', gap: '18px' }}>
          {municipios.map((mun) => (
            <div
              key={mun.id}
              style={{
                padding: '20px',
                border: '2px solid #43a047',
                borderRadius: '12px',
                backgroundColor: '#e8f5e9',
                boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
              }}
            >
              <h2 style={{ margin: '0 0 10px 0', color: '#1b5e20', fontSize: '20px' }}>
                {mun.nombre_municipio}
              </h2>

              <p style={{ margin: '8px 0', fontSize: '16px' }}>
                <strong>Territorial:</strong>{' '}
                <span style={{ color: '#2e7d32', fontWeight: '600' }}>
                  {mun.territorial_nombre || 'No asignada'}
                </span>
              </p>

              <small style={{ color: '#666' }}>ID: {mun.id}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ListarMunicipios;