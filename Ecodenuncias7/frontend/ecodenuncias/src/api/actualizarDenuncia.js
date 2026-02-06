export async function actualizarDenuncia(radicado, nombre_denuncia, actualizacion) {
  try {
    const response = await fetch(
      `http://10.3.43.142:8000/api/crear_denuncia/${radicado}/actualizar/`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre_denuncia,
          actualizacion,
        }),
      }
    );

    return await response.json();
  } catch (error) {
    console.error("Error actualizando denuncia:", error);
    throw error;
  }
}