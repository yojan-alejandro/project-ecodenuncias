import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { getcrearDenuncia } from "../api/crearDenuncia";
import { useNavigate } from "react-router-dom";
import "../styles/crearDenuncia.css";
import { initCSRF } from "../api/csrf"; // ← importamos la función

export default function CrearDenuncia() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombre_denuncia: "",
    descripcion: "",
    fecha_delito: "",
    municipio: "",
    archivo: null,
    latitud: "",
    longitud: "",
    direccion: "",
  });

  const [denuncias, setDenuncias] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [status, setStatus] = useState("Esperando acción...");
  const [preview, setPreview] = useState(null);

  // ===================================================
  // 📥 Cargar datos iniciales
  // ===================================================
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getcrearDenuncia();
        setDenuncias(Array.isArray(data.denuncias) ? data.denuncias : []);
        setMunicipios(Array.isArray(data.municipios) ? data.municipios : []);
      } catch (error) {
        console.error("Error al cargar datos:", error);
        setStatus("❌ Error al cargar tipos de denuncia o municipios.");
      }
    };
    fetchData();
  }, []);

  // Establecer fecha actual
  useEffect(() => {
    const hoy = new Date().toISOString().split("T")[0];
    setForm((f) => ({ ...f, fecha_delito: hoy }));
  }, []);

  // ===================================================
  // 🌍 Geolocalización y detección de municipio
  // ===================================================
  const detectarMunicipio = async (lat, lon) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`
      );
      const data = await res.json();

      const municipioTexto =
        data.address.city ||
        data.address.town ||
        data.address.village ||
        data.address.county ||
        "";

      const direccion = data.display_name || "Dirección no disponible";
      const normalizar = (str) =>
        str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

      const municipioNormalizado = normalizar(municipioTexto);
      let encontrado = false;

      for (const m of municipios) {
        const nombreNormalizado = normalizar(m.nombre_municipio);
        if (
          municipioNormalizado.includes(nombreNormalizado) ||
          nombreNormalizado.includes(municipioNormalizado)
        ) {
          setForm((f) => ({ ...f, municipio: m.id, direccion }));
          setStatus(`✅ Municipio detectado: ${m.nombre_municipio}`);
          encontrado = true;
          break;
        }
      }

      if (!encontrado)
        setStatus(`⚠️ Municipio no reconocido (${municipioTexto}).`);
    } catch (error) {
      console.error("Error al detectar municipio:", error);
      setStatus("⚠️ No se pudo detectar el municipio automáticamente.");
    }
  };

  const obtenerUbicacion = () => {
    if (!navigator.geolocation) {
      setStatus("⚠️ Geolocalización no soportada.");
      return;
    }

    setStatus("📍 Obteniendo ubicación...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        setForm((f) => ({ ...f, latitud: lat, longitud: lon }));
        detectarMunicipio(lat, lon);
      },
      () => setStatus("⚠️ No se pudo obtener la ubicación.")
    );
  };

  // ===================================================
  // 📷 Cámara
  // ===================================================
  const abrirCamara = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });

      const video = document.createElement("video");
      video.autoplay = true;
      video.style.maxWidth = "300px";
      video.style.borderRadius = "10px";
      video.srcObject = stream;

      const contenedor = document.getElementById("preview");
      contenedor.innerHTML = "";
      contenedor.appendChild(video);

      const botonCapturar = document.createElement("button");
      botonCapturar.textContent = "📸 Capturar Foto";
      botonCapturar.className = "btn btn-outline-success mt-2";

      botonCapturar.onclick = () => {
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0);
        canvas.toBlob((blob) => {
          const file = new File([blob], "foto_denuncia.jpg", {
            type: "image/jpeg",
          });
          setForm((f) => ({ ...f, archivo: file }));
          setPreview(URL.createObjectURL(blob));
          stream.getTracks().forEach((t) => t.stop());
          obtenerUbicacion();
        }, "image/jpeg");
      };

      contenedor.appendChild(botonCapturar);
      setStatus("📷 Cámara lista para capturar.");
    } catch (err) {
      console.error("Error cámara:", err);
      setStatus("❌ No se pudo acceder a la cámara.");
    }
  };

  // ===================================================
  // 📤 Enviar denuncia (con CSRF)
  // ===================================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("⏳ Enviando denuncia...");

    // 1. Obtener token CSRF
    const csrftoken = await initCSRF();
    if (!csrftoken) {
      setStatus("❌ No se pudo obtener el token de seguridad (CSRF).");
      return;
    }

    // 2. Preparar FormData
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== "") {
        data.append(key, value);
      }
    });

    // 3. Enviar con fetch
    try {
      const res = await fetch("http://10.3.43.142:8000/api/crear_denuncia/", {
        method: "POST",
        headers: {
          "X-CSRFToken": csrftoken, // ← enviamos el token en el header
        },
        body: data,
        credentials: "include", // ← necesario para cookies de sesión (si las usas)
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("Error del servidor:", text);
        setStatus("❌ Error al enviar la denuncia. Verifica los datos.");
        return;
      }

      const result = await res.json();
      if (result.radicado) {
        navigate("/confirmacion", {
          state: {
            radicado: result.radicado,
            nombre_denuncia: form.nombre_denuncia,
            descripcion: form.descripcion,
            fecha: new Date().toLocaleString(),
          },
        });
      } else {
        setStatus("❌ Respuesta inválida del servidor.");
      }
    } catch (err) {
      console.error("Error de red:", err);
      setStatus("❌ No se pudo conectar con el servidor.");
    }
  };

  // ===================================================
  // 🖼️ Render
  // ===================================================
  return (
    <div className="container mt-3 scroll">
      <h2 className="text-success mb-3">📸 Registrar Denuncia Ambiental</h2>

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label fw-bold">Tipo de Denuncia</label>
          <select
            className="form-select"
            value={form.nombre_denuncia}
            onChange={(e) =>
              setForm({ ...form, nombre_denuncia: e.target.value })
            }
            required
          >
            <option value="">Selecciona un tipo</option>
            {denuncias.map((d, i) => (
              <option key={i} value={d.nombre_denuncia}>
                {d.nombre_denuncia}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label fw-bold">Municipio</label>
          <select
            className="form-select"
            value={form.municipio}
            onChange={(e) => setForm({ ...form, municipio: e.target.value })}
            required
          >
            <option value="">Selecciona un municipio</option>
            {municipios.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nombre_municipio}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label fw-bold">Descripción</label>
          <textarea
            className="form-control"
            rows="3"
            value={form.descripcion}
            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
            required
          ></textarea>
        </div>

        <div className="mb-3">
          <label className="form-label fw-bold">Fecha del delito</label>
          <input
            type="date"
            className="form-control"
            value={form.fecha_delito}
            readOnly
          />
        </div>

        <div className="mb-3">
          <label className="form-label fw-bold">Evidencia</label>
          <div id="preview" className="mb-2">
            {preview && (
              <img
                src={preview}
                alt="Preview"
                style={{ maxWidth: "300px", borderRadius: "10px" }}
              />
            )}
          </div>
          <button
            type="button"
            className="btn btn-outline-success"
            onClick={abrirCamara}
          >
            📷 Tomar Foto
          </button>
        </div>

        <button type="submit" className="btn btn-success">
          📩 Enviar denuncia
        </button>
      </form>

      <p className="mt-3 text-muted">{status}</p>
    </div>
  );
}