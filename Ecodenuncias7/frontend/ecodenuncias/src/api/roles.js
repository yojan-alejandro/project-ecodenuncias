import apiClient from './client';

export const getRoles = async () => {
  try {
    const response = await apiClient.get('/api/roles/');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Error al cargar los roles');
  }
};

export const createRol = async (nombre_rol) => {
  const response = await apiClient.post('/api/roles/', { nombre_rol });
  return response.data;
};

export const updateRol = async (id, nombre_rol) => {
  const response = await apiClient.put(`/api/roles/${id}/`, { nombre_rol });
  return response.data;
};

export const deleteRol = async (id) => {
  await apiClient.delete(`/api/roles/${id}/`);
};
