/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  BarChart3, 
  FileText, 
  Upload, 
  ShieldAlert, 
  LayoutDashboard, 
  LogOut,
  ChevronRight,
  Search,
  Settings,
  Bell,
  Cpu
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Regulations from './pages/Regulations';
import UploadPage from './pages/Upload';
import Analysis from './pages/Analysis';

type Page = 'dashboard' | 'regulations' | 'upload' | 'analysis' | 'login';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('login');
  const [user, setUser] = useState<any>(null);
  const [selectedReg, setSelectedReg] = useState<any>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (savedUser && token) {
      setUser(JSON.parse(savedUser));
      setCurrentPage('dashboard');
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setCurrentPage('login');
  };

  if (currentPage === 'login') {
    return <Login onLogin={(u) => { setUser(u); setCurrentPage('dashboard'); }} />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard onNavigate={(p) => setCurrentPage(p)} />;
      case 'regulations': return <Regulations onAnalyze={(reg: any) => { setSelectedReg(reg); setCurrentPage('analysis'); }} />;
      case 'upload': return <UploadPage onComplete={() => setCurrentPage('regulations')} />;
      case 'analysis': return <Analysis regulation={selectedReg} />;
      default: return <Dashboard onNavigate={(p) => setCurrentPage(p)} />;
    }
  };

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800 flex flex-col bg-zinc-950">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-900/40">
            <Cpu className="text-white w-5 h-5" />
          </div>
          <h1 className="font-bold text-xl tracking-tight text-white">RegIntel AI</h1>
        </div>

        <nav className="flex-1 mt-4 px-4 space-y-1">
          <SidebarItem 
            icon={<LayoutDashboard size={18} />} 
            label="Dashboard" 
            active={currentPage === 'dashboard'} 
            onClick={() => setCurrentPage('dashboard')} 
          />
          <SidebarItem 
            icon={<FileText size={18} />} 
            label="Regulations" 
            active={currentPage === 'regulations'} 
            onClick={() => setCurrentPage('regulations')} 
          />
          <SidebarItem 
            icon={<Upload size={18} />} 
            label="Upload Circular" 
            active={currentPage === 'upload'} 
            onClick={() => setCurrentPage('upload')} 
          />
          <SidebarItem 
            icon={<BarChart3 size={18} />} 
            label="Risk Analytics" 
            active={currentPage === 'analysis'} 
            onClick={() => setCurrentPage('analysis')} 
          />
        </nav>

        <div className="p-4 border-t border-zinc-800 bg-zinc-950/50">
          <div className="mb-4 p-3 bg-zinc-900/40 rounded-lg border border-zinc-800">
             <div className="flex items-center justify-between mb-2">
               <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Neural Status</span>
               <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]"></span>
             </div>
             <p className="text-[10px] text-zinc-400 font-mono">Gemini-Engine: Active</p>
          </div>
          
          <div className="flex items-center gap-3 p-2 bg-zinc-900 rounded-lg border border-zinc-800">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-[10px] font-bold text-white shadow-lg shadow-indigo-900/40">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="overflow-hidden flex-1">
              <p className="text-[11px] font-bold truncate leading-none mb-1 uppercase tracking-tighter">{user?.name || 'User'}</p>
              <p className="text-[9px] text-zinc-500 uppercase tracking-widest truncate leading-none font-medium">{user?.role || 'Officer'}</p>
            </div>
            <button 
              onClick={handleLogout}
              className="p-1.5 text-zinc-600 hover:text-rose-500 transition-colors"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-8 bg-zinc-950/50 backdrop-blur-md relative z-10">
          <div className="flex items-center gap-4">
            <div className="text-xs text-zinc-500 font-medium uppercase tracking-widest">SuRaksha Hackathon 2.0</div>
            <div className="h-4 w-[1px] bg-zinc-800"></div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[10px] text-zinc-300 font-mono uppercase tracking-tighter">Gemini-Engine Active</span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14} />
              <input 
                type="text" 
                placeholder="Search intel..." 
                className="pl-9 pr-4 py-1.5 bg-zinc-900 rounded border border-zinc-800 text-xs focus:ring-1 focus:ring-indigo-500 outline-none transition-all w-48 text-zinc-300"
              />
            </div>
            <button className="text-zinc-500 hover:text-zinc-100 transition-colors"><Bell size={18} /></button>
            <button className="text-zinc-500 hover:text-zinc-100 transition-colors"><Settings size={18} /></button>
          </div>
        </header>

        {/* Scrollable Viewport */}
        <div className="flex-1 overflow-auto p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
              className="max-w-[1400px] mx-auto"
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 group ${
        active 
          ? 'bg-zinc-800 text-indigo-400 border border-zinc-700' 
          : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
      }`}
    >
      <span className={`${active ? 'text-indigo-400' : 'text-zinc-500 group-hover:text-zinc-300'}`}>{icon}</span>
      <span className="text-sm font-medium">{label}</span>
      {active && <div className="ml-auto w-1 h-1 rounded-full bg-indigo-400" />}
    </button>
  );
}

