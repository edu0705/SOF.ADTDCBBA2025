import api from '../config/api';

const clubService = {
    getClubs: async () => {
        try {
            const response = await api.get('/clubs/');
            
            // --- BLOQUE DE DEPURACIÓN (Míralo en la consola del navegador con F12) ---
            console.log("📡 Respuesta Clubes RAW:", response);
            
            // CASO 1: Respuesta estándar de Axios (tiene .data)
            if (response && response.data) {
                // Si viene paginado por Django (tiene .results), devolvemos el array
                if (response.data.results) return response.data.results;
                // Si es una lista plana directa
                return response.data;
            }
            
            // CASO 2: Si por algún interceptor ya nos llega la data directa (sin .data)
            if (response && response.results) return response.results;
            if (Array.isArray(response)) return response;

            // CASO 3: Respuesta vacía o desconocida
            console.warn("⚠️ Estructura de respuesta inesperada en Clubes:", response);
            return [];

        } catch (error) {
            console.error("❌ Error crítico obteniendo clubes:", error);
            return []; // Retornamos array vacío para que la pantalla no se rompa
        }
    },

    getClubById: async (id) => {
        const response = await api.get(`/clubs/${id}/`);
        return response.data;
    },

    createClub: async (data) => {
        const response = await api.post('/clubs/', data);
        return response.data;
    },

    updateClub: async (id, data) => {
        const response = await api.put(`/clubs/${id}/`, data);
        return response.data;
    },

    deleteClub: async (id) => {
        const response = await api.delete(`/clubs/${id}/`);
        return response.data;
    }
};

export default clubService;