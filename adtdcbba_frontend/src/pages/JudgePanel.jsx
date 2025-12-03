/* eslint-disable */
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Target, Save, RotateCcw, User, Loader2 } from 'lucide-react';
import api from '../config/api';
import competenciaService from '../services/competenciaService';
import { useAuth } from '../context/AuthContext';

const JudgePanel = () => {
  const { user } = useAuth();
  const [competencias, setCompetencias] = useState([]);
  const [selectedComp, setSelectedComp] = useState('');
  const [inscripciones, setInscripciones] = useState([]);
  const [selectedInscripcion, setSelectedInscripcion] = useState(null);
  
  const [serie, setSerie] = useState([0, 0, 0, 0, 0]); 
  const [ronda, setRonda] = useState(1);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const loadComps = async () => {
      try {
        const data = await competenciaService.getAll();
        setCompetencias(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error loading competitions", error);
      }
    };
    loadComps();
  }, []);

  useEffect(() => {
    if (!selectedComp) return;
    const loadInscripciones = async () => {
      try {
        const res = await api.get('/competencias/inscripciones/');
        const allInscripciones = res.data.results || res.data;
        setInscripciones(allInscripciones.filter(i => i.competencia === parseInt(selectedComp)));
      } catch (error) {
        console.error("Error loading participants", error);
      }
    };
    loadInscripciones();
  }, [selectedComp]);

  const updateImpacto = (index, valor) => {
    const newSerie = [...serie];
    newSerie[index] = valor;
    setSerie(newSerie);
  };

  const totalSerie = serie.reduce((a, b) => a + b, 0);

  const handleSendScore = async () => {
    if (!selectedInscripcion) return alert("Seleccione un deportista");
    setSending(true);
    const payload = {
        inscripcion: selectedInscripcion.id,
        ronda_o_serie: `Serie ${ronda}`,
        juez_que_registro: user.id, 
        series: [{ disparos: serie, total: totalSerie }] 
    };

    try {
        await api.post('/competencias/submit-score/', payload);
        alert(`✅ Puntaje enviado: ${totalSerie}`);
        setSerie([0,0,0,0,0]);
        setRonda(r => r + 1);
    } catch (error) {
        alert("Error al enviar. Intente nuevamente.");
    } finally {
        setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-sans p-4 pb-20 transition-colors duration-300">
      {/* Header */}
      <header className="flex justify-between items-center mb-6 bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
            <Target size={20} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none">Panel de Juez</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">{user?.first_name || 'Juez'}</p>
          </div>
        </div>
      </header>

      {/* Selectores */}
      <div className="mb-6 space-y-4">
        <select 
            className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white outline-none focus:border-blue-500"
            value={selectedComp}
            onChange={(e) => { setSelectedComp(e.target.value); setSelectedInscripcion(null); }}
        >
            <option value="">-- Seleccionar Competencia --</option>
            {competencias.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>

        {selectedComp && (
            <div className="relative">
                <User className="absolute left-3 top-3 text-slate-400" size={20}/>
                <select 
                    className="w-full p-3 pl-10 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white outline-none focus:border-blue-500"
                    onChange={(e) => setSelectedInscripcion(inscripciones.find(i => i.id === parseInt(e.target.value)))}
                    value={selectedInscripcion?.id || ''}
                >
                    <option value="">-- Seleccionar Tirador --</option>
                    {inscripciones.map(i => (
                        <option key={i.id} value={i.id}>{i.deportista_nombre} ({i.club_nombre})</option>
                    ))}
                </select>
            </div>
        )}
      </div>

      {selectedInscripcion && (
        <motion.div 
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-xl mb-8"
        >
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{selectedInscripcion.deportista_nombre}</h2>
                    <p className="text-slate-500 dark:text-slate-400">{selectedInscripcion.club_nombre}</p>
                </div>
                <div className="text-right">
                    <p className="text-sm text-slate-500 uppercase tracking-wider">Serie</p>
                    <p className="text-3xl font-black text-blue-600 dark:text-blue-400">{ronda}</p>
                </div>
            </div>

            <div className="grid grid-cols-5 gap-3 mb-6">
                {serie.map((val, idx) => (
                    <div key={idx} className="space-y-2">
                        <label className="text-center block text-xs text-slate-500">Tiro {idx + 1}</label>
                        <input 
                            type="number" inputMode="numeric" min="0" max="10"
                            value={val}
                            onChange={(e) => updateImpacto(idx, parseInt(e.target.value) || 0)}
                            className="w-full aspect-square bg-slate-50 dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 rounded-xl text-center text-2xl font-bold focus:border-blue-500 outline-none text-slate-900 dark:text-white transition-all"
                        />
                    </div>
                ))}
            </div>

            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 mb-6">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Total Serie</span>
                <span className="text-3xl font-mono font-bold text-emerald-600 dark:text-emerald-400">{totalSerie} pts</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <button onClick={() => setSerie([0,0,0,0,0])} className="p-4 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-2xl font-bold text-slate-600 dark:text-slate-300 flex items-center justify-center gap-2 transition-colors">
                    <RotateCcw size={20} /> Limpiar
                </button>
                <button onClick={handleSendScore} disabled={sending} className="p-4 bg-blue-600 hover:bg-blue-700 rounded-2xl font-bold text-white shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50">
                    {sending ? <Loader2 className="animate-spin"/> : <><Save size={20} /> Enviar</>}
                </button>
            </div>
        </motion.div>
      )}
    </div>
  );
};

export default JudgePanel;