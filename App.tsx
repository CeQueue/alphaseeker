import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { StockList } from './components/StockList';
import { PromptGenerator } from './components/PromptGenerator';
import { Archive } from './components/Archive';
import { ImportModal } from './components/ImportModal';
import { Stock, StockStatus } from './types';
import { getInitialStocks, saveStocksToStorage } from './services/stockService';

const App: React.FC = () => {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  useEffect(() => {
    setStocks(getInitialStocks());
  }, []);

  const handleImportSuccess = (newStocks: Stock[]) => {
    const updated = [...stocks, ...newStocks];
    setStocks(updated);
    saveStocksToStorage(updated);
    setActiveTab('stocks'); // Switch to list view to see new data
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard stocks={stocks.filter(s => s.status !== StockStatus.ARCHIVED)} />;
      case 'stocks':
        return (
          <StockList 
            stocks={stocks} 
            setStocks={setStocks} 
            onAddStock={() => setIsImportModalOpen(true)}
          />
        );
      case 'generator':
        return <PromptGenerator stocks={stocks} />;
      case 'archive':
        return <Archive stocks={stocks} setStocks={setStocks} />;
      default:
        return <Dashboard stocks={stocks} />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
      <ImportModal 
        isOpen={isImportModalOpen} 
        onClose={() => setIsImportModalOpen(false)} 
        onImportSuccess={handleImportSuccess}
      />
    </Layout>
  );
};

export default App;