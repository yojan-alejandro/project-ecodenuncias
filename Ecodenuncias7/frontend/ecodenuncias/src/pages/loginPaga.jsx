import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/loginPage.css";
import fondo from "../assets/fondo.png"; // Asegúrate de importar tu fondo
import logo from "../assets/logo.png";   // Opcional, por si quieres añadir el logo arriba del título
import BarraSuperior from "../components/barraSuperior";

function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // 1️⃣ Obtener el token CSRF
      await fetch("http://10.3.43.142:8000/api/get-csrf/", {
        credentials: "include",
      });

      const csrftoken = document.cookie
        .split("; ")
        .find((row) => row.startsWith("csrftoken="))
        ?.split("=")[1];

      if (!csrftoken) {
        throw new Error("No se encontró el token CSRF");
      }

      // 2️⃣ Enviar credenciales
      const response = await fetch("http://10.3.43.142:8000/api/login/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrftoken,
        },
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Respuesta no válida del servidor");
      }

      const data = await response.json();

      if (response.ok) {
        // Guardar en localStorage
        localStorage.setItem("rol", data.usuario.tipo);
        localStorage.setItem("token", data.token);
        localStorage.setItem("username", data.username);

        const rol = data.usuario.tipo;

        // Redirección por roles
        if (rol === "admin") navigate("/admin/dashboard");
        else if (rol === "jefe") navigate("/jefe/denuncias");
        else if (rol === "funcionario") navigate("/funcionario/denuncias");
        else if (rol === "usuario") navigate("/usuario/inicioBienvenida");
        else navigate("/login");
        
      } else {
        setError(data.mensaje || "Credenciales incorrectas");
      }
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      setError("No se pudo conectar con el servidor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="login-page-wrapper"
      style={{
        backgroundImage: `url(${fondo})`,
        minHeight: "100vh",
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <BarraSuperior />

      <div
        className="login-container"
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "20px",
        }}
      >
        <div className="login-card shadow-lg">
          <h2 className="mb-4">Inicio de Sesión</h2>

          <form onSubmit={handleLogin}>
            <input
              type="text"
              placeholder="Usuario"
              className="input-field"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Contraseña"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && (
              <p className="error-text" style={{ color: "#d32f2f", fontSize: "0.85rem", fontWeight: "bold" }}>
                {error}
              </p>
            )}

            <div className="links1 mb-3">
              <Link to="/restablecer" className="forgot-password-link">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? "Ingresando..." : "Ingresar"}
            </button>
          </form>

          <div className="links mt-3">
            <p className="register">
              ¿No tienes una cuenta?{" "}
              <Link to="/register" className="link-green">
                Regístrate aquí
              </Link>
            </p>
          </div>

          <footer className="footer mt-4">Eco-Denuncias © 2025 CRC</footer>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;