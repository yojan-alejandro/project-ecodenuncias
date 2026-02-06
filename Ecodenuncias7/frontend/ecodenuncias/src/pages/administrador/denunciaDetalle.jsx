import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../../styles/denunciaDetalle.css";
import logo from "../../assets/logo.png";
import alarma from "../../assets/icons/alarma.png";

const API_OBTENER = "http://10.197.123.26:8000/api/obtener_requerimiento/";
const API_ACTIVIDAD = "http://10.197.123.26:8000/api/agregar_actividad/";

const DenunciaDetalle = () => {
  const { radicado } = useParams();
  const navigate = useNavigate();

  const [datos, setDatos] = useState(null);
  const [actividades, setActividades] = useState([]);
  const [adjuntos, setAdjuntos] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [nuevaActividad, setNuevaActividad] = useState("");
  const [guardando, setGuardando] = useState(false);

  // ==========================================================================
  // 🔹 CARGAR DETALLE DEL REQUERIMIENTO
  // ==========================================================================
  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!radicado) {
          setError("Radicado no válido.");
          return;
        }

        const res = await fetch(`${API_OBTENER}?radicado=${radicado}`);
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "Error al cargar la información.");
          return;
        }

        setDatos(data);
        setActividades(data.actividades ? data.actividades.split("\n") : []);
        setAdjuntos(data.multimedias?.map((m) => m.url) || []);

      } catch (err) {
        console.error("❌ Error en conexión:", err);
        setError("No se pudo conectar con el servidor.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [radicado]);

  // ==========================================================================
  // 🔹 GUARDAR ACTIVIDAD EN EL BACKEND (FULL STACK REAL)
  // ==========================================================================
  const guardarActividad = async () => {
    if (!nuevaActividad.trim()) {
      alert("Escribe una actividad.");
      return;
    }

    try {
      setGuardando(true);

      const res = await fetch(API_ACTIVIDAD, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          radicado,
          actividad: nuevaActividad.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Error al guardar la actividad.");
        return;
      }

      // Agregar localmente SIN recargar
      setActividades((prev) => [...prev, nuevaActividad.trim()]);
      setNuevaActividad("");

    } catch (err) {
      console.error("❌ Error al guardar actividad:", err);
      alert("No se pudo conectar con el servidor.");
    } finally {
      setGuardando(false);
    }
  };

  // ==========================================================================
  // 🔹 VOLVER
  // ==========================================================================
  const regresar = () => navigate("/admin/listado-denuncia");

  // ==========================================================================
  // 🔹 RENDER
  // ==========================================================================
  if (loading) return <p>Cargando...</p>;
  if (error) return <p className="text-danger">{error}</p>;
  if (!datos) return <p>No hay datos para mostrar.</p>;

  return (
    <div className="detalle-container">

      {/* HEADER */}
      <header className="detalle-header">
        <a
          href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=167988"
          target="_blank"
          rel="noreferrer"
          className="link-ley"
        >
          Ley 2111 de 2021
        </a>
        <img src={logo} alt="EcoDenuncias Logo" className="logo" />
      </header>

      {/* BODY */}
      <main className="detalle-main">

        <div className="titulo-contenedor">
          <img className="icono-alarma" src={alarma} alt="icono alarma" />
          <h1>DENUNCIA</h1>
        </div>

        <div className="detalle-box">

          <h2>Detalles</h2>

          <div className="detalle-content">

            {/* =========================
                COLUMNA IZQUIERDA
            ========================== */}
            <div className="columna-izquierda">

              <div className="card">
                <h3>Estado</h3>
                <p className="estado">{datos.estado}</p>

                <h3>Denunciante</h3>
                <p>{datos.denunciante}</p>

                <h3>Días abierta</h3>
                <p>{datos.dias_abierta}</p>

                <h3>Responsable</h3>
                <p>{datos.responsable || "No asignado"}</p>

                <small>Última actualización: {datos.ultima_actualizacion}</small>
              </div>

              {/* ADJUNTOS */}
              <div className="card">
                <h3>Adjuntos</h3>
                {adjuntos.length > 0 ? (
                  <ul>
                    {adjuntos.map((url, index) => (
                      <li key={index}>
                        <a href={url} target="_blank" rel="noreferrer">
                          {url.split("/").pop()}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted">No hay adjuntos</p>
                )}
              </div>
            </div>

            {/* =========================
                COLUMNA DERECHA
            ========================== */}
            <div className="columna-derecha">

              <div className="card">
                <div className="radicado-header">
                  <h3>Radicado</h3>
                  <span className="codigo">{datos.radicado}</span>
                </div>

                <p><strong>Fecha:</strong> {datos.fecha_creacion}</p>
                <p><strong>Delito:</strong> {datos.tipo_denuncia}</p>
                <p><strong>Nombre:</strong> {datos.usuario.first_name}</p>
                <p><strong>Apellido:</strong> {datos.usuario.last_name}</p>
                <p><strong>Lugar:</strong> {datos.municipio}</p>

                <p><strong>Hecho:</strong></p>
                <textarea readOnly value={datos.descripcion || ""} />
              </div>

              {/* ACTIVIDADES */}
              <div className="card">
                <h3>Actividades Realizadas</h3>

                <ul>
                  {actividades.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>

                <textarea
                  value={nuevaActividad}
                  onChange={(e) => setNuevaActividad(e.target.value)}
                  placeholder="Agregar nueva actividad..."
                />

                <button
                  className="btn-agregar"
                  onClick={guardarActividad}
                  disabled={guardando}
                >
                  {guardando ? "Guardando..." : "Agregar"}
                </button>
              </div>

              <button className="btn-regresar" onClick={regresar}>
                Regresar
              </button>
            </div>
          </div>

        </div>
      </main>

      {/* FOOTER */}
      <footer className="detalle-footer">
        <p>"Cuidar el medio ambiente es valorar la vida"</p>
      </footer>

    </div>
  );
};

export default DenunciaDetalle;
