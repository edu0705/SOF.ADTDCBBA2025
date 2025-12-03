/* eslint-disable */
import React from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trophy, Users, Target, Activity, Printer, Download } from 'lucide-react';

const StatBox = ({ label, value, icon: Icon, color }) => (
  <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-center justify-between">
    <div>
      <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">{label}</p>
      <p className="text-3xl font-bold text-slate-800 dark:text-white">{value}</p>
    </div>
    <div className={`p-3 rounded-xl ${color} bg-opacity-10 dark:bg-opacity-20`}>
      <Icon size={24} className={color.replace('bg-', 'text-')} />
    </div>
  </div>
);

const CompetitionStats = () => {
  const { id } = useParams();
  // Mockup data
  const stats = { inscritos: 45, participaron: 42, promedio: 88.5, mejor_puntaje: 99 };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Estadísticas del Evento</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Análisis de rendimiento y participación.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium rounded-xl shadow-sm flex items-center gap-2">
            <Printer size={18} /> Imprimir
          </button>
          <button className="px-4 py-2 bg-slate-900 dark:bg-blue-600 text-white font-medium rounded-xl shadow-lg flex items-center gap-2">
            <Download size={18} /> Exportar
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatBox label="Inscritos" value={stats.inscritos} icon={Users} color="bg-blue-500" />
        <StatBox label="Asistencia" value={`${Math.round((stats.participaron/stats.inscritos)*100)}%`} icon={Activity} color="bg-emerald-500" />
        <StatBox label="Promedio" value={stats.promedio} icon={Target} color="bg-purple-500" />
        <StatBox label="Mejor Marca" value={stats.mejor_puntaje} icon={Trophy} color="bg-amber-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Participación por Club</h3>
          <div className="flex items-center justify-center h-64 bg-slate-50 dark:bg-slate-700/30 rounded-2xl border border-dashed border-slate-200 dark:border-slate-600 text-slate-400">
            Gráfico Circular Aquí
          </div>
        </motion.div>
      </div>
    </div>
  );
};
export default CompetitionStats;