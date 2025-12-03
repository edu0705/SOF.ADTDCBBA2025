import axios from 'axios';

// Definición de URLs base (toman variables de entorno de Vite o usan defaults)
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const WS_BASE_URL = import.meta.env.VITE_WS_URL || `ws://${window.location.host}/ws`;

// Crear instancia de Axios
const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true, // CRÍTICO: Permite enviar/recibir Cookies (HttpOnly)
    xsrfCookieName: 'csrftoken', // Nombre estándar de la cookie CSRF de Django
    xsrfHeaderName: 'X-CSRFToken', // Nombre del header que espera Django
});

// Interceptor de Respuesta: Manejo automático de Token Refresh
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // Si recibimos un 401 (No autorizado) y no hemos reintentado aún...
        // Y aseguramos que el error no venga de la ruta de login (para evitar bucles)
        if (
            error.response?.status === 401 && 
            !originalRequest._retry && 
            !originalRequest.url.includes('/auth/login')
        ) {
            originalRequest._retry = true;
            try {
                // Intentamos refrescar el token silenciosamente
                // Usamos una instancia limpia de axios para evitar interceptores en esta llamada
                await axios.post(
                    `${API_BASE_URL}/auth/refresh/`, 
                    {}, 
                    { withCredentials: true }
                );
                
                // Si el refresh funciona, reintentamos la petición original
                return api(originalRequest);
            } catch (refreshError) {
                // Si el refresh falla (token expirado, etc.), rechazamos la promesa.
                // El AuthContext detectará esto y cerrará la sesión en el frontend.
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);

// EXPORTACIONES (LA CORRECCIÓN DEL ERROR DE BUILD)
// 1. Exportación nombrada (para cuando usas { api } o necesitas las URLs)
export { api, API_BASE_URL, WS_BASE_URL };

// 2. Exportación por defecto (para "import api from ...")
export default api;