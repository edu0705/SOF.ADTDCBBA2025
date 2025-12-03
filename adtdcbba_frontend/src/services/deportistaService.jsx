import api from '../config/api';

const deportistaService = {
    getAll: async () => {
        const response = await api.get('/deportistas/');
        // FIX: Desempaquetar siempre
        return response.data.results || response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/deportistas/${id}/`);
        return response.data;
    },

    create: async (data) => {
        const response = await api.post('/deportistas/', data);
        return response.data;
    },

    update: async (id, data) => {
        const response = await api.patch(`/deportistas/${id}/`, data);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/deportistas/${id}/`);
        return response.data;
    }
};

export default deportistaService;