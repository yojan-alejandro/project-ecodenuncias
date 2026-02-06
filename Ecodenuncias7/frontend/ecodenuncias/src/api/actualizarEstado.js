const actualizarEstado = async (radicado) => {
  try {
    const response = await fetch(
      `http://10.3.43.142:8000/api/actualizar_estado/${radicado}/`,
      { method: "PUT" } // tu endpoint no necesita body según lo dejaste
    );

    const data = await response.json().catch(() => null);

    // devuelvo un objeto con success y data para que el componente actúe en consecuencia
    return {
      ok: response.ok,
      status: response.status,
      data,
    };
  } catch (error) {
    console.error("Error de red en actualizarEstado:", error);
    return { ok: false, status: 0, data: null, error };
  }
};

export default actualizarEstado;
