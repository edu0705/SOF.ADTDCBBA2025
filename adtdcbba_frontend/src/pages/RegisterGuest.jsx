/* eslint-disable */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import deportistaService from '../services/deportistaService';
import { FaSave, FaGlobeAmericas, FaIdCard, FaArrowLeft } from 'react-icons/fa';

const RegisterGuest = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '', apellido_paterno: '', apellido_materno: '',
    ci: '', birth_date: '', genero: 'M', telefono: '',
    departamento_origen: '', es_invitado: true, status: 'Activo'
  });

  const departamentos = ['La Paz', 'Santa Cruz', 'Oruro', 'Potosí', 'Tarija', 'Chuquisaca', 'Beni', 'Pando', 'Exterior'];

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
      e.preventDefault();
      setLoading(true);
      try {
          await deportistaService.create(formData);
          // Aquí podrías llamar a un endpoint para generar credenciales si existe
          alert(`✅ INVITADO REGISTRADO`);
          navigate('/admin/deportistas');
      } catch (err) {
          alert("Error al registrar. Revise los datos.");
      } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6 font-sans transition-colors duration-300 flex items-center justify-center">
      <div className="max-w-3xl w-full bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden">
        
        {/* Header */}
        <div className="bg-blue-600 p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FaGlobeAmericas size={24} /> 
            <h4 className="m-0 font-bold text-xl">Registro Deportista Invitado</h4>
          </div>
          <button onClick={() => navigate(-1)} className="text-blue-100 hover:text-white transition-colors">
            <FaArrowLeft size={20} />
          </button>
        </div>

        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 block uppercase">Nombres</label>
                    <input className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 outline-none" name="first_name" onChange={handleChange} required />
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 block uppercase">Apellidos</label>
                    <input className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 outline-none" name="apellido_paterno" onChange={handleChange} required />
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 block uppercase">CI / Pasaporte</label>
                    <input className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 outline-none" name="ci" onChange={handleChange} required />
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 block uppercase">Origen</label>
                    <select className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 outline-none" name="departamento_origen" onChange={handleChange} required>
                        <option value="">-- Seleccione --</option>
                        {departamentos.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 block uppercase">Nacimiento</label>
                    <input type="date" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 outline-none" name="birth_date" onChange={handleChange} required />
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 block uppercase">Género</label>
                    <select className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 outline-none" name="genero" onChange={handleChange}>
                        <option value="M">Masculino</option>
                        <option value="F">Femenino</option>
                    </select>
                </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800 text-blue-800 dark:text-blue-300 text-sm flex items-center gap-3">
                <FaIdCard size={20} /> 
                <span>Al guardar, se generará un usuario temporal automáticamente.</span>
            </div>

            <div className="flex justify-end gap-3 pt-2">
                <button type="button" className="px-6 py-3 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium transition-colors" onClick={() => navigate(-1)}>Cancelar</button>
                <button type="submit" className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg hover:shadow-blue-500/30 transition-all active:scale-95" disabled={loading}>
                    {loading ? 'Guardando...' : 'Registrar Invitado'}
                </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterGuest;