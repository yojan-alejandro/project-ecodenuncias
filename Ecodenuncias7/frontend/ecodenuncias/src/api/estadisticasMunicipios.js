import L from "leaflet";
import "leaflet/dist/leaflet.css";

async function cargarEstadisticasMunicipios() {
    try {
        const r = await fetch("/api/denuncias/estadisticas/municipios/");
        const data = await r.json();
        return data.estadisticas || [];
    } catch (error) {
        console.error("Error cargando estadísticas:", error);
        return [];
    }
}

async function pintarMunicipios(map, municipiosGeoJson) {
    const estadisticas = await cargarEstadisticasMunicipios();
    if (!estadisticas.length) return;

    const municipioTop = estadisticas[0].municipio__nombre_municipio;

    L.geoJSON(municipiosGeoJson, {
        style: feature => {
            const nombre = feature.properties.NOMBRE;

            if (nombre === municipioTop) {
                return {
                    color: "#ff0000",
                    fillColor: "#ff0000",
                    weight: 2,
                    fillOpacity: 0.6
                };
            }

            return {
                color: "#00aa00",
                fillColor: "#00aa00",
                weight: 1,
                fillOpacity: 0.4
            };
        },

        onEachFeature: (feature, layer) => {
            const nombre = feature.properties.NOMBRE;
            const registro = estadisticas.find(
                x => x.municipio__nombre_municipio === nombre
            );

            layer.bindPopup(`
                <b>${nombre}</b><br>
                Denuncias: ${registro ? registro.total : 0}
            `);
        }
    }).addTo(map);
}

export { pintarMunicipios, cargarEstadisticasMunicipios };
