import api from '../config/api';

const competenciaService = {
    getAll: async () => {
        try {
            const response = await api.get('/competencias/competencias/');
            if (!response.data) return [];
            return response.data.results || response.data;
        } catch (error) {
            console.error("Error fetching competencias:", error);
            return [];
        }
    },

    getById: async (id) => {
        const response = await api.get(`/competencias/competencias/${id}/`);
        return response.data;
    },

    create: async (data) => {
        const response = await api.post('/competencias/competencias/', data);
        return response.data;
    },

    getCategorias: async () => {
        try {
            const response = await api.get('/competencias/categorias/');
            if (!response.data) return [];
            return response.data.results || response.data;
        } catch (error) {
            console.error("Error fetching categorias:", error);
            return [];
        }
    },
    
    getModalidades: async () => {
        try {
            const response = await api.get('/competencias/modalidades/');
            if (!response.data) return [];
            return response.data.results || response.data;
        } catch (error) {
            console.error("Error fetching modalidades:", error);
            return [];
        }
    },

    getPoligonos: async () => {
        try {
            const response = await api.get('/competencias/poligonos/');
            if (!response.data) return [];
            return response.data.results || response.data;
        } catch (error) {
            console.error("Error fetching poligonos:", error);
            return [];
        }
    },

    getJueces: async () => {
        try {
            const response = await api.get('/competencias/jueces/');
            if (!response.data) return [];
            return response.data.results || response.data;
        } catch (error) {
            console.error("Error fetching jueces:", error);
            return [];
        }
    },

    downloadConvocatoria: async (id) => {
        const response = await api.get(`/competencias/competencias/${id}/print_convocatoria/`, {
            responseType: 'blob'
        });
        return response.data;
    }
};

export default competenciaService;