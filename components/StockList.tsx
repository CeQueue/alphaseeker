import React, { useState, useEffect } from 'react';
import { Stock, StockStatus } from '../types';
import { ArrowUpRight, ArrowDownRight, RefreshCw, TrendingUp, Clock, ShieldAlert, Plus, Download } from 'lucide-react';
import { fetchCurrentPrice, saveStocksToStorage } from '../services/stockService';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface StockListProps {
  stocks: Stock[];
  setStocks: React.Dispatch<React.SetStateAction<Stock[]>>;
  onAddStock: () => void; // Callback to switch to prompt generator or import
}

export const StockList: React.FC<StockListProps> = ({ stocks, setStocks, onAddStock }) => {
  const [activeStock, setActiveStock] = useState<Stock | null>(null);
  const [isLoadingPrices, setIsLoadingPrices] = useState(false);

  const activeStocks = stocks.filter(s => s.status !== StockStatus.ARCHIVED);

  const updatePrices = async () => {
    setIsLoadingPrices(true);
    const updated = await Promise.all(activeStocks.map(async (s) => {
      // Pass current price to handle weekend logic (market closed)
      const newPrice = await fetchCurrentPrice(s.symbol, s.currentPrice);
      
      // Simple logic to append to chart data if it's a new day (mocked here by just appending)
      const newChartData = [...(s.chartData || [])];
      if(newChartData.length > 0) {
          const lastDate = newChartData[newChartData.length-1].date;
          const today = new Date().toISOString().split('T')[0];
          if (lastDate !== today) {
             newChartData.push({ date: today, price: newPrice });
          } else {
             // Update today's price if it already exists
             newChartData[newChartData.length-1].price = newPrice;
          }
      }
      return { ...s, currentPrice: newPrice, lastUpdated: new Date().toISOString(), chartData: newChartData };
    }));
    
    // Merge back
    const merged = stocks.map(s => {
      const match = updated.find(u => u.id === s.id);
      return match || s;
    });
    
    setStocks(merged);
    saveStocksToStorage(merged);
    setIsLoadingPrices(false);
  };

  const moveToArchive = (id: string) => {
      const updated = stocks.map(s => s.id === id ? { ...s, status: StockStatus.ARCHIVED } : s);
      setStocks(updated);
      saveStocksToStorage(updated);
      setActiveStock(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white">Aktien Analyse</h2>
          <p className="text-slate-400 mt-1">Xetra & LS Exchange Data</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={onAddStock}
            className="flex items-center gap-2 px-4 py-2 bg-brand-700 hover:bg-brand-600 text-white rounded-lg transition-colors border border-brand-600"
          >
            <Plus size={18} />
            <span>Analyse Importieren</span>
          </button>
          <button 
            onClick={updatePrices}
            disabled={isLoadingPrices}
            className={`flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-400 text-brand-900 font-semibold rounded-lg transition-all shadow-lg shadow-brand-500/20 ${isLoadingPrices ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            <RefreshCw size={18} className={isLoadingPrices ? 'animate-spin' : ''} />
            <span>Kurse Aktualisieren</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Stock List Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          {activeStocks.map((stock) => {
             // Calculate dummy gain for display since entry price isn't explicitly stored in mock, deriving from Fair Value logic or just mocking
             // Let's assume entry was 10% lower than current for green, higher for red for demo purposes
             const isGreen = stock.chartData && stock.chartData.length > 0 && stock.currentPrice > stock.chartData[0].price;
             const percentChange = stock.chartData ? ((stock.currentPrice - stock.chartData[0].price) / stock.chartData[0].price) * 100 : 0;

             return (
              <div 
                key={stock.id}
                onClick={() => setActiveStock(stock)}
                className={`p-4 rounded-xl cursor-pointer transition-all border ${
                  activeStock?.id === stock.id 
                    ? 'bg-brand-800 border-brand-500 ring-1 ring-brand-500 shadow-lg' 
                    : 'bg-brand-800/50 border-brand-700 hover:bg-brand-800 hover:border-brand-600'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-white">{stock.symbol}</h3>
                    <p className="text-xs text-slate-400 truncate max-w-[150px]">{stock.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-medium text-slate-200">{stock.currentPrice.toFixed(2)} €</p>
                    <p className={`text-xs flex items-center justify-end gap-1 ${isGreen ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {isGreen ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                      {Math.abs(percentChange).toFixed(2)}%
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex gap-1">
                      {/* Mini Sparkline could go here */}
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
                    stock.analysis.score >= 80 
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' 
                      : 'border-yellow-500/30 bg-yellow-500/10 text-yellow-400'
                  }`}>
                    Score: {stock.analysis.score}/100
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Detail View */}
        <div className="lg:col-span-2">
          {activeStock ? (
            <div className="bg-brand-800 rounded-2xl border border-brand-700 shadow-2xl overflow-hidden animate-slide-in">
               {/* Header */}
               <div className="p-6 border-b border-brand-700 flex justify-between items-start bg-gradient-to-r from-brand-800 to-brand-900">
                 <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                      {activeStock.name} 
                      <span className="text-sm font-normal text-slate-400 px-2 py-1 bg-brand-950 rounded border border-brand-800">{activeStock.symbol}</span>
                    </h2>
                    <p className="text-brand-500 mt-1 font-medium">{activeStock.analysis.sector}</p>
                 </div>
                 <div className="text-right">
                    <button onClick={() => moveToArchive(activeStock.id)} className="text-slate-500 hover:text-rose-400 transition-colors text-sm flex items-center gap-1">
                        <Download size={16}/> Ins Archiv
                    </button>
                 </div>
               </div>

               <div className="p-6 space-y-8">
                 {/* Key Stats */}
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-brand-900/50 p-3 rounded-lg border border-brand-700/50">
                       <span className="text-xs text-slate-500 uppercase">Fair Value</span>
                       <p className="text-lg font-semibold text-slate-200">{activeStock.analysis.fairValue}</p>
                    </div>
                    <div className="bg-brand-900/50 p-3 rounded-lg border border-brand-700/50">
                       <span className="text-xs text-slate-500 uppercase">Upside</span>
                       <p className="text-lg font-semibold text-emerald-400">{activeStock.analysis.upsidePotential}</p>
                    </div>
                    <div className="bg-brand-900/50 p-3 rounded-lg border border-brand-700/50">
                       <span className="text-xs text-slate-500 uppercase">Stop Loss</span>
                       <p className="text-lg font-semibold text-rose-400">{activeStock.analysis.stopLoss}</p>
                    </div>
                    <div className="bg-brand-900/50 p-3 rounded-lg border border-brand-700/50">
                       <span className="text-xs text-slate-500 uppercase">Entry</span>
                       <p className="text-lg font-semibold text-brand-400">{activeStock.analysis.entryPoint}</p>
                    </div>
                 </div>

                 {/* Chart */}
                 <div className="h-64 w-full bg-brand-900/30 rounded-xl border border-brand-700/30 p-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={activeStock.chartData}>
                        <defs>
                          <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#d4af37" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#d4af37" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                        <XAxis dataKey="date" hide />
                        <YAxis domain={['auto', 'auto']} orientation="right" tick={{fill: '#94a3b8', fontSize: 12}} stroke="#334155" />
                        <Tooltip 
                          contentStyle={{backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9'}}
                          itemStyle={{color: '#d4af37'}}
                        />
                        <Area type="monotone" dataKey="price" stroke="#d4af37" fillOpacity={1} fill="url(#colorPrice)" />
                      </AreaChart>
                    </ResponsiveContainer>
                 </div>

                 {/* Summary Text */}
                 <div>
                    <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                        <ShieldAlert size={18} className="text-brand-500" /> Fazit & Analyse
                    </h3>
                    <div className="bg-brand-900 p-4 rounded-xl border border-brand-700 text-slate-300 leading-relaxed text-sm">
                        {activeStock.analysis.summary}
                    </div>
                 </div>

                 {/* Triggers */}
                 <div>
                    <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                        <Clock size={18} className="text-brand-500" /> Nächste Trigger
                    </h3>
                    <div className="space-y-2">
                        {activeStock.triggers.map((trigger, idx) => (
                            <div key={idx} className="flex items-center justify-between bg-brand-900/50 p-3 rounded-lg border border-brand-700/50">
                                <div>
                                    <p className="text-sm font-medium text-slate-200">{trigger.description}</p>
                                    <p className="text-xs text-slate-500">{trigger.date}</p>
                                </div>
                                <div className="text-right">
                                    <span className={`block text-xs font-bold ${trigger.impactDirection === 'POSITIVE' ? 'text-emerald-400' : 'text-rose-400'}`}>
                                        {trigger.expectedChange}
                                    </span>
                                    <span className="text-[10px] text-slate-500">Wahrsch.: {trigger.probability}%</span>
                                </div>
                            </div>
                        ))}
                    </div>
                 </div>
               </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 bg-brand-800/20 rounded-2xl border border-dashed border-brand-700/50 p-12">
                <TrendingUp size={48} className="mb-4 opacity-50" />
                <p>Wähle eine Aktie aus der Liste oder importiere eine neue Analyse.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};