/* eslint-disable */
import React from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingDown, TrendingUp, Wallet, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const FinancialCard = ({ title, amount, type, icon: Icon }) => (
  <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-xl ${type === 'income' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' : type === 'expense' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'}`}>
        <Icon size={24} />
      </div>
      <span className={`text-xs font-bold px-2 py-1 rounded-full ${type === 'income' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300' : type === 'expense' ? 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300' : 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'}`}>
        {type === 'income' ? '+ INGRESOS' : type === 'expense' ? '- GASTOS' : '= BALANCE'}
      </span>
    </div>
    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{title}</p>
    <h3 className="text-3xl font-bold text-slate-800 dark:text-white mt-1">{amount}</h3>
  </div>
);

const CompetitionFinancials = () => {
  const { id } = useParams();
  const data = {
    ingresos: "12,450 Bs", gastos: "4,200 Bs", balance: "8,250 Bs",
    movimientos: [
      { id: 1, desc: "Inscripciones (45 atletas)", tipo: "ingreso", monto: 12450, fecha: "27/11/2025" },
      { id: 2, desc: "Alquiler Polígono", tipo: "gasto", monto: 1500, fecha: "26/11/2025" },
      { id: 3, desc: "Refrigerios Staff", tipo: "gasto", monto: 500, fecha: "27/11/2025" },
    ]
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="flex items-center gap-4">
        <Link to="/admin/competencias" className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500 dark:text-slate-400">
          <ArrowLeft size={24} />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Balance Financiero</h1>
          <p className="text-slate-500 dark:text-slate-400">Campeonato Apertura 2025</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <FinancialCard title="Total Recaudado" amount={data.ingresos} type="income" icon={TrendingUp} />
        <FinancialCard title="Gastos Operativos" amount={data.gastos} type="expense" icon={TrendingDown} />
        <FinancialCard title="Utilidad Neta" amount={data.balance} type="balance" icon={Wallet} />
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 dark:bg-slate-700/50 text-xs uppercase text-slate-400 font-semibold">
            <tr>
              <th className="px-6 py-4 text-left">Concepto</th>
              <th className="px-6 py-4 text-left">Fecha</th>
              <th className="px-6 py-4 text-right">Monto</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
            {data.movimientos.map((mov) => (
              <tr key={mov.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-200">{mov.desc}</td>
                <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-sm">{mov.fecha}</td>
                <td className={`px-6 py-4 text-right font-mono font-bold ${mov.tipo === 'ingreso' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                  {mov.tipo === 'ingreso' ? '+' : '-'} {mov.monto} Bs
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CompetitionFinancials;