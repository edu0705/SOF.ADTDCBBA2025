/* eslint-disable */
import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, Users, Trophy, Target, Shield, 
  LogOut, Menu, X, ChevronRight, Bell, 
  FileText, Briefcase, Medal, Crosshair, BarChart3, 
  Layers 
} from 'lucide-react';
import ThemeToggle from './ThemeToggle'; // <--- IMPORTAR COMPONENTE DE TOGGLE

const AdminLayout = () => {
  const { user, userRoles, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const menuConfig = [
    { 
      section: "Principal",
      items: [
        { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'juez', 'club', 'tesorero'] },
      ]
    },
    {
      section: "Gestión Deportiva",
      items: [
        { path: '/admin/competencias', label: 'Competencias', icon: Trophy, roles: ['admin', 'juez', 'poligono'] },
        { path: '/admin/inscripciones', label: 'Inscripciones', icon: FileText, roles: ['admin', 'tesorero', 'club'] },
      ]
    },
    {
      section: "Entidades",
      items: [
        { path: '/admin/deportistas', label: 'Deportistas', icon: Users, roles: ['admin', 'reafuc', 'club'] },
        { path: '/admin/clubs', label: 'Clubes', icon: Briefcase, roles: ['admin', 'reafuc'] },
        { path: '/admin/armas', label: 'Armas', icon: Crosshair, roles: ['admin', 'reafuc'] },
      ]
    },
    {
      section: "Configuración Técnica",
      items: [
        { path: '/admin/poligonos', label: 'Polígonos', icon: Target, roles: ['admin'] },
        { path: '/admin/modalidades', label: 'Modalidades', icon: Medal, roles: ['admin'] },
        { path: '/admin/categorias', label: 'Categorías', icon: Layers, roles: ['admin'] },
        { path: '/admin/jueces', label: 'Jueces', icon: Shield, roles: ['admin'] },
      ]
    },
    {
      section: "Reportes & Emisión",
      items: [
        { path: '/admin/reportes', label: 'Reportes Generales', icon: BarChart3, roles: ['admin', 'tesorero'] },
      ]
    }
  ];

  const getVisibleMenu = () => {
    if (user?.is_superuser) return menuConfig;
    return menuConfig.map(group => ({
      ...group,
      items: group.items.filter(item => 
        item.roles.some(role => userRoles.map(r => r.toLowerCase()).includes(role.toLowerCase()))
      )
    })).filter(group => group.items.length > 0);
  };

  const visibleMenu = getVisibleMenu();

  return (
    // Agregamos dark:bg-slate-950 para el fondo general en modo oscuro
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden font-sans transition-colors duration-300">
      
      {/* SIDEBAR */}
      <motion.aside 
        initial={{ width: 260 }}
        animate={{ width: isOpen ? 260 : 80 }}
        className="bg-slate-900 text-white flex flex-col shadow-2xl z-50 relative h-full transition-all duration-300 dark:border-r dark:border-slate-800"
      >
        <div className="h-20 flex items-center justify-center border-b border-slate-800/50">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shrink-0">
              <Target className="text-white" size={24} />
            </div>
            {isOpen && <span className="font-bold text-xl tracking-tight whitespace-nowrap">ADT<span className="text-blue-400">System</span></span>}
          </div>
        </div>

        <button onClick={() => setIsOpen(!isOpen)} className="absolute -right-3 top-24 bg-blue-600 p-1 rounded-full text-white shadow-lg border-2 border-slate-50 dark:border-slate-800 z-50 cursor-pointer hover:bg-blue-500">
          {isOpen ? <X size={14} /> : <Menu size={14} />}
        </button>

        <nav className="flex-1 py-6 px-3 space-y-6 overflow-y-auto scrollbar-hide">
          {visibleMenu.map((group, idx) => (
            <div key={idx}>
              {isOpen && <p className="px-4 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{group.section}</p>}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = location.pathname.startsWith(item.path);
                  return (
                    <Link key={item.path} to={item.path} className="block group">
                      <div className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 
                        ${isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
                        <item.icon size={20} className={`shrink-0 ${isActive ? '' : 'group-hover:text-blue-400 transition-colors'}`} />
                        {isOpen && <span className="font-medium text-sm whitespace-nowrap">{item.label}</span>}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-900/50">
          <div className={`flex items-center gap-3 ${!isOpen && 'justify-center'}`}>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white font-bold shrink-0 border border-slate-600">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            {isOpen && (
              <div className="flex-1 min-w-0 overflow-hidden">
                <p className="text-sm font-semibold text-white truncate">{user?.first_name || 'Admin'}</p>
                <p className="text-[10px] text-blue-400 font-bold uppercase truncate">{user?.is_superuser ? 'Super Admin' : (userRoles[0] || 'Usuario')}</p>
                <button onClick={handleLogout} className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 mt-1 cursor-pointer">
                  <LogOut size={12} /> Salir
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 relative transition-colors duration-300">
        
        {/* HEADER */}
        <header className="h-16 px-8 flex items-center justify-between shrink-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-800 z-10 transition-colors duration-300">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm">
            <span className="font-medium">Admin</span> <ChevronRight size={14} /> 
            <span className="font-bold text-slate-800 dark:text-slate-100 capitalize">{location.pathname.split('/').pop()}</span>
          </div>
          
          <div className="flex items-center gap-4">
            {/* BOTÓN DE TEMA OSCURO */}
            <ThemeToggle />
            
            <button className="relative p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 rounded-full transition-colors">
              <Bell size={20} />
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="flex-1 overflow-x-hidden overflow-y-auto p-6 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;