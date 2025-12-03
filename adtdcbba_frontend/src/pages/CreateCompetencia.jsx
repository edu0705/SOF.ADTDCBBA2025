import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import competenciaService from '../services/competenciaService';
import { FaTrophy, FaCalendarAlt, FaMapMarkerAlt, FaSave, FaArrowLeft, FaMoneyBillWave } from 'react-icons/fa';

const CreateCompetencia = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [poligonos, setPoligonos] = useState([]);

  const [formData, setFormData] = useState({
    name: '', description: '', start_date: '', end_date: '',
    hora_competencia: '08:00', poligono: '', type: 'Departamental',
    status: 'Próxima', costo_inscripcion_base: '0', costo_limite_global: '',
    numero_convocatoria: '', categorias: [], jueces: []
  });

  useEffect(() => {
    const loadAuxData = async () => {
      try {
        const res = await competenciaService.getPoligonos();
        setPoligonos(Array.isArray(res) ? res : []);
      } catch (err) {
        console.error("Error cargando poligonos", err);
      }
    };
    loadAuxData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await competenciaService.create(formData);
      navigate('/admin/competencias');
    } catch (err) {
      console.error("Error creating:", err);
      alert("Error al crear competencia.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-6 fade-in space-y-6">
      <div className="flex items-center mb-2">
        <button onClick={() => navigate(-1)} className="p-3 bg-white dark:bg-slate-800 rounded-full shadow-sm mr-4 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors">
            <FaArrowLeft/>
        </button>
        <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Nueva Competencia</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Configure los parámetros del evento.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* COLUMNA IZQUIERDA */}
            <div className="lg:col-span-2 space-y-6">
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
                        <FaTrophy className="text-blue-500"/>
                        <h6 className="font-bold text-slate-800 dark:text-slate-200 m-0">Información del Evento</h6>
                    </div>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Nombre del Evento *</label>
                            <input name="name" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none text-slate-800 dark:text-white" placeholder="Ej: 3ra Fecha Departamental" onChange={handleChange} required />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Tipo</label>
                                <select name="type" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none text-slate-800 dark:text-white" onChange={handleChange}>
                                    <option value="Departamental">Departamental</option>
                                    <option value="Nacional">Nacional</option>
                                    <option value="Interno">Interno</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Nro. Convocatoria</label>
                                <input name="numero_convocatoria" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-800 dark:text-white" onChange={handleChange} />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Descripción</label>
                            <textarea name="description" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-800 dark:text-white h-24 resize-none" onChange={handleChange}></textarea>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
                        <FaMoneyBillWave className="text-emerald-500"/>
                        <h6 className="font-bold text-slate-800 dark:text-slate-200 m-0">Costos y Reglas</h6>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-xl border border-emerald-100 dark:border-emerald-900/30 text-emerald-800 dark:text-emerald-200 text-sm mb-4">
                            Defina los costos base. Si establece un <strong>Costo Máximo Global</strong>, el sistema ajustará automáticamente el total.
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Costo Inscripción Base (Bs)</label>
                                <input type="number" name="costo_inscripcion_base" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none font-bold text-slate-800 dark:text-white" defaultValue="0" onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase mb-1.5">Costo Máximo Global (Bs)</label>
                                <input type="number" name="costo_limite_global" className="w-full px-4 py-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl outline-none font-bold text-emerald-700 dark:text-emerald-300 placeholder-emerald-700/50" placeholder="Opcional (Ej: 100)" onChange={handleChange} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* COLUMNA DERECHA */}
            <div className="space-y-6">
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
                        <FaCalendarAlt className="text-amber-500"/>
                        <h6 className="font-bold text-slate-800 dark:text-slate-200 m-0">Agenda</h6>
                    </div>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Fecha Inicio *</label>
                            <input type="date" name="start_date" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-800 dark:text-white" onChange={handleChange} required />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Fecha Fin *</label>
                            <input type="date" name="end_date" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-800 dark:text-white" onChange={handleChange} required />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Hora Inicio</label>
                            <input type="time" name="hora_competencia" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-800 dark:text-white" defaultValue="08:00" onChange={handleChange} />
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
                        <FaMapMarkerAlt className="text-red-500"/>
                        <h6 className="font-bold text-slate-800 dark:text-slate-200 m-0">Ubicación</h6>
                    </div>
                    <div className="p-6">
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Polígono Oficial</label>
                        <select name="poligono" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-800 dark:text-white" onChange={handleChange} required>
                            <option value="">-- Seleccione --</option>
                            {poligonos.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                </div>

                <button type="submit" className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 transition-all active:scale-95 flex items-center justify-center gap-2" disabled={loading}>
                    {loading ? 'Guardando...' : <><FaSave/> Crear Competencia</>}
                </button>
            </div>
        </div>
      </form>
    </div>
  );
};

export default CreateCompetencia;