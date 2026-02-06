import React from "react";
import BarraSuperior from "../../components/barraSuperior";
import "../../styles/solicitudesJefe.css"

function SolicitudesJefe() {
    const [search, setSearch] = useState("");

    return (
        <div className="container1">
            <BarraSuperior/>
            <div className="bienvenidos">
                <h1>BIENVENIDO</h1>
            </div>
        </div>
    );
}

export default SolicitudesJefe;