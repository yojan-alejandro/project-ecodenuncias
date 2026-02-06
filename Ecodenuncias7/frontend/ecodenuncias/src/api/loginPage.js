// new
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../services/client";

const LoginPage = () => {
  const navigate = useNavigate();

  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await apiClient.post("/api/login/", credentials);

      // !NO TOCAR!
      const { token, usuario } = response.data;

      localStorage.clear();
      localStorage.setItem("token", token);
      localStorage.setItem("rol", usuario.tipo); // 👈 ojo aquí
      localStorage.setItem("usuario_id", usuario.id);

      console.log("Usuario autenticado:", response.data);
      alert("Bienvenido " + usuario.username);

      if (usuario.tipo === "jefe") {
        navigate("/jefe-dependencia");
      } else if (usuario.tipo === "funcionario") {
        navigate("/funcionario");
      } else if (usuario.tipo === "admin") {
        navigate("/admin");
      } else if (usuario.tipo === "usuario") {
        navigate("/usuario");
      } else {
        navigate("/login");
      }
    } catch (error) {
      console.error("Error al iniciar sesión:", error.response?.data || error);
      alert("Credenciales inválidas");
    }
  };

  return (
    <form onSubmit={handleLogin}>
      <input
        type="text"
        placeholder="Usuario"
        value={credentials.username}
        onChange={(e) =>
          setCredentials({ ...credentials, username: e.target.value })
        }
      />
      <input
        type="password"
        placeholder="Contraseña"
        value={credentials.password}
        onChange={(e) =>
          setCredentials({ ...credentials, password: e.target.value })
        }
      />
      <button type="submit">Iniciar sesión</button>
    </form>
  );
};

export default LoginPage;

// old
// import axios from 'axios';
// import { useState } from 'react';

// const LoginPage = () => {
//   const [credentials, setCredentials] = useState({
//     username: '',
//     password: '',
//   });

//   const handleLogin = async (e) => {
//     e.preventDefault();
//     try {
//       const response = await axios.post(
//         'http://10.213.228.89:8000/api/login/',  // 👈 verifica que esta URL exista en Django
//         credentials,
//         { headers: { 'Content-Type': 'application/json' } }
//       );

//       // !NO TOCAR!
//       // Validacion del rol del usuario para sus vistas basadas en su rol
//       const {token, usuario} = response.data; 

//       localStorage.clear(); 

//       localStorage.setItem('token',token); 
//       localStorage.setItem('rol', usuario.rol);
//       localStorage.setItem('usuario_id',usuario.id);

//       console.log('Usuario autenticado:', response.data);
//       alert('Bienvenido ' + usuario.username);

//         if (usuario.rol === 'jefe_dependencia') {
//         navigate('/jefe-dependencia');
//       } else if (usuario.rol === 'funcionario'){
//         navigate('/funcionario');
//       } else if (usuario.rol === 'admin') {
//         navigate('/admin');
//       } else if (usuario.rol === 'usuario') {
//         navigate('/usuario');
//       } else {
//         navigate('/login');
//       }

//       } catch (error) {
//       console.error('Error al iniciar sesión:', error);
//       alert('Error en el inicio de sesión');
//     }
//   };

//   return (
//     <form onSubmit={handleLogin}>
//       <input
//         type="text"
//         placeholder="Usuario"
//         value={credentials.username}
//         onChange={(e) =>
//           setCredentials({ ...credentials, username: e.target.value })
//         }
//       />
//       <input
//         type="password"
//         placeholder="Contraseña"
//         value={credentials.password}
//         onChange={(e) =>
//           setCredentials({ ...credentials, password: e.target.value })
//         }
//       />
//       <button type="submit">Iniciar sesión</button>
//     </form>
//   );
// };

// export default LoginPage;