/* eslint-disable */
import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Target, Activity, Wifi, WifiOff, Loader2 } from 'lucide-react';
import { WS_BASE_URL } from '../config/api';
import competenciaService from '../services/competenciaService';

const LiveScoreboard = () => {
  const { competenciaId } = useParams();
  const [scores, setScores] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [competenciaInfo, setCompetenciaInfo] = useState(null);
  const socketRef = useRef(null);

  // 1. Cargar datos iniciales de la competencia
  useEffect(() => {
    const fetchData = async () => {
      try {
        const comp = await competenciaService.getById(competenciaId);
        setCompetenciaInfo(comp);
        // Aquí podrías cargar los resultados iniciales si existen
        // const initialScores = await competenciaService.getResultados(competenciaId);
        // setScores(initialScores);
      } catch (error) {
        console.error("Error cargando competencia", error);
      }
    };
    fetchData();
  }, [competenciaId]);

  // 2. Conexión WebSocket
  useEffect(() => {
    const connect = () => {
      // Usamos la URL base configurada en api.js
      const wsUrl = `${WS_BASE_URL}/competencia/${competenciaId}/`;
      console.log("Connecting to WS:", wsUrl);
      
      const socket = new WebSocket(wsUrl);
      socketRef.current = socket;

      socket.onopen = () => {
        console.log("🟢 WS Conectado");
        setIsConnected(true);
      };

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        console.log("📩 Mensaje recibido:", data);

        if (data.type === 'score_update') {
          // Actualizamos la lista de puntajes en tiempo real
          // data.payload debe traer: { id_inscripcion, atleta, club, puntaje, series... }
          updateScoreBoard(data.payload);
        }
      };

      socket.onclose = () => {
        console.log("🔴 WS Desconectado. Reintentando...");
        setIsConnected(false);
        // Reintento de conexión simple
        setTimeout(connect, 3000);
      };

      socket.onerror = (err) => {
        console.error("WS Error:", err);
        socket.close();
      };
    };

    connect();

    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [competenciaId]);

  const updateScoreBoard = (newScore) => {
    setScores(prevScores => {
      // Buscamos si el atleta ya está en la lista
      const existingIndex = prevScores.findIndex(s => s.id === newScore.id);
      let newScoresList;
      
      if (existingIndex >= 0) {
        newScoresList = [...prevScores];
        newScoresList[existingIndex] = newScore;
      } else {
        newScoresList = [...prevScores, newScore];
      }
      
      // Reordenar por puntaje descendente
      return newScoresList.sort((a, b) => b.score - a.score);
    });
  };

  if (!competenciaInfo) return <div className="h-screen bg-slate-950 flex items-center justify-center"><Loader2 className="text-blue-500 animate-spin" size={48}/></div>;

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans overflow-hidden p-6 md:p-12 relative">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-center mb-12 border-b border-slate-800 pb-8 relative z-10">
        <div className="flex items-center gap-6 mb-6 md:mb-0">
          <div className="w-20 h-20 bg-red-600 rounded-2xl flex items-center justify-center shadow-[0_0_40px_rgba(220,38,38,0.5)] animate-pulse">
            <Activity size={40} className="text-white" />
          </div>
          <div>
            <h1 className="text-5xl font-black tracking-tighter italic">LIVE SCORE</h1>
            <p className="text-slate-400 text-lg flex items-center gap-3 font-medium mt-1">
              {isConnected ? (
                <span className="flex items-center gap-1.5 text-emerald-500"><Wifi size={16} /> ONLINE</span>
              ) : (
                <span className="flex items-center gap-1.5 text-red-500"><WifiOff size={16} /> OFFLINE</span>
              )}
              <span className="text-slate-600">|</span>
              <span>{competenciaInfo.name}</span>
            </p>
          </div>
        </div>
        <div className="text-center md:text-right">
          <div className="inline-block bg-slate-800 px-4 py-1 rounded-lg border border-slate-700">
            <p className="text-blue-400 font-mono text-xl tracking-widest font-bold">{competenciaInfo.type || 'CLASIFICATORIO'}</p>
          </div>
        </div>
      </header>

      {/* Tabla de Posiciones */}
      <div className="max-w-7xl mx-auto relative z-10">
        {scores.length === 0 ? (
          <div className="text-center text-slate-600 py-20 text-2xl font-light">Esperando resultados...</div>
        ) : (
          <div className="grid gap-4">
            <AnimatePresence>
              {scores.map((item, index) => (
                <motion.div 
                  key={item.id}
                  layout // Animación mágica de reordenamiento
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`relative flex items-center justify-between p-6 rounded-3xl border backdrop-blur-sm transition-all
                    ${index === 0 
                      ? 'bg-gradient-to-r from-yellow-500/20 to-slate-900/80 border-yellow-500/40 shadow-[0_0_30px_rgba(234,179,8,0.1)]' 
                      : 'bg-slate-900/60 border-slate-800'}`}
                >
                  {/* Posición */}
                  <div className="flex items-center gap-8 w-1/3">
                    <div className={`w-14 h-14 flex items-center justify-center text-3xl font-black rounded-xl bg-slate-800 text-slate-500
                      ${index === 0 && 'bg-yellow-500 text-yellow-950 shadow-lg'}
                      ${index === 1 && 'bg-slate-300 text-slate-900'}
                      ${index === 2 && 'bg-orange-700 text-orange-100'}`}>
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white truncate">{item.atleta}</h3>
                      <span className="px-3 py-1 rounded-md bg-slate-800 text-xs font-bold text-slate-300 tracking-wider border border-slate-700">
                        {item.club}
                      </span>
                    </div>
                  </div>

                  {/* Series (Si vienen en el payload) */}
                  <div className="hidden md:flex gap-3">
                    {item.series && item.series.map((s, i) => (
                      <div key={i} className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-mono font-bold text-xl text-slate-400">
                        {s}
                      </div>
                    ))}
                  </div>

                  {/* Puntaje Total */}
                  <div className="text-right w-1/4">
                    <div className="text-6xl font-black tracking-tighter text-white tabular-nums drop-shadow-2xl">
                      {item.score}
                    </div>
                    {item.totalX !== undefined && (
                        <div className="text-sm text-slate-400 font-mono font-medium tracking-wide">
                            {item.totalX}<span className="text-xs">x</span> CENTROS
                        </div>
                    )}
                  </div>

                  {index === 0 && (
                    <div className="absolute -right-3 -top-3 bg-yellow-500 rounded-full p-2 shadow-lg shadow-yellow-500/40 animate-bounce">
                      <Trophy className="text-yellow-950 w-6 h-6" />
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveScoreboard;