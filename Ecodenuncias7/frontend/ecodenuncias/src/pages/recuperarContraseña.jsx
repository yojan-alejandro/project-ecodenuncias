import axios from "axios";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/recuperarContraseña.css";
import logo from "../assets/logo.png";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (email.trim() === "") {
      alert("Por favor, ingrese su correo electrónico.");
      return;
    }

    try {
      // 1️⃣ Obtener token CSRF
      const csrfRes = await axios.get("http://10.197.123.26:8000/api/get-csrf/", {
        withCredentials: true,
      });

      const csrfToken = csrfRes.data.csrfToken;

      // 2️⃣ Enviar solicitud al backend
      const res = await axios.post(
        "http://10.197.123.26:8000/api/recuperar_contraseña/",
        { email },
        {
          headers: { "X-CSRFToken": csrfToken },
          withCredentials: true,
        }
      );

      console.log("✅ Respuesta del servidor:", res.data);

      if (res.data.success) {
        setShowSuccessModal(true);
      } else {
        setErrorMessage(res.data.error || "Error desconocido");
        setShowErrorModal(true);
      }
    } catch (err) {
      console.error("❌ Error en Axios:", err);

      if (err.response && err.response.status === 404) {
        // correo no existe
        setErrorMessage("El correo ingresado no está registrado.");
        setShowErrorModal(true);
      } else {
        setErrorMessage("Error al enviar el correo. Intente de nuevo más tarde.");
        setShowErrorModal(true);
      }
    }
  };

  return (
    <div className="forgot-container">
      <div className="forgot-card">
        <img src={logo} alt="Logo Eco Denuncias" className="logo" />
        <h2>Restablecer contraseña</h2>
        <p>Ingrese su correo y le remitiremos las instrucciones a seguir</p>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            className="input-field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <button type="submit" className="login-button">
            Continuar
          </button>
        </form>

        <div className="links">
          <p>
            ¿Ya tienes una cuenta?{" "}
            <Link to="/" className="link-green">
              Inicia sesión
            </Link>
          </p>
          <p>
            ¿No tienes una cuenta?{" "}
            <Link to="/register" className="link-green">
              Regístrate
            </Link>
          </p>
        </div>
      </div>

      {/* ✅ Modal de éxito */}
      {showSuccessModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="check-icon">✔️</div>
            <p>
              Tu contraseña fue restablecida con éxito. 
              <br />
              Revisa tu correo electrónico para continuar.
            </p>
            <Link to="/" className="modal-button">
              Ir al inicio
            </Link>
          </div>
        </div>
      )}

      {/* ❌ Modal de error */}
      {showErrorModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="error-icon">❌</div>
            <p>{errorMessage}</p>
            <button
              className="modal-button"
              onClick={() => setShowErrorModal(false)}
            >
              Intentar de nuevo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
