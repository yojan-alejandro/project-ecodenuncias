import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "../../styles/listadoDenuncia.css";

import logo from "../../assets/logo.png";
import alarma from "../../assets/icons/alarma.png";
import fondo from "../../assets/fondo.png";

function ListadoDenuncia() {
  const navigate = useNavigate();

  // 🔹 Datos cargados del backend
  const [denuncias, setDenuncias] = useState([]);

  // 🔹 estados visuales
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // 🔹 Estado búsqueda
  const [busqueda, setBusqueda] = useState("");

  // 📌 Cargar denuncias desde el backend
  useEffect(() => {
    const cargarDenuncias = async () => {
      try {
        const resp = await fetch("http://10.3.43.142:8000/api/listarDenuncias/");

        if (!resp.ok) throw new Error("Error al obtener denuncias");

        const data = await resp.json();

        // Asegurar que lleguen
        setDenuncias(data.denuncias || []);
      } catch (err) {
        console.error("❌ Error frontend:", err);
        setError("No se pudieron cargar las denuncias");
      } finally {
        setCargando(false);
      }
    };

    cargarDenuncias();
  }, []);

  // 🔍 Filtro de búsqueda
  const filtradas = denuncias.filter((d) => {
    const texto = busqueda.toLowerCase();
    return (
      (d.radicado || "").toLowerCase().includes(texto) ||
      (d.tipo_denuncia || "").toLowerCase().includes(texto) ||
      (d.municipio || "").toLowerCase().includes(texto) ||
      (d.estado || "").toLowerCase().includes(texto) ||
      (d.fecha_creacion || "").toLowerCase().includes(texto)
    );
  });

  // 🔙 Regresar
  const regresar = () => navigate("/");

  return (
    <div
      style={{
        backgroundImage: `url(${fondo})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "100vh",
        color: "#333",
      }}
      className="p-3"
    >
      {/* Ley */}
      <a
        href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=167988"
        target="_blank"
        className="link-ley"
      >
        Ley 2111 de 2021
      </a>

      {/* Encabezado */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="titulo-principal d-flex align-items-center text-success fw-bold">
          <img className="icono-alarma" src={alarma} alt="alarma icono" />
          DENUNCIAS
        </h1>
        <img
          src={logo}
          alt="logo"
          style={{ height: "80px", filter: "drop-shadow(0 0 5px #000)" }}
        />
      </div>

      {/* Contenedor principal */}
      <div
        className="container mt-4"
        style={{
          background: "rgba(255,255,255,0.45)",
          backdropFilter: "blur(8px)",
          borderRadius: "15px",
          padding: "20px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
        }}
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-semibold text-success">Listado de Denuncias</h4>
          <button className="btn btn-outline-secondary btn-sm" onClick={regresar}>
            <i className="bi bi-arrow-left"></i> Regresar
          </button>
        </div>

        {/* Barra de búsqueda */}
        <div className="d-flex gap-2 mb-3">
          <div className="input-group buscador">
            <input
              type="text"
              className="form-control"
              placeholder="Buscar..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            <span className="input-group-text icono-buscar">
              <i className="bi bi-search"></i>
            </span>
          </div>

          <select className="form-select filtro-select">
            <option value="">Todos</option>
            <option value="fecha">Fecha</option>
            <option value="municipio">Municipio</option>
            <option value="estado">Estado</option>
          </select>
        </div>

        {/* Estado: Cargando */}
        {cargando && (
          <div className="text-center py-4 text-success fw-bold">
            Cargando denuncias...
          </div>
        )}

        {/* Estado: Error */}
        {error && (
          <div className="alert alert-danger text-center">{error}</div>
        )}

        {/* Tabla */}
        {!cargando && !error && (
          <div className="table-responsive">
            <table className="denuncias-table table table-hover">
              <thead className="table-success">
                <tr>
                  <th>RADICADO</th>
                  <th>FECHA</th>
                  <th>TIPO</th>
                  <th>MUNICIPIO</th>
                  <th>ESTADO</th>
                  <th>ACCIÓN</th>
                </tr>
              </thead>
              <tbody>
                {filtradas.length > 0 ? (
                  filtradas.map((d, i) => (
                    <tr key={i}>
                      <td>{d.radicado}</td>
                      <td>{d.fecha_creacion}</td>
                      <td>{d.tipo_denuncia}</td>
                      <td>{d.municipio}</td>

                      <td>
                        <span
                          className={
                            d.estado === "Finalizada"
                              ? "estado-finalizada"
                              : d.estado === "Pendiente"
                                ? "estado-pendiente"
                                : "estado-proceso"
                          }
                        >
                          {d.estado}
                        </span>
                      </td>

                      <td>
                        <Link
                          to={`/admin/denuncia-detalle/${d.radicado}`}
                          className="btn btn-info btn-sm"
                        >
                          <i className="bi bi-eye"></i>
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center text-muted">
                      No se encontraron denuncias
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Frase inferior */}
      <div
        className="lema"
        style={{
          position: "fixed",
          bottom: 0,
          left: "20px",
          textShadow: "2px 2px 4px #000",
          fontFamily: "'Just Another Hand', cursive",
        }}
      >
        “Cuidar el medio ambiente es valorar la vida”
      </div>
    </div>
  );
}

export default ListadoDenuncia;
