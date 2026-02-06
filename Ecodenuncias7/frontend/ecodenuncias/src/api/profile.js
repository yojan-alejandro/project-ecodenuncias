import apiClient from './client';

export const getProfile = async () => {
  try {
    const response = await apiClient.get('/api/profile/');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || error.response?.data || 'Error al cargar el perfil');
  }
};