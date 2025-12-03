/* eslint-disable */
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { User, MapPin, Phone, Mail, Award, Target, ArrowLeft, ShieldCheck } from 'lucide-react';
import api from '../config/api';

const DeportistaDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: deportista, isLoading } = useQuery({
    queryKey: ['deportista', id],
    queryFn: async () => (await api.get(`/deportistas/${id}/`)).data
  });

  if (isLoading) return <div className="p-10 text-center text-slate-400">Cargando...</div>;
  if (!deportista) return <div className="p-10 text-center text-red-500">No encontrado</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-8 fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white font-medium transition-colors">
        <ArrowLeft size={18} /> Volver
      </button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden">
        <div className="h-48 bg-gradient-to-r from-slate-900 to-slate-800 dark:from-slate-950 dark:to-slate-900 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] -mr-20 -mt-20" />
          <div className="absolute bottom-4 right-8 flex gap-3">
            <span className="px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-white text-xs font-bold border border-white/20 uppercase tracking-wide">
              {deportista.club_nombre || 'Sin Club'}
            </span>
            <span className="px-4 py-1.5 bg-emerald-500/20 backdrop-blur-md rounded-full text-emerald-300 text-xs font-bold border border-emerald-500/30 uppercase tracking-wide flex items-center gap-1">
              <ShieldCheck size={12} /> Habilitado
            </span>
          </div>
        </div>

        <div className="px-10 pb-10 relative">
          <div className="-mt-20 mb-6 inline-block relative">
            <div className="w-40 h-40 rounded-3xl bg-white dark:bg-slate-900 p-2 shadow-2xl">
              <div className="w-full h-full bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden flex items-center justify-center text-slate-400">
                {deportista.foto ? <img src={deportista.foto} alt="Foto" className="w-full h-full object-cover" /> : <User size={64} />}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-1">{deportista.first_name} {deportista.last_name}</h1>
                <p className="text-slate-500 dark:text-slate-400 text-lg">Atleta Federado • {deportista.categoria_nombre || 'General'}</p>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                  <p className="text-xs font-bold text-slate-400 uppercase mb-1">Cédula</p>
                  <p className="text-lg font-semibold text-slate-800 dark:text-slate-200">{deportista.ci}</p>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                  <p className="text-xs font-bold text-slate-400 uppercase mb-1">Nacimiento</p>
                  <p className="text-lg font-semibold text-slate-800 dark:text-slate-200">{deportista.fecha_nacimiento || '--/--/----'}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                  <MapPin size={18} className="text-slate-400" /> <span>{deportista.ciudad || 'Cochabamba'}, Bolivia</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                  <Mail size={18} className="text-slate-400" /> <span>{deportista.email || 'No registrado'}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                  <Phone size={18} className="text-slate-400" /> <span>{deportista.telefono || '--'}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-3xl border border-blue-100 dark:border-blue-800 text-blue-900 dark:text-blue-200">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-lg text-blue-600 dark:text-blue-200"><Target size={20} /></div>
                  <h3 className="font-bold">Participaciones</h3>
                </div>
                <p className="text-3xl font-black">--</p>
                <p className="text-sm text-blue-600/80 dark:text-blue-300/70">Competencias oficiales</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
export default DeportistaDetail;