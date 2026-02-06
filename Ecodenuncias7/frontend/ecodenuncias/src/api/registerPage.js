// new
import apiClient from "./client";

export async function registerUser(
  username,
  email,
  first_name,
  last_name,
  identificacion,
  telefono
) {
  try {
    const response = await apiClient.post(
      "/api/usuario/",
      {
        username,
        email,
        first_name,
        last_name,
        identificacion,
        telefono,
      },
      {
        headers: { "Content-Type": "application/json" },
      }
    );

    return {
      success: true,
      message: "Usuario registrado con éxito",
      data: response.data,
    };
  } catch (error) {
    console.error("Error en el registro:", error);

    if (error.response) {
      const errorMessage =
        error.response.data.message ||
        error.response.data.detail ||
        "Error en el registro. Por favor, revisa los datos.";
      return { success: false, message: errorMessage };
    } else if (error.request) {
      return {
        success: false,
        message: "No se pudo conectar con el servidor. Verifica tu conexión.",
      };
    } else {
      return {
        success: false,
        message: "Ocurrió un error inesperado al intentar registrarte.",
      };
    }
  }
}

// old
// import axios from "axios";

// // Asegúrate de que esta URL coincida con tu backend Django
// const REGISTER_API_URL = "http://10.213.228.89:8000/api/usuario/";

// export async function registerUser(
//   username,
//   email,
//   first_name,
//   last_name,
//   identificacion,
//   telefono
// ) {
//   try {
//     const response = await axios.post(
//       REGISTER_API_URL,
//       {
//         username,
//         email,
//         first_name,
//         last_name,
//         identificacion,
//         telefono,
//       },
//       {
//         headers: { "Content-Type": "application/json" },
//       }
//     );

//     return {
//       success: true,
//       message: "Usuario registrado con éxito",
//       data: response.data,
//     };
//   } catch (error) {
//     console.error("Error en el registro:", error);

//     if (error.response) {
//       const errorMessage =
//         error.response.data.message ||
//         error.response.data.detail ||
//         "Error en el registro. Por favor, revisa los datos.";
//       return { success: false, message: errorMessage };
//     } else if (error.request) {
//       return {
//         success: false,
//         message: "No se pudo conectar con el servidor. Verifica tu conexión.",
//       };
//     } else {
//       return {
//         success: false,
//         message: "Ocurrió un error inesperado al intentar registrarte.",
//       };
//     }
//   }
// }