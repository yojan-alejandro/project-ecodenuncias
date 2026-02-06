// ¿Se estan utilizando?

import apiClient from './client';

export const getDependenciaDetalleCompleto = async (id) => {
  try {
    // 1. Dependencia específica
    const depResponse = await apiClient.get(`/api/dependencias/${id}/`);
    const dependencia = depResponse.data;

    // 2. Todas las denuncias
    const denunciasResponse = await apiClient.get('/api/denuncia/');
    const allDenuncias = denunciasResponse.data;

    // 3. Todas las solicitudes
    const solicitudesResponse = await apiClient.get('/api/solicitud/');
    const allSolicitudes = solicitudesResponse.data;

    // 4. Jefes y funcionarios (filtrado en frontend)
    const jefesAll = await apiClient.get('/api/jefe_dependencia/');
    const jefes = jefesAll.data.filter(j => j.dependencia === parseInt(id));

    const funcionariosAll = await apiClient.get('/api/funcionario/');
    const funcionarios = funcionariosAll.data.filter(f => f.dependencia === parseInt(id));

    // 5. Filtrar denuncias permitidas
    const tiposDenunciaPermitidos = dependencia.tipos_denuncia || [];
    const denunciasPermitidas = allDenuncias.filter(d => 
      tiposDenunciaPermitidos.includes(d.nombre_denuncia)
    );

    // 6. Filtrar solicitudes permitidas
    const tiposSolicitudPermitidos = dependencia.tipos_solicitud || [];
    const solicitudesPermitidas = allSolicitudes.filter(s => 
      tiposSolicitudPermitidos.includes(s.nombre_solicitud)
    );

    return {
      dependencia,
      jefes,
      funcionarios,
      denunciasPermitidas,
      solicitudesPermitidas
    };
  } catch (error) {
    console.error('Error cargando detalle completo:', error);
    throw new Error(error.response?.data?.detail || 'Error al cargar los datos');
  }
};