// new
import apiClient from "./client";

export const getcrearDenuncia = async () => {
  try {
    const response = await apiClient.get("/api/crear_denuncia/");
    console.log("✅ Datos cargados:", response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Error al obtener datos:", error);
    return { municipios: [], denuncias: [] };
  }
};


// old
// import axios from "axios";

// const API_CREAR_DENUNCIA = "http://10.41.23.92:8000/api/crear_denuncia/";

// export const getcrearDenuncia = async () => {
//   try {
//     const response = await axios.get(API_CREAR_DENUNCIA);
//     console.log("✅ Datos cargados:", response.data);
//     return response.data;
//   } catch (error) {
//     console.error("Error al obtener datos:", error);
//     return { municipios: [], denuncias: [] };
//   }
// };
