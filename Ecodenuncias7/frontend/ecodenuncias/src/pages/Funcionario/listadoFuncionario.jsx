import React, { useState, useEffect } from 'react'; // Agregamos useEffect
import Swal from "sweetalert2";
import iconoActivo from "../../assets/icons/iconoActivo.png";
import iconoFuncionarios from "../../assets/icons/iconoFuncionarios.png";
import iconoRolesPermisos from "../../assets/icons/iconoRolesPermisos.png";
import iconoInactivo from "../../assets/icons/iconoInactivo.png";
import "../../styles/listadoFuncionario.css";
import { Link } from "react-router-dom";
import { FaEdit, FaTrash, FaKey } from "react-icons/fa";
import BarraSuperior from '../../components/barraSuperior.jsx';
import { getStaff } from "../../api/empleados"; // Importamos la conexión real

function ListadoFuncionario() {
  const [search, setSearch] = useState("");
  const [funcionarios, setFuncionarios] = useState([]); // Ahora inicia vacío
  const [loading, setLoading] = useState(true); // Para saber si está cargando

  const [mostrarPermiso, setMostrarPermiso] = useState(false);
  const [funcionarioSeleccionado, setFuncionarioSeleccionado] = useState(null);

  // --- LLAMADA REAL A LA API ---
  const cargarDatos = async () => {
    setLoading(true);
    const data = await getStaff();
    setFuncionarios(data);
    setLoading(false);
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  // Lógica de contadores dinámicos basados en la API
  const totalActivos = funcionarios.filter(f => f.is_active === true).length;
  const totalInactivos = funcionarios.filter(f => f.is_active === false).length;

  // Filtrado ajustado a los campos de tu JSON (first_name, last_name, email)
  const filtered = funcionarios.filter(f =>
    f.first_name?.toLowerCase().includes(search.toLowerCase()) ||
    f.last_name?.toLowerCase().includes(search.toLowerCase()) ||
    f.email?.toLowerCase().includes(search.toLowerCase())
  );

  const abrirPermisos = (funcionario) => {
    setFuncionarioSeleccionado(funcionario);
    setMostrarPermiso(true);
  };

  // Mantengo tus funciones de UI (puedes luego conectarlas a POST/PUT de la API)
  const agregarFuncionario = () => { /* ... tu código de Swal ... */ };
  const eliminarFuncionario = (id) => { /* ... tu código de Swal ... */ };
  const editarFuncionario = (id) => { /* ... tu código de Swal ... */ };

  return (
    <div className="d-flex main-bg">
      <div className="content flex-grow-1 p-4">
        <BarraSuperior />
        <div className="d-flex align-items-center mt-3">
          <img className='iconoFuncionario' src={iconoFuncionarios} alt="logo" style={{width: '40px', marginRight: '10px'}} />
          <h2 className="fw-bold text-success m-0">EMPLEADOS</h2>
        </div>
        <p className="text-success">Listado de Funcionarios del Sistema (Datos Reales)</p>

        {/* Contadores Dinámicos Reales */}
        <div className="d-flex gap-3 mb-4">
          <div className="card-counter active">
            <div className='counterIcon active'>
              <img className='iconoActivo' src={iconoActivo} alt="activo" />
            </div>
            <div>
              <small>ACTIVOS</small>
              <h5>{totalActivos}</h5>
            </div>
          </div>
          <div className="card-counter inactive">
            <div className='counterIcon inactive'>
              <img className='iconoInactivo' src={iconoInactivo} alt="inactivo" />
            </div>
            <div>
              <small>INACTIVOS</small>
              <h5>{totalInactivos}</h5>
            </div>
          </div>
          <div className='card-counter rolPer'>
            <div className='counterIcon'>
              <img className='iconoRolesPermisos' src={iconoRolesPermisos} alt="roles" />
            </div>
            <Link className='btn text-white fw-bold' to="/funcionario/rolesPermisos">Roles y Permisos</Link>
          </div>
        </div>

        <div className='content-table bg-white p-3 rounded shadow-sm'>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <button className="btn btn-success btn-sm me-2" onClick={agregarFuncionario}>+ Nuevo</button>
              <button className="btn btn-outline-dark btn-sm me-2">Excel</button>
            </div>
            <input
              type="text"
              placeholder="Buscar por nombre o correo..."
              className="form-control form-control-sm w-25"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle text-center">
              <thead className="table-success">
                <tr>
                  <th>IDENTIFICACIÓN</th>
                  <th>NOMBRE</th>
                  <th>APELLIDO</th>
                  <th>CORREO</th>
                  <th>TELÉFONO</th>
                  <th>ESTADO</th>
                  <th>ACCIONES</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="7">Cargando datos desde el servidor...</td></tr>
                ) : filtered.map((f, index) => (
                  <tr key={f.username || index}>
                    <td className="fw-bold">{f.identificacion}</td>
                    <td>{f.first_name}</td>
                    <td>{f.last_name}</td>
                    <td>{f.email}</td>
                    <td>{f.telefono || 'N/A'}</td>
                    <td>
                      <span className={`badge ${f.is_active ? 'bg-success' : 'bg-danger'}`}>
                        {f.is_active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-link text-info p-1" onClick={() => editarFuncionario(f.identificacion)}><FaEdit /></button>
                      <button className="btn btn-link text-danger p-1" onClick={() => eliminarFuncionario(f.identificacion)}><FaTrash /></button>
                      <button className="btn btn-link text-success p-1" onClick={() => abrirPermisos(f)}><FaKey /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* MODAL PERMISOS (Se mantiene igual) */}
        {mostrarPermiso && (
          <div className="modal-fondo" style={{position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000}}>
            <div className="modal-permisos bg-white p-4 rounded shadow-lg" style={{width: '400px'}}>
              <div className="modal-header d-flex justify-content-between border-bottom pb-2 mb-3">
                <strong className="text-success">🔑 Permisos Temporales</strong>
                <button className="btn-close" onClick={() => setMostrarPermiso(false)}></button>
              </div>
              <div className="modal-body">
                <p><strong>Funcionario:</strong> {funcionarioSeleccionado?.first_name} {funcionarioSeleccionado?.last_name}</p>
                {/* ... resto de tu modal ... */}
                <div className="d-flex justify-content-end gap-2 mt-4">
                  <button className="btn btn-danger btn-sm" onClick={() => setMostrarPermiso(false)}>Cancelar</button>
                  <button className="btn btn-success btn-sm" onClick={() => {Swal.fire("Éxito", "Permiso otorgado", "success"); setMostrarPermiso(false);}}>Conceder</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ListadoFuncionario;