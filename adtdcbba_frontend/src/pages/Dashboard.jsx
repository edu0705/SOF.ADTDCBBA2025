/* eslint-disable */
import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { User, Calendar, Trophy, ArrowRight, Target, LogOut, Loader2 } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle'; // Importamos el toggle

const Dashboard = () => {
  const { user, userRoles, logout, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      const staffRoles = ['admin', 'juez', 'club', 'tesorero', 'reafuc', 'poligono'];
      const isStaff = user.is_superuser || userRoles.some(r => staffRoles.includes(r.toLowerCase()));
      if (isStaff) navigate('/admin/dashboard', { replace: true });
    }
  }, [userRoles, user, loading, navigate]);

  const handleLogout = () => { logout(); navigate('/login'); };

  if (loading) return <div className="h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950"><Loader2 className="animate-spin text-blue-600" /></div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans transition-colors duration-300">
      {/* Navbar */}
      <nav className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex justify-between items-center sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-200 dark:shadow-none">
            <Target size={18} />
          </div>
          <span className="font-bold text-lg text-slate-800 dark:text-white tracking-tight">ADT<span className="text-blue-600 dark:text-blue-400">Portal</span></span>
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{user?.first_name || user?.username}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full inline-block">Atleta</p>
          </div>
          <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all" title="Cerrar Sesión">
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto p-6 md:p-10 space-y-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl shadow-blue-900/20 dark:shadow-none relative overflow-hidden">
          <div className="relative z-10">
            <h1 className="text-3xl font-bold mb-2">Hola, {user?.first_name || 'Atleta'} 👋</h1>
            <p className="text-blue-100 max-w-lg text-lg">Bienvenido a tu panel personal.</p>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Tarjetas Menú */}
          <Link to="/inscripcion/nueva" className="block group h-full">
            <motion.div whileHover={{ y: -5 }} className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 group-hover:shadow-md transition-all h-full">
              <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"><Calendar size={24} /></div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Inscripciones</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm flex items-center gap-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">Ver calendario <ArrowRight size={14} /></p>
            </motion.div>
          </Link>

          <Link to="/resultados" className="block group h-full">
            <motion.div whileHover={{ y: -5 }} className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 group-hover:shadow-md transition-all h-full">
              <div className="w-12 h-12 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"><Trophy size={24} /></div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Resultados</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm flex items-center gap-1 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">Ver historial <ArrowRight size={14} /></p>
            </motion.div>
          </Link>

          <Link to="/perfil" className="block group h-full">
            <motion.div whileHover={{ y: -5 }} className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 group-hover:shadow-md transition-all h-full">
              <div className="w-12 h-12 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"><User size={24} /></div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Mi Perfil</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm flex items-center gap-1 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">Editar datos <ArrowRight size={14} /></p>
            </motion.div>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;