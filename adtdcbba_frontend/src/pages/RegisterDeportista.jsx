/* eslint-disable */
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, User, Camera, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../config/api';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

const RegisterDeportista = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState({ type: '', msg: '' });

  // Cargar Clubes
  const { data: clubs = [] } = useQuery({
    queryKey: ['clubs'],
    queryFn: async () => {
        const res = await api.get('/clubs/');
        return res.data.results || res.data;
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', msg: '' });
    const form = e.target;
    const formData = new FormData(form);
    try {
      await api.post('/deportistas/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setStatus({ type: 'success', msg: 'Deportista registrado correctamente.' });
      setTimeout(() => navigate('/admin/deportistas'), 1500);
    } catch (error) {
      setStatus({ type: 'error', msg: 'Error al guardar. Verifique los datos.' });
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) setPreview(URL.createObjectURL(file));
  };

  return (
    <div className="max-w-3xl mx-auto p-6 md:p-10 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors duration-300">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl"><User size={24} /></div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Registro de Atleta</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Ficha técnica oficial.</p>
          </div>
        </div>

        {status.msg && (
          <div className={`p-4 mb-6 rounded-xl flex items-center gap-3 ${status.type === 'error' ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400' : 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'}`}>
            {status.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
            <span className="font-medium">{status.msg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">Nombres</label>
              <input name="first_name" type="text" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white" required />
            </div>
            <div>
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">Apellidos</label>
              <input name="last_name" type="text" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white" required />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">Cédula de Identidad</label>
              <input name="ci" type="text" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white" placeholder="1234567 CBA" required />
            </div>
            <div>
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">Fecha de Nacimiento</label>
              <input name="fecha_nacimiento" type="date" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-600 dark:text-slate-300" required />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">Club</label>
              <select name="club" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-600 dark:text-slate-300">
                <option value="">Seleccionar Club...</option>
                {Array.isArray(clubs) && clubs.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
             <div>
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">Email de Contacto</label>
              <input name="email" type="email" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white" />
            </div>
          </div>

          {/* Subida de Foto */}
          <div className="relative group cursor-pointer">
            <input 
              type="file" 
              name="foto" 
              accept="image/*" 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              onChange={handleFileChange}
            />
            <div className="p-6 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-2xl text-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex flex-col items-center justify-center h-48">
              {preview ? (
                <img src={preview} alt="Vista previa" className="h-32 w-32 object-cover rounded-full shadow-md mb-2" />
              ) : (
                <Camera className="text-slate-400 dark:text-slate-500 mb-2" size={32} />
              )}
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                {preview ? 'Clic para cambiar foto' : 'Subir Foto de Perfil'}
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">JPG o PNG (Max 5MB)</p>
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full py-4 bg-slate-900 dark:bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-slate-800 dark:hover:bg-blue-700 transition-all active:scale-95 flex justify-center gap-2 disabled:opacity-70">
            {loading ? <Loader2 className="animate-spin" /> : <><Save size={20} /> Guardar Ficha</>}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default RegisterDeportista;