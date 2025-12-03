import api from '../config/api';

const inscripcionService = {
    getAll: async () => {
        try {
            const response = await api.get('/competencias/inscripciones/');
            if (!response.data) return [];
            return response.data.results || response.data;
        } catch (error) {
            console.error("Error fetching inscripciones:", error);
            return [];
        }
    },

    getById: async (id) => {
        const response = await api.get(`/competencias/inscripciones/${id}/`);
        return response.data;
    },

    create: async (data) => {
        const response = await api.post('/competencias/inscripciones/create/', data);
        return response.data;
    },

    update: async (id, data) => {
        const response = await api.patch(`/competencias/inscripciones/${id}/`, data);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/competencias/inscripciones/${id}/`);
        return response.data;
    },

    downloadReceipt: async (id) => {
        const response = await api.get(`/competencias/inscripciones/${id}/print_receipt/`, {
            responseType: 'blob'
        });
        return response.data;
    }
};

export default inscripcionService;