import React, { useEffect, useState } from 'react';
import { BarChart3, Calendar, Database, FolderArchive, Menu, PlusCircle, X, Clock } from 'lucide-react';
import { getMarketStatus } from '../services/stockService';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [marketStatus, setMarketStatus] = useState(getMarketStatus());

  // Update market status every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setMarketStatus(getMarketStatus());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { id: 'dashboard', label: 'Trigger Kalender', icon: Calendar },
    { id: 'stocks', label: 'Aktien Analyse', icon: BarChart3 },
    { id: 'generator', label: 'Prompt Generator', icon: Database },
    { id: 'archive', label: 'Archiv', icon: FolderArchive },
  ];

  return (
    <div className="min-h-screen bg-brand-900 text-slate-200 flex flex-col md:flex-row font-sans">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-brand-800 border-b border-brand-700 sticky top-0 z-50">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-tr from-brand-500 to-brand-400 rounded-md flex items-center justify-center shadow-lg shadow-brand-500/20">
            <span className="font-bold text-brand-900 text-xl">A</span>
          </div>
          <span className="font-semibold text-white tracking-wide">AlphaSeeker</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-slate-300 hover:text-white">
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Navigation (Desktop) */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-brand-800 border-r border-brand-700 transform transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 hidden md:flex items-center space-x-3 mb-6">
           <div className="w-10 h-10 bg-gradient-to-tr from-brand-500 to-brand-400 rounded-lg flex items-center justify-center shadow-lg shadow-brand-500/20">
            <span className="font-bold text-brand-900 text-2xl">A</span>
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-wide">AlphaSeeker</h1>
            <p className="text-xs text-brand-500 uppercase tracking-wider">Premier Edition</p>
          </div>
        </div>

        <nav className="px-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group
                ${activeTab === item.id 
                  ? 'bg-brand-700/50 text-brand-400 shadow-inner border border-brand-700' 
                  : 'text-slate-400 hover:bg-brand-800 hover:text-white'
                }
              `}
            >
              <item.icon size={20} className={activeTab === item.id ? 'text-brand-500' : 'group-hover:text-brand-400'} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
        
        <div className="absolute bottom-8 left-0 right-0 px-6">
           <div className="bg-gradient-to-br from-brand-800 to-brand-900 p-4 rounded-xl border border-brand-700/50 shadow-lg">
              <p className="text-xs text-slate-500 mb-2 flex items-center justify-between">
                LS Exchange
                <Clock size={12} className={marketStatus.isOpen ? "text-emerald-500" : "text-rose-500"}/>
              </p>
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${marketStatus.isOpen ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></div>
                <span className={`text-sm font-medium ${marketStatus.isOpen ? 'text-emerald-400' : 'text-rose-400'}`}>
                   {marketStatus.message}
                </span>
              </div>
           </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto h-[calc(100vh-64px)] md:h-screen p-4 md:p-8 relative">
        <div className="max-w-7xl mx-auto">
           {children}
        </div>
      </main>
    </div>
  );
};