// src/pages/administrador/GestionRoles.jsx
import React, { useEffect, useState } from 'react';
import { getRoles, createRol, updateRol, deleteRol } from '../../api/roles';

const GestionRoles = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [nombreEditado, setNombreEditado] = useState('');

  const opcionesRol = [
    'usuario',
    'admin',
    'funcionario',
    'jefe_dependencia'
  ];

  useEffect(() => {
    cargarRoles();
  }, []);

  const cargarRoles = async () => {
    try {
      const data = await getRoles();
      setRoles(data);
      setLoading(false);
    } catch (err) {
      setError('Error al cargar roles');
      setLoading(false);
    }
  };

  const handleCrear = async (e) => {
    e.preventDefault();
    if (!nuevoNombre.trim()) return;

    try {
      await createRol(nuevoNombre.trim());
      setNuevoNombre('');
      cargarRoles();
    } catch (err) {
      alert('Error al crear rol');
    }
  };

  const handleEditar = async (id) => {
    if (!nombreEditado.trim()) return;

    try {
      await updateRol(id, nombreEditado.trim());
      setEditandoId(null);
      cargarRoles();
    } catch (err) {
      alert('Error al actualizar rol');
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Seguro que quieres eliminar este rol?')) return;

    try {
      await deleteRol(id);
      cargarRoles();
    } catch (err) {
      alert('Error al eliminar rol');
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '900px', margin: '0 auto' }}>
      <h1 style={{ color: '#1b5e20', textAlign: 'center', marginBottom: '40px' }}>
        Gestión de Roles
      </h1>

      {/* Crear nuevo rol */}
      <div style={{ marginBottom: '50px', padding: '25px', background: '#e8f5e9', borderRadius: '12px' }}>
        <h2>Crear Nuevo Rol</h2>
        <form onSubmit={handleCrear} style={{ display: 'flex', gap: '15px', alignItems: 'end' }}>
          <div>
            <label>Nombre del rol</label>
            <select
              value={nuevoNombre}
              onChange={(e) => setNuevoNombre(e.target.value)}
              style={{ padding: '12px', width: '300px', borderRadius: '6px', border: '1px solid #4caf50' }}
              required
            >
              <option value="">Seleccionar rol</option>
              {opcionesRol.map(op => (
                <option key={op} value={op}>
                  {op}
                </option>
              ))}
            </select>
            <br />
            <br />
            {/* Sin funcionar */}
            {/* <label>Grupo al que pertenece</label>
            <select>
                <option value="">Seleccione el grupo</option>
                {opcionesGrup.map(op => (
                    <option key={op} value={op}>
                        {op}
                    </option>
                ))}
            </select> */}

          </div>
          <button type="submit" style={{ padding: '12px 25px', background: '#4caf50', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            Crear Rol
          </button>
        </form>
      </div>

      {/* Listado de roles existentes */}
      <h2>Roles Existentes</h2>
      {loading ? (
        <p>Cargando roles...</p>
      ) : error ? (
        <p style={{ color: 'red' }}>{error}</p>
      ) : roles.length === 0 ? (
        <p style={{ fontStyle: 'italic' }}>No hay roles registrados.</p>
      ) : (
        <div style={{ display: 'grid', gap: '20px' }}>
          {roles.map((rol) => (
            <div key={rol.id} style={{ padding: '25px', background: '#f1f8e9', borderRadius: '12px', border: '2px solid #4caf50', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, color: '#2e7d32' }}>{rol.nombre_rol}</h3>
                <small>ID: {rol.id}</small>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button 
                  onClick={() => {
                    setEditandoId(rol.id);
                    setNombreEditado(rol.nombre_rol);
                  }}
                  style={{ padding: '10px 15px', background: '#ff9800', color: 'white', border: 'none', borderRadius: '5px' }}
                >
                  Editar
                </button>
                <button 
                  onClick={() => handleEliminar(rol.id)}
                  style={{ padding: '10px 15px', background: '#f44336', color: 'white', border: 'none', borderRadius: '5px' }}
                >
                  Eliminar
                </button>
              </div>

              {editandoId === rol.id && (
                <div style={{ marginTop: '15px', width: '100%' }}>
                  <select
                    value={nombreEditado}
                    onChange={(e) => setNombreEditado(e.target.value)}
                    style={{ padding: '10px', width: '250px', marginRight: '10px' }}
                  >
                    {opcionesRol.map(op => (
                      <option key={op} value={op}>
                        {op}
                      </option>
                    ))}
                  </select>
                  <button onClick={() => handleEditar(rol.id)} style={{ padding: '10px', background: '#2196f3', color: 'white' }}>
                    Guardar
                  </button>
                  <button onClick={() => setEditandoId(null)} style={{ padding: '10px', marginLeft: '10px', background: '#9e9e9e', color: 'white' }}>
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GestionRoles;