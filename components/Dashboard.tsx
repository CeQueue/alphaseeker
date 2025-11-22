import React, { useState, useMemo } from 'react';
import { Stock, TriggerEvent } from '../types';
import { Calendar as CalendarIcon, AlertTriangle, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

interface DashboardProps {
  stocks: Stock[];
}

const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

export const Dashboard: React.FC<DashboardProps> = ({ stocks }) => {
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

  // Flatten all triggers
  const allTriggers = useMemo(() => {
    return stocks.flatMap(s => s.triggers.map(t => ({ ...t, stockName: s.name, stockSymbol: s.symbol })));
  }, [stocks]);

  // Filter by month
  const monthTriggers = useMemo(() => {
    return allTriggers.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [allTriggers, selectedMonth, selectedYear]);

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const daysArray = Array.from({ length: getDaysInMonth(selectedYear, selectedMonth) }, (_, i) => i + 1);

  return (
    <div className="space-y-8 animate-fade-in">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white">Trigger Kalender</h2>
          <p className="text-slate-400 mt-1">Übersicht der marktrelevanten Ereignisse</p>
        </div>
        <div className="flex items-center space-x-4 bg-brand-800 p-2 rounded-lg border border-brand-700">
          <button 
            onClick={() => {
              if(selectedMonth === 0) { setSelectedMonth(11); setSelectedYear(y => y -1) }
              else setSelectedMonth(m => m -1)
            }}
            className="p-2 hover:bg-brand-700 rounded-md text-brand-500"
          >
            ←
          </button>
          <span className="w-40 text-center font-semibold text-slate-200">
            {MONTHS[selectedMonth]} {selectedYear}
          </span>
          <button 
             onClick={() => {
              if(selectedMonth === 11) { setSelectedMonth(0); setSelectedYear(y => y + 1) }
              else setSelectedMonth(m => m + 1)
            }}
            className="p-2 hover:bg-brand-700 rounded-md text-brand-500"
          >
            →
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Calendar Grid */}
        <div className="lg:col-span-8 bg-brand-800 rounded-2xl p-6 border border-brand-700 shadow-xl">
          <div className="grid grid-cols-7 gap-2 mb-4 text-center text-sm text-slate-500 font-medium uppercase tracking-wider">
            <span>Mo</span><span>Di</span><span>Mi</span><span>Do</span><span>Fr</span><span>Sa</span><span>So</span>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {/* Placeholder for empty start days could be calculated here but kept simple for layout */}
             {Array.from({length: new Date(selectedYear, selectedMonth, 1).getDay() - 1}).map((_, i) => (
                <div key={`empty-${i}`} className="h-24 md:h-32 rounded-xl bg-brand-900/30 border border-transparent"></div>
             ))}

            {daysArray.map(day => {
              const dateStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const daysEvents = monthTriggers.filter(t => t.date === dateStr);
              
              return (
                <div key={day} className={`h-24 md:h-32 rounded-xl border p-2 flex flex-col justify-between transition-all hover:border-brand-500/50 ${daysEvents.length > 0 ? 'bg-brand-700/30 border-brand-700' : 'bg-brand-900/50 border-brand-800'}`}>
                  <span className={`text-sm font-semibold ${daysEvents.length > 0 ? 'text-white' : 'text-slate-600'}`}>{day}</span>
                  <div className="space-y-1 overflow-hidden">
                    {daysEvents.map((ev, idx) => (
                       <div key={idx} className="text-[10px] px-1.5 py-0.5 rounded bg-brand-600 text-slate-200 truncate flex items-center gap-1" title={`${ev.stockSymbol}: ${ev.description}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${ev.impactLevel === 'HIGH' ? 'bg-red-500' : 'bg-brand-400'}`}></div>
                          {ev.stockSymbol}
                       </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detailed List for Month */}
        <div className="lg:col-span-4 space-y-6">
           <div className="bg-brand-800 rounded-2xl p-6 border border-brand-700 shadow-xl h-full overflow-y-auto max-h-[800px]">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <AlertCircle className="text-brand-500" size={20}/>
                Details {MONTHS[selectedMonth]}
              </h3>
              
              {monthTriggers.length === 0 ? (
                <p className="text-slate-500 italic text-center py-10">Keine Triggerevents für diesen Monat.</p>
              ) : (
                <div className="space-y-4">
                  {monthTriggers.map((trigger, idx) => (
                    <div key={idx} className="bg-brand-900/50 p-4 rounded-xl border-l-4 border-brand-500 hover:bg-brand-900 transition-colors group">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-brand-400 font-bold text-sm">{trigger.date}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${
                          trigger.impactDirection === 'POSITIVE' 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                            : trigger.impactDirection === 'NEGATIVE'
                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            : 'bg-slate-700 text-slate-300 border-slate-600'
                        }`}>
                          {trigger.expectedChange}
                        </span>
                      </div>
                      <h4 className="text-white font-medium">{trigger.stockName} ({trigger.stockSymbol})</h4>
                      <p className="text-slate-400 text-sm mt-1">{trigger.description}</p>
                      <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <AlertTriangle size={12} className={trigger.impactLevel === 'HIGH' ? 'text-rose-500' : 'text-yellow-500'} />
                          Impact: {trigger.impactLevel}
                        </span>
                        <span>Prob: {trigger.probability}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};