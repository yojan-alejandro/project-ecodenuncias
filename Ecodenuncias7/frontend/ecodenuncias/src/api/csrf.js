// new
import apiClient from "./client";

export async function initCSRF() {
  try {
    await apiClient.get("/api/get-csrf/", {
      method: "GET",
      credentials: "include", 
    });

    const match = document.cookie.match(/csrftoken=([^;]+)/);
    return match ? match[1] : null;

  } catch (err) {
    console.error("No se pudo inicializar el token CSRF:", err);
    return null;
  }
}

// old
// export async function initCSRF() {
//   try {
//     // Esta llamada fuerza a Django a enviar la cookie csrftoken
//     await fetch("http://10.213.228.89:8000/api/get-csrf/", {
//       method: "GET",
//       credentials: "include", // ← esencial para recibir cookies
//     });

//     // Buscar la cookie csrftoken en document.cookie
//     const match = document.cookie.match(/csrftoken=([^;]+)/);
//     return match ? match[1] : null;
//   } catch (err) {
//     console.error("No se pudo inicializar el token CSRF:", err);
//     return null;
//   }
// }