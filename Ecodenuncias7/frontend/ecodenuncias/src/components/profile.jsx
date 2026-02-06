import React, { useEffect, useState } from 'react';
import { getProfile } from '../api/profile';

const ProfilePrueba = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargarProfile = async () => {
      try {
        const data = await getProfile();
        setProfile(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    cargarProfile();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  if (loading) return <div style={styles.center}>Cargando perfil...</div>;

  if (error) return (
    <div style={styles.center}>
      <h2 style={{color: 'red'}}>Error al cargar el perfil</h2>
      <p>{error}</p>
    </div>
  );

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Encabezado: Avatar y Nombre */}
        <div style={styles.header}>
          <div style={styles.avatar}>
            {profile.first_name?.charAt(0)}{profile.last_name?.charAt(0)}
          </div>
          <h2 style={styles.nameText}>{profile.first_name} {profile.last_name}</h2>
          <div style={styles.roleBadge}>
            {profile.roles?.length > 0 ? profile.roles.join(' • ') : 'Usuario'}
          </div>
        </div>

        {/* Cuerpo: Rejilla de información */}
        <div style={styles.infoGrid}>
          {/* <InfoBox label="ID de Usuario" value={profile.id} /> */}
          <InfoBox label="Username" value={profile.username} />
          <InfoBox label="Username" value={profile.first_name + " " + profile.last_name} />
          <InfoBox label="Correo Electrónico" value={profile.email} />
          <InfoBox label="Identificación" value={profile.identificacion} />
          <InfoBox label="Teléfono" value={profile.telefono} />
          <InfoBox label="Estado" value={profile.is_active ? 'Activo' : 'Inactivo'} />
        </div>

        {/* Footer: Acción de cierre */}
        <div style={styles.footer}>
          <button style={styles.btnLogout} onClick={handleLogout}>
            CERRAR SESIÓN
          </button>
        </div>
      </div>
    </div>
  );
};

// Componente pequeño para cada bloque de datos
const InfoBox = ({ label, value }) => (
  <div style={styles.infoBox}>
    <span style={styles.label}>{label}</span>
    <span style={styles.value}>{value || 'No disponible'}</span>
  </div>
);

const styles = {
  container: {
    padding: '60px 20px',
    maxWidth: '800px',
    margin: '0 auto',
    fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  },
  mainTitle: {
    color: '#1b5e20',
    textAlign: 'center',
    marginBottom: '30px',
    fontSize: '28px'
  },
  card: {
    padding: '40px',
    background: '#e8f5e9', // Fondo original
    borderRadius: '20px',
    border: '2px solid #4caf50', // Borde original
    boxShadow: '0 10px 20px rgba(0,0,0,0.1)',
  },
  header: {
    textAlign: 'center',
    borderBottom: '1px solid rgba(76, 175, 80, 0.3)',
    paddingBottom: '25px',
    marginBottom: '25px'
  },
  avatar: {
    width: '90px',
    height: '90px',
    background: '#1b5e20',
    color: 'white',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 15px',
    fontSize: '32px',
    fontWeight: 'bold',
    boxShadow: '0 4px 8px rgba(0,0,0,0.2)'
  },
  nameText: {
    margin: '0',
    color: '#1b5e20',
    fontSize: '24px'
  },
  roleBadge: {
    display: 'inline-block',
    marginTop: '8px',
    padding: '5px 15px',
    background: '#4caf50',
    color: 'white',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: 'bold'
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
  },
  infoBox: {
    display: 'flex',
    flexDirection: 'column',
    background: 'white',
    padding: '12px 15px',
    borderRadius: '10px',
    border: '1px solid rgba(76, 175, 80, 0.2)'
  },
  label: {
    fontSize: '12px',
    color: '#666',
    textTransform: 'uppercase',
    fontWeight: 'bold',
    marginBottom: '4px'
  },
  value: {
    fontSize: '16px',
    color: '#333',
    fontWeight: '500'
  },
  footer: {
    marginTop: '40px',
    textAlign: 'center'
  },
  btnLogout: {
    background: '#d32f2f',
    color: 'white',
    border: 'none',
    padding: '12px 30px',
    borderRadius: '8px',
    fontWeight: 'bold',
    cursor: 'pointer',
    fontSize: '16px',
    transition: 'transform 0.2s',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
  },
  center: {
    padding: '80px',
    textAlign: 'center',
    fontSize: '20px'
  }
};

export default ProfilePrueba;