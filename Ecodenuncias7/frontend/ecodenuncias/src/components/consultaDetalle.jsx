import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const ConsultaDetalle = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [datos, setDatos] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const obtenerDetalle = async () => {
            try {
                // Endpoint para traer los datos del requerimiento desde Django
                const response = await fetch(`http://10.57.109.89:8000/api/requerimientos/${id}/`);
                const data = await response.json();
                setDatos(data);
            } catch (error) {
                console.error("Error cargando detalle:", error);
            } finally {
                setLoading(false);
            }
        };
        obtenerDetalle();
    }, [id]);

    if (loading) return <div className="container py-5 text-center">Cargando información del requerimiento...</div>;

    return (
        <div className="container py-5">
            <button className="btn btn-sm btn-outline-secondary mb-3" onClick={() => navigate(-1)}>
                ← Volver
            </button>
            
            <div className="card shadow border-0">
                {/* CABECERA: DATOS PRINCIPALES */}
                <div className="card-header bg-success text-white p-4">
                    <div className="row">
                        <div className="col-md-6">
                            <h2 className="mb-1">{datos?.tipo_requerimiento}: {datos?.radicado}</h2>
                            <p className="mb-0"><strong>Usuario:</strong> {datos?.usuario_nombre}</p>
                        </div>
                        <div className="col-md-6 text-md-end">
                            <span className="badge bg-light text-dark fs-6 mt-2">
                                Estado Actual: {datos?.estado}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="card-body p-4">
                    {/* SECCIÓN 1: DATOS BÁSICOS */}
                    <div className="row mb-4">
                        <div className="col-md-4">
                            <p><strong>Número de Radicado:</strong><br/> {datos?.radicado}</p>
                        </div>
                        <div className="col-md-4">
                            <p><strong>Tipo de Trámite:</strong><br/> {datos?.tipo_requerimiento}</p>
                        </div>
                        <div className="col-md-4">
                            <p><strong>Municipio:</strong><br/> {datos?.municipio || 'No especificado'}</p>
                        </div>
                    </div>

                    <hr />

                    {/* SECCIÓN 2: RESPUESTA FINAL (LA ENVIADA POR EL FUNCIONARIO) */}
                    <div className="mt-4">
                        <h5 className="text-success border-bottom pb-2">Respuesta de la Entidad</h5>
                        {datos?.respuesta ? (
                            <div className="border border-success p-4 rounded" style={{ backgroundColor: '#f8fff9' }}>
                                <p className="mb-2"><strong>Fecha de Emisión:</strong> {new Date(datos.respuesta.fecha_respuesta).toLocaleDateString()}</p>
                                <p className="text-muted mb-4">Se ha generado un documento oficial con la respuesta a su requerimiento. Puede consultarlo y descargarlo en el siguiente botón:</p>
                                
                                <a 
                                    href={datos.respuesta.archivo_respuesta} 
                                    target="_blank" 
                                    rel="noreferrer" 
                                    className="btn btn-success d-inline-flex align-items-center"
                                >
                                    <span className="me-2">📩</span> Descargar Respuesta Oficial (PDF)
                                </a>
                            </div>
                        ) : (
                            <div className="alert alert-warning py-3">
                                <strong>Trámite en proceso:</strong> Actualmente el funcionario encargado está revisando su solicitud. Por favor, consulte más tarde para descargar la respuesta oficial.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConsultaDetalle;