import React from 'react';
import { Stock, StockStatus } from '../types';
import { Trash2, RotateCcw, Archive as ArchiveIcon } from 'lucide-react';
import { saveStocksToStorage } from '../services/stockService';

interface ArchiveProps {
  stocks: Stock[];
  setStocks: React.Dispatch<React.SetStateAction<Stock[]>>;
}

export const Archive: React.FC<ArchiveProps> = ({ stocks, setStocks }) => {
  const archivedStocks = stocks.filter(s => s.status === StockStatus.ARCHIVED);

  const handleRestore = (id: string) => {
    const updated = stocks.map(s => s.id === id ? { ...s, status: StockStatus.WATCHLIST } : s);
    setStocks(updated);
    saveStocksToStorage(updated);
  };

  const handleDelete = (id: string) => {
    if(window.confirm("Sind Sie sicher? Diese Analyse wird unwiderruflich gelöscht.")) {
      const updated = stocks.filter(s => s.id !== id);
      setStocks(updated);
      saveStocksToStorage(updated);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-3xl font-bold text-white">Archiv</h2>
        <p className="text-slate-400 mt-1">Historische Analysen und vergangene Positionen</p>
      </div>

      {archivedStocks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 border border-dashed border-brand-700 rounded-2xl bg-brand-800/20 text-slate-500">
          <ArchiveIcon size={48} className="mb-4 opacity-50"/>
          <p>Das Archiv ist leer.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {archivedStocks.map(stock => (
            <div key={stock.id} className="bg-brand-800 p-6 rounded-xl border border-brand-700 flex flex-col justify-between opacity-75 hover:opacity-100 transition-opacity">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-white">{stock.symbol}</h3>
                  <span className="text-xs bg-brand-900 text-slate-400 px-2 py-1 rounded">
                    {new Date(stock.lastUpdated).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-slate-300 font-medium mb-2">{stock.name}</p>
                <p className="text-sm text-slate-500 line-clamp-3 mb-4">{stock.analysis.summary}</p>
                
                <div className="flex gap-2 mb-4">
                    <span className="text-xs bg-emerald-900/30 text-emerald-400 px-2 py-1 rounded border border-emerald-900/50">
                        Score: {stock.analysis.score}
                    </span>
                    <span className="text-xs bg-brand-900/30 text-brand-400 px-2 py-1 rounded border border-brand-900/50">
                        Pot: {stock.analysis.upsidePotential}
                    </span>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-brand-700">
                <button 
                  onClick={() => handleRestore(stock.id)}
                  className="flex-1 flex items-center justify-center gap-2 py-2 bg-brand-700 hover:bg-brand-600 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  <RotateCcw size={16} /> Wiederherstellen
                </button>
                <button 
                  onClick={() => handleDelete(stock.id)}
                  className="p-2 bg-rose-900/20 hover:bg-rose-900/40 text-rose-500 rounded-lg border border-rose-900/30 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};