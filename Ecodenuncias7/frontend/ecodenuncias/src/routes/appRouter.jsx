import { Routes, Route } from "react-router-dom";

import ListadoSolicitudes from '../pages/administrador/listadoSolicitudes.jsx'; // O la ruta donde esté tu archivo

// Testeo
import RoleTest from "../components/testRol.jsx";

// !Las rutas deben seguir este orden no deben salirse de la estructura!

// Vista inicial
import Home from "../components/home.jsx";

// Usuarios 
import ProfilePrueba from "../components/profile.jsx";
import InicioBienvenida from "../components/inicioBienvenida.jsx";
import Inicio from "../components/inicio.jsx";
import SolicitudesU from "../pages/usuario/solicitudes.jsx"
import MenuSolicitudes from "../components/menu.jsx";
import SolicitudRadicada from "../components/RadicadoSolicitud.jsx";
import Consulta from "../pages/usuario/consulta.jsx";
import ConsultaDenuncia from "../pages/usuario/consultaDenuncia.jsx";
import ConsultaSolicitud from "../pages/usuario/consultaSolicitud.jsx";
import Ayuda from "../pages/usuario/ayuda.jsx";
import CrearDenuncia from '../pages/crearDenuncia.jsx'
import ListadoDenuncias from '../pages/listarDenuncia.jsx' 

// detalle 
import ConsultaDetalle from "../components/consultaDetalle.jsx";

// Administrador
import DashboardAdmin from "../pages/administrador/dashboardAdmin.jsx";
import ListarTerritoriales from "../pages/administrador/listarTerritoriales.jsx";
import ListarMunicipios from "../pages/administrador/listarMunicipios.jsx";
import ListarDependencias from "../pages/administrador/listarDependencias.jsx";
import DetalleDependencia from "../pages/administrador/detalleDependencia.jsx";
import ListadoDenuncia from "../pages/administrador/listadoDenuncia.jsx";
import DenunciaDetalle from "../pages/administrador/denunciaDetalle.jsx";
import Busqueda from "../pages/administrador/busqueda.jsx";
import Denuncia from "../pages/administrador/denuncia.jsx";
import ConsultasA from "../pages/administrador/consultas.jsx";
import Sidebar from "../components/Sidebar.jsx";
import SolicitudesAdmin from "../pages/administrador/solicitudesAdmin.jsx";
import DetalleSolicitud from "../pages/administrador/detalleSolicitudes.jsx";
import GestionRoles from "../pages/administrador/gestionRoles.jsx"; // Crear la pagina

// Jefe de dependencia
// import DashboardJefe from "../pages/jefeDependencia/dashboardJefe.jsx";
// import SolicitudesJefe from "../pages/jefeDependencia/solicitudes.jsx";
import DenunciasJefe from "../pages/jefeDependencia/denuncias.jsx";
// import FuncionariosJefe from "../pages/jefeDependencia/funcionarios.jsx";
// import EstadisticasJefe from "../pages/jefeDependencia/estadisticas.jsx";

// Funcionario
import DashboardFuncionario from "../pages/Funcionario/dashboardFuncionario.jsx";
import Asignadas from "../pages/Funcionario/asignadas.jsx";
import Denuncias1 from "../pages/Funcionario/denuncias1.jsx";
// import SolicitudesAsignadas from "../pages/Funcionario/solicitudesAsignadas.jsx";
// import DetallesSolicitudes from "../pages/Funcionario/detallesSolicitudes.jsx";
import Detalles from "../pages/Funcionario/detalle.jsx";
// import Resultados from "../pages/Funcionario/resultados.jsx";
// import Observaciones from "../pages/Funcionario/observaciones.jsx";
import ListadoFuncionario from "../pages/Funcionario/listadoFuncionario.jsx";
import RolesPermisosFuncionario from "../pages/Funcionario/rolesPermisosFuncionario.jsx"; //
// import ListadoSolicitudes from "../pages/administrador/listadoSolicitudes.jsx";

// Autenticacion
import LoginPage from "../pages/loginPaga.jsx";
import RegisterPage from "../pages/registerPage.jsx";
import setupCsrfToken from '../api/setupCsrf.js';
import Confirmacion from "../pages/confirmacion.jsx";
import ForgotPasswordPage from "../pages/recuperarContraseña.jsx";

setupCsrfToken(); // 👈

