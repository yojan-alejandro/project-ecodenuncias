import React, { useEffect, useState } from 'react';
import { getTerritoriales } from '../../api/territoriales';

const ListarTerritoriales = () => {
  const [territoriales, setTerritoriales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargarTerritoriales = async () => {
      try {
        const data = await getTerritoriales();
        setTerritoriales(data);
        setLoading(false);
      } catch (err) {
        setError('No se pudieron cargar las territoriales. Verifica tu conexión o permisos.');
        setLoading(false);
      }
    };

    cargarTerritoriales();
  }, []);

  return (
    <div style={{ padding: '30px', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ color: '#1b5e20', marginBottom: '30px' }}>
        Territoriales Registradas
      </h1>

      {loading && (
        <p style={{ textAlign: 'center', fontSize: '18px' }}>
          Cargando territoriales...
        </p>
      )}

      {error && (
        <div style={{ color: 'red', background: '#ffebee', padding: '15px', borderRadius: '8px' }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {!loading && !error && territoriales.length === 0 && (
        <p style={{ textAlign: 'center', fontStyle: 'italic', color: '#666' }}>
          No hay territoriales registradas en el sistema.
        </p>
      )}

      {!loading && !error && territoriales.length > 0 && (
        <div style={{ display: 'grid', gap: '15px' }}>
          {territoriales.map((territorial) => (
            <div
              key={territorial.id}
              style={{
                padding: '20px',
                border: '1px solid #4caf50',
                borderRadius: '10px',
                backgroundColor: '#f8fff8',
                boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
              }}
            >
              <h3 style={{ margin: '0 0 10px 0', color: '#2e7d32' }}>
                {territorial.nombre_territorial}
              </h3>
              <small style={{ color: '#666' }}>ID: {territorial.id}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ListarTerritoriales;