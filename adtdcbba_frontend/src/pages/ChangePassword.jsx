/* eslint-disable */
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Save, AlertTriangle, CheckCircle, ArrowLeft } from 'lucide-react';
import api from '../config/api';
import { useNavigate } from 'react-router-dom';

const ChangePassword = () => {
  const [passwords, setPasswords] = useState({ old: '', new: '', confirm: '' });
  const [status, setStatus] = useState({ type: '', msg: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      setStatus({ type: 'error', msg: 'Las contraseñas nuevas no coinciden.' });
      return;
    }
    try {
      await api.post('/users/change-password/', passwords);
      setStatus({ type: 'success', msg: 'Contraseña actualizada.' });
      setPasswords({ old: '', new: '', confirm: '' });
    } catch {
      setStatus({ type: 'error', msg: 'Error al actualizar.' });
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 fade-in">
       <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors">
         <ArrowLeft size={18}/> Volver
      </button>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-xl text-blue-600 dark:text-blue-400"><Lock size={24} /></div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Seguridad</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Actualiza tu clave.</p>
          </div>
        </div>
        {status.msg && (
          <div className={`p-4 mb-6 rounded-xl flex items-center gap-3 ${status.type === 'error' ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400' : 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'}`}>
            {status.type === 'error' ? <AlertTriangle size={20} /> : <CheckCircle size={20} />}
            <span className="text-sm font-medium">{status.msg}</span>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-5">
          {['old', 'new', 'confirm'].map((field, i) => (
            <div key={field}>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 capitalize">{field === 'old' ? 'Actual' : field === 'new' ? 'Nueva' : 'Confirmar'}</label>
              <input type="password" required className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-blue-500/20 outline-none text-slate-900 dark:text-white" 
                value={passwords[field]} onChange={e => setPasswords({...passwords, [field]: e.target.value})} />
            </div>
          ))}
          <button type="submit" className="w-full py-3.5 bg-slate-900 dark:bg-blue-600 text-white font-bold rounded-xl hover:bg-slate-800 dark:hover:bg-blue-700 transition-all mt-4"><Save className="inline mr-2" size={20} /> Actualizar</button>
        </form>
      </motion.div>
    </div>
  );
};
export default ChangePassword;