function AppRouter() {
  return (
    <Routes>          
      {/* ? */}
      <Route path="/sidebar" element={<Sidebar />} />
      <Route path="/confirmacion" element={<Confirmacion/>} />
      <Route path="/listar-denuncias-a" element={<ListadoDenuncia />} /> {/* Averiguar a donde van */}
      {/* <Route path="/busqueda-solicitudes" element={<BusquedaSolicitudes />} /> */}
      <Route path="/busqueda-denuncia" element={<Busqueda />} />

      {/* Vista principal */}
      <Route path="/" element={<Home />}></Route>

      {/* test */}
      <Route path="/test-rol" element={<RoleTest />} />

      {/* autenticación */}
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/restablecer" element={<ForgotPasswordPage/>} />
      
      {/* --------------------------------------------------------------------- */}
      {/* usuario */}
      <Route path="/profile" element={<ProfilePrueba />} />
      <Route path="/usuario/inicioBienvenida" element={<InicioBienvenida />} />
      <Route path="/inicio" element={<Inicio />} />

      {/* denuncia */}
      <Route path="/crear-denuncia" element={<CrearDenuncia />} />
      
      {/* solicitud */}
      <Route path="/menu-solicitud" element={<MenuSolicitudes />} />
      <Route path="/crear-solicitud" element={<SolicitudesU />} />
      <Route path="/radicado-solicitud" element={<SolicitudRadicada />} />
      
      {/* consulta de requerimientos (D/S)  */}
      <Route path="/consulta-requerimiento" element={<Consulta />} />       {/* Verificar */}
      <Route path="/consulta-denuncia" element={<ConsultaDenuncia />} />
      <Route path="/consulta-solicitud" element={<ConsultaSolicitud />} />
      
      {/*  */}
      <Route path="/ayuda" element={<Ayuda />} />

      {/* De */}
      <Route path="/consulta-denuncia/:id" element={<ConsultaDetalle />} />
      <Route path="/consulta-solicitud/:id" element={<ConsultaDetalle />} />

      {/* --------------------------------------------------------------------- */}
      {/* administrador */}
      <Route path="/admin/dashboard" element={<DashboardAdmin />} />  {/* Dashboard Admin */}

      {/* consulta general */}
      <Route path="/consulta-sistema" element={<ConsultasA />} />

      {/* territorial */}
      <Route path="/territoriales" element={<ListarTerritoriales />} />
      
      {/* municipios */}
      <Route path="/municipios" element={<ListarMunicipios />} />
      
      {/* dependencias */}
      <Route path="/dependencias" element={<ListarDependencias />} />
      <Route path="/dependencia-detalle/:id" element={<DetalleDependencia />} />

      {/* roles */}
      <Route path="/roles" element={<GestionRoles />} />
      <Route path="/roles-permisos" element={<RolesPermisosFuncionario />} />
      {/* <Route path="/roles-usuarios" element={<UsuariosRoles/>}  */} {/* usuarios con roles- integrar despues */}

      {/* denuncia */}
      <Route path="/menu-denuncias" element={<Denuncia />} />
      <Route path="/listar-denuncias" element={<ListadoDenuncias />} />
      <Route path="/denuncia-detalle/:radicado" element={<DenunciaDetalle />} />
      
      {/* solicitud */}
      <Route path="/menu-solicitudes" element={<SolicitudesAdmin />} /> 
      <Route path="/listado-solicitudes" element={<ListadoSolicitudes />} />
      <Route path="/solicitud-detalle/:radicado" element={<DetalleSolicitud />} />

      {/* empleados: funcioanario/jefe */}
      <Route path="/listado-empleados" element={<ListadoFuncionario />} />

      {/* --------------------------------------------------------------------- */}
      {/* jefe */ }
      {/* X */}
      {/* <Route path="/jefe/dashboard" element={<DashboardJefe />} /> */}
      
      {/* poner como el dasboard principal */}
      <Route path="/jefe/denuncias" element={<DenunciasJefe/>}/> {/* principal */}

      {/* <Route path="/jefe/solicitudes" element={<SolicitudesJefe/>}/> */}
      {/* <Route path="/jefe/funcionarios" element={<FuncionariosJefe/>}/> */}
      {/* <Route path="/jefe/estadisticas" element={<EstadisticasJefe/>}/>  */}

      {/* --------------------------------------------------------------------- */}
      {/* funcionario */}
      {/* X */}
      <Route path="/funcionario/dashboard" element={<DashboardFuncionario />} /> 

      {/* poner como el dasboard principal */}
      <Route path="/funcionario/denuncias" element={<Denuncias1 />} /> 
      <Route path="/asignadas" element={<Asignadas />} /> 
      <Route path="/detalles/:radicado" element={<Detalles/>} />

      {/* X */}
      {/* <Route path="/funcionario/SolicitudesAsignadas" element={<SolicitudesAsignadas />} /> */}
      {/* <Route path="/funcionario/DetallesSolicitudes/:radicado" element={<DetallesSolicitudes />} /> */}
      {/* <Route path="/funcionario/resultados" element={<Resultados />} /> */}
      {/* <Route path="/funcionario/observaciones" element={<Observaciones />} /> */}

      {/*  */}
    </Routes>
  );
}

export default AppRouter;