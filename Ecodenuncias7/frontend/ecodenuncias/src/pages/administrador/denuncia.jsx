import React, { useEffect, useState } from "react";

import BarraSuperior from "../../components/barraSuperior.jsx";
import "../../styles/denuncia.css";
import Sidebar from "../../components/Sidebar";


import denunciasIcon from "../../assets/icons/denuncia.png";
import iconDenuncia from "../../assets/icons/denuncia.png";
import iconResuelta from "../../assets/icons/icono_resuelta.png";
import iconTramite from "../../assets/icons/icono_tramite.png";
import iconVencida from "../../assets/icons/icono_vencido.png";

import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
} from "chart.js";
import { Line } from "react-chartjs-2";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

const Denuncias = () => {
  const navigate = useNavigate();

  // 📌 Estado para abrir/cerrar sidebar
  const [isOpen, setIsOpen] = useState(false);
  const toggleSidebar = () => setIsOpen(!isOpen);



  // 📌 Datos tarjetas y gráficas
  const [stats, setStats] = useState({
    denuncias: 0,
    resueltas: 0,
    tramite: 0,
    vencidas: 0,
  });

  const [chartData, setChartData] = useState(null);
  const [mapPoints, setMapPoints] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resStats = await axios.get("http://localhost:8000/api/denuncias/stats/");
        const resChart = await axios.get("http://localhost:8000/api/denuncias/grafica/");
        const resMap = await axios.get("http://localhost:8000/api/denuncias/puntos/");

        setStats(resStats.data);
        setChartData(resChart.data);
        setMapPoints(resMap.data);

      } catch (error) {
        console.error("Error cargando datos del backend:", error);
      }
    };

    fetchData();
  }, []);

  const defaultChart = {
    labels: ["Enero", "Febrero", "Marzo"],
    datasets: [
      { label: "Cargando datos…", data: [0, 0, 0], borderColor: "#ccc" }
    ]
  };

  return (
    <>
      <BarraSuperior />

      <div className="hamburger-btn" onClick={toggleSidebar}>
        <div className="line"></div>
        <div className="line"></div>
        <div className="line"></div>
      </div>

      {isOpen && (
        <Sidebar isOpen={isOpen} toggleSidebar={toggleSidebar} />
      )}




      <div className="sol-container">

        {/* TÍTULO */}
        <div className="consultas-titulo">
          <img src={denunciasIcon} className="consultas-icono" alt="" />
          <h1>DENUNCIAS</h1>
        </div>

        {/* TARJETAS */}
        <div className="sol-cards">

          <div className="sol-card" onClick={() => navigate("/listar-denuncias")}>
            <div className="sol-icon-box">
              <img src={iconDenuncia} className="sol-icon" alt="" />
            </div>
            <div className="sol-info">
              <p className="sol-label">DENUNCIAS</p>
              <p className="sol-number">{stats.denuncias}</p>
            </div>
          </div>

          <div className="sol-card">
            <div className="sol-icon-box">
              <img src={iconResuelta} className="sol-icon" alt="" />
            </div>
            <div className="sol-info">
              <p className="sol-label">RESUELTAS</p>
              <p className="sol-number">{stats.resueltas}</p>
            </div>
          </div>

          <div className="sol-card">
            <div className="sol-icon-box">
              <img src={iconTramite} className="sol-icon" alt="" />
            </div>
            <div className="sol-info">
              <p className="sol-label">EN TRÁMITE</p>
              <p className="sol-number">{stats.tramite}</p>
            </div>
          </div>

          <div className="sol-card">
            <div className="sol-icon-box">
              <img src={iconVencida} className="sol-icon" alt="" />
            </div>
            <div className="sol-info">
              <p className="sol-label">VENCIDAS</p>
              <p className="sol-number">{stats.vencidas}</p>
            </div>
          </div>
        </div>

        {/* MAPA + GRÁFICO */}
        <div className="sol-bottom">

          <div className="sol-map">
            <MapContainer
              center={[2.45, -76.61]}
              zoom={8}
              style={{ width: "100%", height: "100%" }}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

              {mapPoints.map((p, index) => (
                <Marker key={index} position={[p.lat, p.lng]}>
                  <Popup>{p.nombre}</Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>

          <div className="sol-chart">
            <h2>DELITOS AMBIENTALES - CAUCA</h2>
            <Line
              data={chartData || defaultChart}
              options={{
                responsive: true,
                scales: { y: { beginAtZero: true } }
              }}
            />
          </div>

        </div>

      </div>
    </>
  );
};

export default Denuncias;