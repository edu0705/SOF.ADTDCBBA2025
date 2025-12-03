import api from '../config/api';

const armaService = {
    getArmas: async () => {
        try {
            // Ruta correcta verificada en urls.py: /api/deportistas/armas/
            const response = await api.get('/deportistas/armas/');
            
            if (!response.data) return [];
            
            // Si viene paginado
            if (response.data.results && Array.isArray(response.data.results)) {
                return response.data.results;
            } 
            // Si viene lista plana
            if (Array.isArray(response.data)) {
                return response.data;
            }
            return [];
        } catch (error) {
            console.error("Error fetching armas:", error);
            return [];
        }
    },

    createArma: async (data) => {
        const response = await api.post('/deportistas/armas/', data);
        return response.data;
    },

    updateArma: async (id, data) => {
        const response = await api.patch(`/deportistas/armas/${id}/`, data);
        return response.data;
    },

    deleteArma: async (id) => {
        const response = await api.delete(`/deportistas/armas/${id}/`);
        return response.data;
    }
};

export default armaService;