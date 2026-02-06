// ¿Se estan utilizando?

import apiClient from './client';

export const getDependencias = async () => {
  try {
    const response = await apiClient.get('/api/dependencias/');
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.detail || 'Error del servidor');
    } else if (error.request) {
      throw new Error('No se pudo conectar al servidor');
    } else {
      throw new Error('Error inesperado');
    }
  }
};