import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { getlistarDenuncias } from "../api/listarDenuncias";
import "../styles/listarDenuncia.css"

export default function ListadoDenuncias() {
  const [denuncias, setDenuncias] = useState([]);
  const [busqueda, setBusqueda] = useState("");

  const loadlistarDenuncias = async () => {
    const data = await getlistarDenuncias();
    setDenuncias(data);
  };

  useEffect(() => {
    loadlistarDenuncias();
  }, []);

  const filtradas = denuncias.filter((d) =>
    Object.values(d).some((valor) =>
      String(valor).toLowerCase().includes(busqueda.toLowerCase())
    )
  );

  return (
    <div
      className="min-vh-100 text-dark"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1500&q=80')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: "30px",
      }}
    >
      {/* Encabezado */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h6 className="text-primary fw-bold">Ley 2111 de 2021</h6>
          <div className="d-flex align-items-center">
            <i
              className="bi bi-megaphone-fill text-success fs-1 me-2"
              style={{ WebkitTextStroke: "0.5px black" }}
            ></i>
            <h1 className="text-success fw-bold m-0">DENUNCIAS</h1>
          </div>
        </div>
        <img
          src="https://i.ibb.co/9bN7fxB/logo-eco.png"
          alt="Logo EcoDenuncias"
          width="120"
        />
      </div>

      {/* Contenedor principal */}
      <div
        className="bg-light p-4 rounded shadow"
        style={{ maxWidth: "100%", opacity: 0.95 }}
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="fw-bold text-success">Listado de Denuncias</h3>
          <button className="btn btn-outline-secondary">Regresar</button>
        </div>

        <input
          type="text"
          placeholder="Buscar por radicado, tipo, descripción, municipio, estado..."
          className="form-control mb-3"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />

        <div className="table-responsive scroll">
          <table className="table table-hover align-middle text-center scroll">
            <thead className="table-success">
              <tr>
                <th>Radicado</th>
                <th>Tipo de Denuncia</th>
                <th>Descripción</th>
                <th>Municipio</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th>Archivos</th>
                <th>Ubicación</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.map((d, i) => (
                <tr key={i}>
                  <td>{d.radicado}</td>
                  <td>{d.tipo_denuncia}</td>
                  <td>{d.descripcion}</td>
                  <td>{d.municipio}</td>
                  <td>{d.fecha_creacion}</td>
                  <td>
                    <span
                      className={`badge ${
                        d.estado === "Pendiente"
                          ? "bg-warning text-dark"
                          : d.estado === "En Proceso"
                          ? "bg-info"
                          : d.estado === "Resuelto"
                          ? "bg-success"
                          : "bg-secondary"
                      }`}
                    >
                      {d.estado}
                    </span>
                  </td>
                  <td>
                 {d.multimedias && d.multimedias.length > 0 ? (
                  (() => {
                    const m = d.multimedias[0];
                    const url = m.url?.startsWith("http")
                      ? m.url
                      : `http://10.3.43.142:8000${m.url}`;

                    const esImagen = /\.(jpg|jpeg|png|gif|webp)$/i.test(url);
                    const esVideo = /\.(mp4|mov|avi|mkv)$/i.test(url);

                    return (
                      <div style={{ margin: "10px auto", textAlign: "center" }}>
                        {esImagen ? (
                          <img
                            src={url}
                            alt="Evidencia"
                            style={{
                              width: "100%",
                              maxWidth: "100px",
                              borderRadius: "10px",
                              border: "2px solid #4caf50",
                            }}
                          />
                        ) : esVideo ? (
                          <video
                            controls
                            autoPlay
                            loop
                            muted
                            style={{
                              width: "50%",
                              maxWidth: "50%",
                              borderRadius: "10px",
                              border: "2px solid #2196f3",
                            }}
                          >
                            <source src={url} type="video/mp4" />
                          </video>
                        ) : (
                          <em>Archivo no compatible</em>
                        )}
                      </div>
                    );
                  })()
                ) : (
                  <em>No hay multimedia disponible</em>
                )}
                  </td>
                  <td>
                    {d.multimedias.some(
                      (m) => m.latitud && m.longitud
                    ) ? (
                      d.multimedias.map(
                        (m, idx) =>
                          m.latitud && (
                            <a
                              key={idx}
                              href={`https://www.google.com/maps?q=${m.latitud},${m.longitud}`}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-outline-primary btn-sm me-2"
                            >
                              📍 Ver mapa
                            </a>
                          )
                      )
                    ) : (
                      <span>Sin ubicación</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Frase final */}
      <p className="text-center text-white fw-bold fs-5 mt-4 fst-italic">
        “Cuidar el medio ambiente es valorar la vida”
      </p>
    </div>
  );
}
