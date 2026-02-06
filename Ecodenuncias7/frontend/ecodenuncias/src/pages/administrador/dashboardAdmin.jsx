import React from "react";
import { Link } from "react-router-dom"; 
import "../../styles/sidebar.css";
import "bootstrap/dist/css/bootstrap.min.css";

// Íconos
import denIcon from "../../assets/icons/den_icon.png";
import soliIcon from "../../assets/icons/soli_icon.png";
import consIcon from "../../assets/icons/cons_icon.png";
import funcIcon from "../../assets/icons/func_icon.png";
import userIcon from "../../assets/icons/avatar.png";

export default function Sidebar({ isOpen }) {  
  return (
    
    <div className={`eco-sidebar ${isOpen ? "open" : ""}`}>
      <div className="sidebar-menu">
        <div className="menu-item active">
          <Link to="/admin/dashboard" className="menu-link">
            <span>INICIO</span>
          </Link>
        </div>

        <div className="menu-item">
          <Link to="/menu-denuncias" className="menu-link">
            <img src={denIcon} alt="Denuncias" className="menu-icon" />
            <span>MENU DENUNCIAS</span>
          </Link>
        </div>

        {/* Buscar la ruta que dirija al menu de solicitudes */}
        <div className="menu-item">
          <Link to="/menu-solicitudes" className="menu-link">
            <img src={soliIcon} alt="Solicitudes" className="menu-icon" />
            <span>MENU SOLICITUDES</span>
          </Link>
        </div>

        <div className="menu-item">
          <Link to="/listado-empleados" className="menu-link">
            <img src={funcIcon} alt="Empleados" className="menu-icon" />
            <span>EMPLEADOS</span>
          </Link>
        </div>

        <div className="menu-item">
          <Link to="/consulta-sistema" className="menu-link">
            <img src={consIcon} alt="Consultas" className="menu-icon" />
            <span>CONSULTAS</span>
          </Link>
        </div>

        <div className="menu-item">
        <Link to="/profile" className="menu-link">
          <img src={userIcon} alt="Usuario" className="menu-icon" />
          <span>PERFIL</span>
        </Link>
        </div>
      </div>            
    </div>
  );    
}

