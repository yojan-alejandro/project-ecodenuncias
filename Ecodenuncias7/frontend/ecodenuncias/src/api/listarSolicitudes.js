import apiClient from './client';

export const getListarSolicitudes = async () => {
    try {
      // Importante: la URL debe coincidir con la de urls.py (con o sin /api/ según tu config)
      const response = await apiClient.get('/api/listarSolicitudes/'); 
      return response.data.solicitudes; 
    } catch (error) {
      console.error("Error al obtener las solicitudes:", error);
      return [];
    }
};