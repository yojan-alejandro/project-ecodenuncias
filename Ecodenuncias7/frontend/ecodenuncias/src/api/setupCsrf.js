// new
import Cookies from "js-cookie";
import apiClient from "./client";

const setupCsrfToken = async () => {
  try {
    // Esta llamada hace que Django envíe la cookie `csrftoken`
    await apiClient.get("/api/get-csrf/", {
      withCredentials: true,
    });

    const csrfToken = Cookies.get("csrftoken");

    if (csrfToken) {
      // Configurar apiClient (no axios global)
      apiClient.defaults.xsrfCookieName = "csrftoken";
      apiClient.defaults.xsrfHeaderName = "X-CSRFToken";
      apiClient.defaults.withCredentials = true;
    }
  } catch (error) {
    console.error("No se pudo obtener el token CSRF:", error);
  }
};

export default setupCsrfToken;

// old
// import Cookies from 'js-cookie';
// import axios from 'axios';

// const setupCsrfToken = async () => {
//   try {
//     // Esta llamada hace que Django envíe la cookie `csrftoken`
//     await axios.get('http://10.213.228.89:8000/api/get-csrf/', { withCredentials: true });
//     const csrfToken = Cookies.get('csrftoken');
//     if (csrfToken) {
//       // Configura Axios para incluir el token en futuras solicitudes
//       axios.defaults.xsrfCookieName = 'csrftoken';
//       axios.defaults.xsrfHeaderName = 'X-CSRFToken';
//       axios.defaults.withCredentials = true;
//     }
//   } catch (error) {
//     console.error('No se pudo obtener el token CSRF:', error);
//   }
// };

// export default setupCsrfToken;