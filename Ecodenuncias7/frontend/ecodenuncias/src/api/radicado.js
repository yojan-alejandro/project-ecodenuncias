// new
import apiClient from "./client";

export const getDenunciaByRadicado = async (radicado) => {
  try {
    const resp = await apiClient.get(
      '/api/obtener_requerimiento/',
      {
        params: { radicado }
      }
    );
    return resp.data;
  } catch (err) {
    console.error("❌ Error API:", err);
    throw err;
  }
};

// old
// import axios from "axios";

// export const getDenunciaByRadicado = async (radicado) => {
//     try {
//         const resp = await axios.get(
//             `http://10.41.23.92:8000/api/obtener_requerimiento/?radicado=${radicado}`
//         );
//         return resp.data;
//     } catch (err) {
//         console.error("❌ Error API:", err);
//         throw err;
//     }
// };
