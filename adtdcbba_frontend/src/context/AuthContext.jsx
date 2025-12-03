import React, { 
    createContext, 
    useState, 
    useEffect, 
    useContext, 
    useMemo, 
    useCallback 
} from 'react';
import authService from '../services/authService';
import { api } from '../config/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [userRoles, setUserRoles] = useState([]); 
    const [user, setUser] = useState(null); 
    const [loading, setLoading] = useState(true);

    /**
     * checkAuth: Función central de seguridad.
     * 1. Obtiene el token CSRF del backend (necesario para cookies HttpOnly).
     * 2. Verifica si la sesión es válida llamando a /users/me/.
     * 3. Si el token expiró, el interceptor de api.js intentará renovarlo automáticamente antes de fallar.
     */
    const checkAuth = useCallback(async () => {
        try {
            // PASO 1: Obtener Cookie CSRF (Vital para seguridad)
            await api.get('/auth/csrf/');

            // PASO 2: Obtener usuario. Si falla con 401, el interceptor ya intentó refresh.
            const userData = await authService.getCurrentUser();
            
            // Si llegamos aquí, todo está en orden
            setIsLoggedIn(true);
            setUser(userData);
            setUserRoles(userData.groups || []); // O userData.role si usas el código directo
        } catch (error) { 
            // Si es un error 401 (No autorizado), es normal (usuario no logueado o sesión caducada).
            // Si es otro error (500, Network Error), lo logueamos para depuración.
            if (error.response && error.response.status !== 401) {
                console.error("Advertencia: Error verificando sesión:", error);
            }

            // Limpiamos el estado
            setIsLoggedIn(false);
            setUser(null);
            setUserRoles([]);
        } finally {
            // IMPORTANTE: Desbloquear la UI independientemente del resultado
            setLoading(false);
        }
    }, []);

    // Ejecutar checkAuth al montar la app
    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    const login = useCallback(async (username, password) => {
        await authService.login(username, password);
        await checkAuth(); // Refrescamos estado global tras login exitoso
        return true;
    }, [checkAuth]);

    const logout = useCallback(async () => {
        try {
            await authService.logout(); 
        } catch (error) {
            console.error("Error al cerrar sesión en servidor", error);
        } finally {
            // Limpiamos estado local SIEMPRE, aunque falle el backend
            setIsLoggedIn(false);
            setUser(null);
            setUserRoles([]);
            // Opcional: window.location.reload() para limpiar memoria de JS
        }
    }, []);

    const hasRole = useCallback(
        (role) => userRoles.includes(role),
        [userRoles] 
    );

    const value = useMemo(
        () => ({
            isLoggedIn,
            user,
            userRoles,
            loading,
            login,
            logout,
            hasRole
        }), 
        [isLoggedIn, user, userRoles, loading, login, logout, hasRole]
    );

    return (
        <AuthContext.Provider value={value}>
            {!loading && children} 
        </AuthContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);