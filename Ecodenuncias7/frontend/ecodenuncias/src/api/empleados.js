import axios from 'axios';

// Asegúrate de usar la IP o dominio correcto de tu servidor Django
const API_URL = "http://10.3.43.142:8000/api/staff/"; 

export const getStaff = async () => {
    try {
        const response = await axios.get(API_URL);
        return response.data; // Retorna el array de objetos que mostraste
    } catch (error) {
        console.error("Error al obtener el staff:", error);
        return [];
    }
};