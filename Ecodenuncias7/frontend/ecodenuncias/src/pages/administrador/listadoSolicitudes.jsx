import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "../../styles/listadoSolicitudes.css";
import { getListarSolicitudes } from "../../api/listarSolicitudes";

const ListadoSolicitudes = () => {
  const navigate = useNavigate();
  const [solicitudes, setSolicitudes] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [loading, setLoading] = useState(true);

  const loadSolicitudes = async () => {
    const data = await getListarSolicitudes();
    setSolicitudes(data);
    setLoading(false);
  };

  useEffect(() => {
    loadSolicitudes();
  }, []);

  const filtradas = solicitudes.filter((s) =>
    Object.values(s).some((valor) =>
      String(valor).toLowerCase().includes(busqueda.toLowerCase())
    )
  );

  return (
    <div className="min-vh-100 text-dark" style={{
        backgroundImage: "url('https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1500&q=80')",
        backgroundSize: "cover", backgroundPosition: "center", padding: "30px"
    }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h6 className="text-primary fw-bold">Gestión Ambiental CRC</h6>
          <div className="d-flex align-items-center">
            <i className="bi bi-file-earmark-text-fill text-success fs-1 me-2" style={{ WebkitTextStroke: "0.5px black" }}></i>
            <h1 className="text-success fw-bold m-0">SOLICITUDES</h1>
          </div>
        </div>
        <img src="https://i.ibb.co/9bN7fxB/logo-eco.png" alt="Logo" width="120" />
      </div>

      <div className="bg-light p-4 rounded shadow" style={{ opacity: 0.95 }}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="fw-bold text-success">Listado General de Solicitudes</h3>
          <button className="btn btn-outline-secondary" onClick={() => navigate(-1)}>Regresar</button>
        </div>

        <input type="text" placeholder="Buscar por radicado, nombre, municipio..." className="form-control mb-3"
          value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />

        <div className="table-responsive">
          <table className="table table-hover align-middle text-center">
            <thead className="table-success">
              <tr>
                <th>Radicado</th>
                <th>Nombre</th>
                <th>Descripción</th>
                <th>Municipio</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th>Archivos</th>
                <th>Ubicación</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="8">Cargando solicitudes...</td></tr>
              ) : filtradas.length > 0 ? (
                filtradas.map((s, i) => (
                  <tr key={i}>
                    <td className="fw-bold">{s.radicado}</td>
                    <td>{s.nombre_solicitud}</td>
                    <td className="text-truncate" style={{ maxWidth: "150px" }}>{s.descripcion}</td>
                    <td>{s.municipio}</td>
                    <td>{s.fecha_creacion}</td>
                    <td>
                      <span className={`badge ${s.estado === "Registrada" ? "bg-warning text-dark" : "bg-info"}`}>
                        {s.estado}
                      </span>
                    </td>
                    {/* Renderizado de Multimedia igual a Denuncias */}
                    <td>
                      {s.multimedias && s.multimedias.length > 0 ? (
                        (() => {
                          const m = s.multimedias[0];
                          const url = m.url;
                          const esImagen = /\.(jpg|jpeg|png|gif|webp)$/i.test(url);
                          const esVideo = /\.(mp4|mov|avi|mkv)$/i.test(url);

                          return (
                            <div style={{ textAlign: "center" }}>
                              {esImagen ? (
                                <img src={url} alt="Evidencia" style={{ width: "80px", borderRadius: "8px", border: "2px solid #4caf50" }} />
                              ) : esVideo ? (
                                <video muted style={{ width: "80px", borderRadius: "8px", border: "2px solid #2196f3" }}>
                                  <source src={url} type="video/mp4" />
                                </video>
                              ) : <em>Archivo</em>}
                            </div>
                          );
                        })()
                      ) : <em>Sin archivos</em>}
                    </td>
                    {/* Botón de Mapa igual a Denuncias */}
                    <td>
                      {s.multimedias && s.multimedias.some(m => m.latitud && m.longitud) ? (
                        <a 
                          href={`https://www.google.com/maps?q=${s.multimedias[0].latitud},${s.multimedias[0].longitud}`}
                          target="_blank" rel="noreferrer" className="btn btn-outline-primary btn-sm"
                        >
                          📍 Ver mapa
                        </a>
                      ) : <span>Sin GPS</span>}
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="8">No se encontraron solicitudes.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-center text-white fw-bold fs-5 mt-4 fst-italic">
        “Cuidar el medio ambiente es valorar la vida”
      </p>
    </div>
  );
};

export default ListadoSolicitudes;