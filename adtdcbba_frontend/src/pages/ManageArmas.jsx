import React, { useState, useEffect } from 'react';
import armaService from '../services/armaService';
import { FaCrosshairs, FaSearch, FaFilter, FaBarcode, FaUser } from 'react-icons/fa';

const ManageArmas = () => {
  const [armas, setArmas] = useState([]);
  const [filteredArmas, setFilteredArmas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('TODOS');

  useEffect(() => {
    const fetchArmas = async () => {
      try {
        const data = await armaService.getArmas();
        const listaSegura = Array.isArray(data) ? data : [];
        setArmas(listaSegura);
        setFilteredArmas(listaSegura);
      } catch (error) {
        console.error("Error:", error);
        setArmas([]);
      } finally {
        setLoading(false);
      }
    };
    fetchArmas();
  }, []);

  useEffect(() => {
    let temp = armas;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      temp = temp.filter(a => 
        a.marca.toLowerCase().includes(term) ||
        a.modelo.toLowerCase().includes(term) ||
        (a.matricula && a.matricula.toLowerCase().includes(term))
      );
    }
    if (filterType !== 'TODOS') temp = temp.filter(a => a.tipo === filterType);
    setFilteredArmas(temp);
  }, [searchTerm, filterType, armas]);

  if (loading) return <div className="text-center p-10 text-slate-500 dark:text-slate-400">Cargando inventario...</div>;

  return (
    <div className="space-y-8 pb-10 fade-in">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Inventario de Armas</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Registro oficial y control de armamento.</p>
        </div>
      </div>

      {/* BARRA DE FILTROS */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                <input 
                    type="text" 
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none text-slate-700 dark:text-slate-200 transition-colors"
                    placeholder="Buscar por Marca, Modelo o Matrícula..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl min-w-[200px]">
                    <FaFilter className="text-slate-400"/>
                    <select 
                        className="bg-transparent border-none outline-none w-full text-slate-700 dark:text-slate-200"
                        value={filterType} 
                        onChange={(e) => setFilterType(e.target.value)}
                    >
                        <option value="TODOS">Todos los tipos</option>
                        <option value="Corta">Arma Corta</option>
                        <option value="Larga">Arma Larga</option>
                        <option value="Escopeta">Escopeta</option>
                    </select>
                </div>
            </div>
        </div>
      </div>

      {/* GRID DE ARMAS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredArmas.length > 0 ? (
            filteredArmas.map(arma => (
                <div key={arma.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-lg transition-all p-5 flex items-center gap-5 group">
                    <div className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center shrink-0 transition-colors
                        ${arma.tipo === 'Corta' ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' :
                          arma.tipo === 'Larga' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400' :
                          'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400'
                        }`}>
                        <FaCrosshairs size={22} />
                        <span className="text-[9px] font-bold uppercase mt-1">{arma.tipo}</span>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-slate-800 dark:text-white text-lg truncate">{arma.marca} {arma.modelo}</h3>
                        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mt-1">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-mono border border-slate-200 dark:border-slate-600">{arma.calibre}</span>
                            <span className="flex items-center gap-1 truncate"><FaBarcode size={12}/> {arma.matricula || 'S/M'}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-2 truncate">
                            <FaUser size={10} /> 
                            {arma.deportista_nombre || 'Sin Propietario'}
                        </div>
                    </div>
                </div>
            ))
        ) : (
            <div className="col-span-full py-16 text-center">
                <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300 dark:text-slate-600">
                    <FaCrosshairs size={32}/>
                </div>
                <h3 className="text-slate-500 dark:text-slate-400 font-medium">No se encontraron armas</h3>
            </div>
        )}
      </div>
    </div>
  );
};

export default ManageArmas;