import { useState, useEffect } from 'react';
import { FileText, Calendar, User, ArrowRight, CheckCircle2 } from 'lucide-react';
import api from '../services/api';

export default function Regulations({ onAnalyze }: { onAnalyze: (reg: any) => void }) {
  const [regulations, setRegulations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRegs = async () => {
      try {
        const res = await api.get('/regulations');
        setRegulations(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRegs();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight mb-2 italic font-serif text-white">Regulatory Library</h2>
        <p className="text-zinc-500 text-sm">Centralized repository for all RBI, SEBI, and NPCI processed circulars.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
           {[1,2,3].map(i => <div key={i} className="h-48 bg-zinc-900 rounded-xl border border-zinc-800" />)}
        </div>
      ) : regulations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {regulations.map((reg) => (
            <div 
              key={reg.id} 
              className="group bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden transition-all hover:bg-zinc-800/50 hover:border-indigo-500/50"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <div className="p-2.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-400 group-hover:text-indigo-400 transition-colors">
                    <FileText size={20} />
                  </div>
                  <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
                    <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                    {reg.status}
                  </div>
                </div>
                <h3 className="font-bold text-lg mb-2 text-zinc-100 leading-tight h-14 line-clamp-2">{reg.title}</h3>
                <p className="text-xs text-zinc-500 line-clamp-2 mb-6 font-medium font-mono leading-relaxed">{reg.description || 'No descriptive metadata captured.'}</p>
                
                <div className="flex gap-4 pt-4 border-t border-zinc-800">
                  <div className="flex items-center gap-1.5 text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
                    <Calendar size={12} className="text-zinc-700" />
                    {new Date(reg.uploadDate).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
                    <User size={12} className="text-zinc-700" />
                    OP-{reg.uploadedBy}
                  </div>
                </div>
              </div>
              
              <button 
                onClick={() => onAnalyze(reg)}
                className="w-full py-4 bg-zinc-950/50 group-hover:bg-indigo-600 group-hover:text-white transition-all flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] border-t border-zinc-800 text-zinc-500"
              >
                Analyze Intelligence
                <ArrowRight size={14} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-zinc-900 p-24 rounded-3xl border border-dashed border-zinc-800 flex flex-col items-center justify-center text-center">
          <FileText size={48} className="text-zinc-800 mb-6" />
          <h3 className="text-xl font-bold mb-3 text-zinc-400">Library Empty</h3>
          <p className="text-zinc-600 text-sm max-w-xs mx-auto mb-10 italic">Upload authorized PDF circulars to initialize standard mapping and risk extraction agents.</p>
          <div className="flex items-center gap-4 text-[10px] uppercase font-bold tracking-widest text-zinc-700">
             <span>RBI</span>
             <span>•</span>
             <span>SEBI</span>
             <span>•</span>
             <span>NPCI</span>
          </div>
        </div>
      )}
    </div>
  );
}
