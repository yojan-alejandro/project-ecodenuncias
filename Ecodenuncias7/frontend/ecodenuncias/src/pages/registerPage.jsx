import { Link, useNavigate } from "react-router-dom";
import React, { useState } from "react";
import axios from "axios";
import fondo from "../assets/fondo.png";
import logo from "../assets/logo.png";
import "../styles/RegisterPage.css";

export default function RegisterPage() {
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.target);
    const data = {
      first_name: formData.get("nombres"),
      last_name: formData.get("apellidos"),
      identificacion: formData.get("identificacion"),
      telefono: formData.get("telefono"),
      email: formData.get("email"),
      username: formData.get("email"), 
    };

    try {
      const response = await axios.post(
        "http://10.3.43.142:8000/api/usuario/",
        data,
        { headers: { "Content-Type": "application/json" } }
      );

      if (response.status === 201) {
        setShowModal(true);
      } else {
        setError("Error al registrar el usuario.");
      }
    // } catch (err) {
    //   if (err.response) {
    //     setError(err.response.data.mensaje || "Error en el registro.");
    //   } else {
    //     setError("No se pudo conectar con el servidor.");
    //   }
    // }
    } catch (err) {
  if (err.response && err.response.data) {
    // Si el backend envía {"errores": {"email": ["..."]}}
        const detalleErrores = err.response.data.errores 
          ? JSON.stringify(err.response.data.errores) 
          : err.response.data.mensaje;
        
        setError(detalleErrores || "Error en los datos enviados.");
        console.log("Detalle del error 400:", err.response.data);
      } else {
        setError("No se pudo conectar con el servidor.");
      }
    }finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    navigate("/login");
  };

  return (
    <div
      className="register-container"
      style={{ 
        backgroundImage: `url(${fondo})`,
        minHeight: '100vh',
        display: 'flex',            // Activa Flexbox
        justifyContent: 'center',   // Centra horizontalmente
        alignItems: 'center',       // Centra verticalmente
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: '20px'
      }}
    >
      <div className="register-card shadow-lg">
        <img src={logo} alt="Eco Denuncias" className="register-logo" />
        <h2>Registro</h2>

        <form onSubmit={handleRegister}>
          <input
            type="text"
            name="nombres"
            placeholder="Nombres"
            required
            className="input-field"
          />
          <input
            type="text"
            name="apellidos"
            placeholder="Apellidos"
            required
            className="input-field"
          />
          <input
            type="text"
            name="identificacion"
            placeholder="Identificación"
            required
            className="input-field"
          />
          <input
            type="text"
            name="telefono"
            placeholder="Teléfono"
            required
            className="input-field"
          />
          <input
            type="email"
            name="email"
            placeholder="Correo electrónico"
            required
            className="input-field"
          />

          {error && <p className="error-message">{error}</p>}

          <label className="checkbox-label">
            <input type="checkbox" required /> Acepto los términos y condiciones
          </label>

          <button type="submit" className="register-button" disabled={loading}>
            {loading ? "Registrando..." : "Registrarse"}
          </button>

          <p className="register-link">
            ¿Ya tienes cuenta?{" "}
            <Link to="/login" className="link-green2">
              Inicia sesión
            </Link>
          </p>

          <p className="footer-text">Eco-Denuncias © 2025 CRC</p>
        </form>
      </div>

      {/* Modal de éxito */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content text-center">
            <h3>Registro exitoso</h3>
            <p>
              Tu cuenta ha sido creada correctamente. <br />
              Se ha enviado una contraseña temporal a tu correo electrónico.
            </p>
            <button onClick={closeModal} className="modal-button">
              Ir al inicio
            </button>
          </div>
        </div>
      )}
    </div>
  );
}