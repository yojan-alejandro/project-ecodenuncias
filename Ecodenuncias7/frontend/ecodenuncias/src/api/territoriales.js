import apiClient from './client';

export const getTerritoriales = async () => {
  try {
    const response = await apiClient.get('/api/territoriales/');
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.detail || 'Error del servidor');
    } else if (error.request) {
      throw new Error('No se pudo conectar al servidor. Verifica la IP y que Django esté corriendo.');
    } else {
      throw new Error('Error inesperado');
    }
  }
};