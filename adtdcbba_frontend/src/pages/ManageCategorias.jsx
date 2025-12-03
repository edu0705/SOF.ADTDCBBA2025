/* eslint-disable */
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, Plus, Trash2, Search, Save, X, Tag } from 'lucide-react';
import api from '../config/api';
import competenciaService from '../services/competenciaService';

const ManageCategorias = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', modalidad: '', calibre_permitido: '' });

  // Cargar Categorías y Modalidades
  const { data: categorias = [], isLoading } = useQuery({ queryKey: ['categorias'], queryFn: competenciaService.getCategorias });
  const { data: modalidades = [] } = useQuery({ queryKey: ['modalidades'], queryFn: competenciaService.getModalidades });

  const createMutation = useMutation({
    mutationFn: async (data) => await api.post('/competencias/categorias/', data),
    onSuccess: () => { queryClient.invalidateQueries(['categorias']); setShowModal(false); setFormData({ name: '', modalidad: '', calibre_permitido: '' }); },
    onError: () => alert("Error al crear.")
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => await api.delete(`/competencias/categorias/${id}/`),
    onSuccess: () => queryClient.invalidateQueries(['categorias'])
  });

  const filtered = Array.isArray(categorias) ? categorias.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase())) : [];

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Categorías</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Clasificación de atletas.</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
                type="text" 
                placeholder="Buscar..." 
                className="pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none w-64 shadow-sm text-slate-700 dark:text-slate-200" 
                value={searchTerm} onChange={e => setSearchTerm(e.target.value)} 
            />
          </div>
          <button onClick={() => setShowModal(true)} className="bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium shadow-lg flex items-center gap-2 transition-all active:scale-95">
            <Plus size={20} /> Nueva
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? <p className="col-span-3 text-center text-slate-400 py-10">Cargando...</p> : filtered.map((cat, i) => (
          <motion.div key={cat.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-xl"><Tag size={24} /></div>
              <button onClick={() => { if(confirm('¿Eliminar?')) deleteMutation.mutate(cat.id) }} className="text-slate-300 hover:text-red-500 dark:text-slate-600 dark:hover:text-red-400 transition-colors"><Trash2 size={18} /></button>
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-1">{cat.name}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">Modalidad: <span className="font-semibold text-slate-700 dark:text-slate-300">{Array.isArray(modalidades) ? modalidades.find(m => m.id === cat.modalidad)?.name || '...' : '...'}</span></p>
            {cat.calibre_permitido && (
              <span className="inline-block px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs rounded-md border border-slate-200 dark:border-slate-600 font-mono">
                Cal: {cat.calibre_permitido}
              </span>
            )}
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 w-full max-w-md relative border dark:border-slate-800">
              <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"><X size={24} /></button>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Nueva Categoría</h2>
              <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(formData); }} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Nombre</label>
                  <input autoFocus type="text" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-purple-500/20 outline-none text-slate-800 dark:text-white" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required placeholder="Ej. Senior" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Modalidad</label>
                  <select className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-purple-500/20 outline-none text-slate-800 dark:text-white" value={formData.modalidad} onChange={e => setFormData({...formData, modalidad: e.target.value})} required>
                    <option value="">Seleccionar...</option>
                    {Array.isArray(modalidades) && modalidades.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Calibre</label>
                  <input type="text" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-purple-500/20 outline-none text-slate-800 dark:text-white" value={formData.calibre_permitido} onChange={e => setFormData({...formData, calibre_permitido: e.target.value})} placeholder="Ej. 9mm" />
                </div>
                <button type="submit" className="w-full py-3.5 bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg transition-all active:scale-95 flex justify-center gap-2"><Save size={20} /> Guardar</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageCategorias;