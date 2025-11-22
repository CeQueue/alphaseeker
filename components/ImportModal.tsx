import React, { useState } from 'react';
import { X, CheckCircle, AlertCircle } from 'lucide-react';
import { AIParsedResponse, Stock, StockStatus } from '../types';
import { saveStocksToStorage } from '../services/stockService';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: (newStocks: Stock[]) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({ isOpen, onClose, onImportSuccess }) => {
  const [jsonInput, setJsonInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleImport = () => {
    try {
      const parsed: AIParsedResponse[] = JSON.parse(jsonInput);
      if (!Array.isArray(parsed)) throw new Error("Format muss ein JSON Array sein.");

      const newStocks: Stock[] = parsed.map((item, index) => ({
        id: `imported-${Date.now()}-${index}`,
        symbol: item.symbol,
        name: item.name,
        currentPrice: 0, // Will be fetched on update
        lastUpdated: new Date().toISOString(),
        status: StockStatus.WATCHLIST,
        analysis: item.analysis,
        triggers: item.triggers.map((t, i) => ({...t, id: `trig-${Date.now()}-${i}`})),
        chartData: [] // Empty initially
      }));

      onImportSuccess(newStocks);
      setJsonInput('');
      setError(null);
      onClose();
    } catch (e) {
      setError("Ungültiges JSON Format. Bitte überprüfe die Ausgabe der KI.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-brand-800 w-full max-w-2xl rounded-2xl border border-brand-700 shadow-2xl flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-brand-700 flex justify-between items-center">
          <h3 className="text-xl font-bold text-white">Analyse Importieren</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={24} /></button>
        </div>
        
        <div className="p-6 space-y-4 overflow-y-auto">
          <p className="text-sm text-slate-400">
            Füge hier das JSON-Array ein, das der "Prompt Generator" von der KI erzeugt hat.
          </p>
          
          <textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            className="w-full h-64 bg-brand-900 border border-brand-700 rounded-xl p-4 font-mono text-xs text-slate-300 focus:outline-none focus:border-brand-500"
            placeholder='[{"symbol": "BAS.DE", "name": "BASF", ...}]'
          />

          {error && (
            <div className="flex items-center gap-2 text-rose-400 text-sm bg-rose-900/20 p-3 rounded-lg border border-rose-900/30">
              <AlertCircle size={16} />
              {error}
            </div>
          )}
        </div>

        <div className="p-6 border-t border-brand-700 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-slate-400 hover:text-white">Abbrechen</button>
          <button 
            onClick={handleImport}
            className="px-6 py-2 bg-brand-500 hover:bg-brand-400 text-brand-900 font-bold rounded-lg flex items-center gap-2"
          >
            <CheckCircle size={18} /> Importieren
          </button>
        </div>
      </div>
    </div>
  );
};