// new
import apiClient from './client';

export const getlistarDenuncias = async () => {
    try {
      const response = await apiClient.get('/api/listarDenuncias/');
      return response.data.denuncias;
    } catch (error) {
      console.error("Error al obtener las denuncias:", error);
      return [];
    }
  };

// old
// import axios from 'axios'

// const API_URL = "http://10.41.23.92:8000/api/listarDenuncias/"
    
// export const getlistarDenuncias = async () => {
//   try {
//     const response = await axios.get(API_URL);
//     return response.data.denuncias;
//   } catch (error) {
//     console.error("Error al obtener las denuncias:", error);
//     return [];
//   }
// };