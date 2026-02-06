import apiClient from './client';

export const getUsuarioRoles = async () => {
  const response = await apiClient.get('/api/usuario-roles/');
  return response.data;
};

export const createUsuarioRol = async (usuarioId, rolId) => {
  const response = await apiClient.post('/api/usuario-roles/', {
    usuario: usuarioId,
    rol: rolId,
    estado: 'Activo'
  });
  return response.data;
};

export const updateUsuarioRol = async (id, estado) => {
  const response = await apiClient.patch(`/api/usuario-roles/${id}/`, { estado });
  return response.data;
};

export const deleteUsuarioRol = async (id) => {
  await apiClient.delete(`/api/usuario-roles/${id}/`);
};