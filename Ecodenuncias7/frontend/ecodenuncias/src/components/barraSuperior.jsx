import React from "react";
import "../styles/barraSuperior.css";
import logo from "../assets/logo_texto.png";

function BarraSuperior() {
  return (
    <header className="barra-superior">

      {/* Ley - lado izquierdo */}
      <div className="ley-superior">
       <a
          href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=167988"
          target="_blank"
          rel="noopener noreferrer"
          className="ley-text"
        >
          Ley 2111 de 2021
        </a>
      </div>

      {/* Logo y frase - lado derecho */}
      <div className="logo-box">
        <img src={logo} alt="EcoDenuncias" className="logo-superior" />
      
      </div>

    </header>
  );
}

export default BarraSuperior;