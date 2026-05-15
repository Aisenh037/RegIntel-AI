import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  ShieldAlert, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  LayoutList,
  Target,
  ArrowRight,
  Info,
  ExternalLink,
  Cpu
} from 'lucide-react';
import api from '../services/api';

export default function Analysis({ regulation }: { regulation: any }) {
  const [status, setStatus] = useState<'idle' | 'analyzing' | 'complete' | 'error'>('idle');
  const [maps, setMaps] = useState<any[]>([]);
  const [riskData, setRiskData] = useState<any>(null);
  const [error, setError] = useState('');

  const [chatQuery, setChatQuery] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: string, content: string}[]>([]);
  const [isChatting, setIsChatting] = useState(false);

  useEffect(() => {
    const checkExistingAnalysis = async () => {
      if (regulation.status === 'complete') {
        setStatus('analyzing'); // Brief loading state
        try {
          const [mapsRes, riskRes] = await Promise.all([
            api.get('/action-points'),
            api.get(`/regulations/${regulation.id}/risk-report`)
          ]);
          
          // Filter maps for this regulation
          const filteredMaps = mapsRes.data.filter((m: any) => m.regulationId === regulation.id);
          setMaps(filteredMaps);
          setRiskData(riskRes.data);
          setStatus('complete');
        } catch (err) {
          console.error("Failed to load existing analysis:", err);
          setStatus('idle');
        }
      }
    };
    checkExistingAnalysis();
  }, [regulation]);

  const handleChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatQuery.trim()) return;

    const userMsg = { role: 'user', content: chatQuery };
    setChatHistory(prev => [...prev, userMsg]);
    setChatQuery('');
    setIsChatting(true);

    try {
      const res = await api.post(`/regulations/${regulation.id}/chat`, { query: chatQuery });
      setChatHistory(prev => [...prev, { role: 'assistant', content: res.data.answer }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'assistant', content: "Error: Failed to reach intelligence layer." }]);
    } finally {
      setIsChatting(false);
    }
  };

  const startIntelligenceExtraction = async () => {
    setStatus('analyzing');
    setError('');
    try {
      // Trigger the backend Agentic Workflow (LangGraph)
      const res = await api.post(`/regulations/${regulation.id}/analyze`);
      const { mapsByAgent, riskReport, auditSummary } = res.data.results;
      
      // The backend returns maps as 'maps' in the results object
      setMaps(res.data.results.maps);
      setRiskData({ ...riskReport, auditSummary });
      setStatus('complete');
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setError('Neural Agents failed to synchronize: ' + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">
            <Cpu size={14} className="text-indigo-500" />
            Neural Extraction Engine
          </div>
          <h2 className="text-3xl font-bold tracking-tight mb-2 italic font-serif text-white">{regulation.title}</h2>
          <p className="text-zinc-500 text-sm">{regulation.description}</p>
        </div>
        {status === 'idle' && (
          <button 
            onClick={startIntelligenceExtraction}
            className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-3 hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-900/40 active:scale-[0.98] uppercase tracking-widest text-xs"
          >
            <Zap size={20} fill="currentColor" />
            Engage Neural Agents
          </button>
        )}
      </div>

      {status === 'analyzing' && (
        <div className="bg-zinc-900 p-24 rounded-3xl border border-zinc-800 flex flex-col items-center justify-center text-center shadow-2xl">
          <Loader2 className="animate-spin text-indigo-500 mb-8" size={64} />
          <h3 className="text-xl font-bold text-zinc-100 italic font-serif">Activating Agentic Intelligence...</h3>
          <p className="text-zinc-500 text-sm mt-2 max-w-sm mx-auto">Gemini-1.5 is orchestrating Multi-Agent workflows: Extraction {"->"} Risk Assessment {"->"} Governance Logic.</p>
          <div className="flex items-center gap-6 text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] mt-8 bg-zinc-950 px-6 py-3 rounded-full border border-zinc-800">
            <span className="animate-pulse text-indigo-400">Compliance Agent</span>
            <span className="text-zinc-800">•</span>
            <span className="animate-pulse delay-75 text-rose-400">Risk Agent</span>
            <span className="text-zinc-800">•</span>
            <span className="animate-pulse delay-150 text-emerald-400">Assignment Agent</span>
          </div>
        </div>
      )}

      {status === 'complete' && riskData && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Main List */}
          <div className="lg:col-span-8 space-y-8">
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-100 flex items-center gap-3">
                  <LayoutList size={18} className="text-indigo-400" />
                  Actionable Regulatory Tasks (MAPs)
                </h3>
                <span className="text-[10px] font-mono font-bold bg-zinc-800 px-2 py-1 rounded text-zinc-400">{maps.length} Obligations Detected</span>
              </div>
              
              <div className="space-y-4">
                {maps.map((map, idx) => (
                  <div key={idx} className="bg-zinc-900 p-6 rounded-xl border border-zinc-800 hover:border-zinc-700 transition-all shadow-xl group border-l-4 border-l-transparent hover:border-l-indigo-600">
                    <div className="flex justify-between items-start mb-6">
                      <div className="max-w-[80%]">
                        <h4 className="font-bold text-lg mb-2 text-zinc-100 leading-tight">{map.title}</h4>
                        <p className="text-xs text-zinc-500 leading-relaxed font-medium">{map.description}</p>
                      </div>
                      <span className={`px-2 py-1 rounded text-[9px] font-bold uppercase tracking-widest border ${
                        map.priority === 'High' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' : 
                        map.priority === 'Medium' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-blue-500/10 text-blue-500 border-blue-500/20'
                      }`}>
                        {map.priority}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 pt-6 border-t border-zinc-800/50">
                      <Detail icon={<Target size={14}/>} label="Category" value={map.department} />
                      <Detail icon={<CheckCircle size={14}/>} label="Timeline" value={map.deadline} />
                      <Detail icon={<ShieldAlert size={14}/>} label="Evidence" value={map.evidenceRequired} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Regulatory Chat Interface */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
              <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/20">
                <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                  <Cpu size={14} className="text-indigo-400" />
                  Regulatory Intelligence Assistant
                </h3>
                <span className="text-[9px] text-indigo-400 font-mono flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                  Grounded in Context
                </span>
              </div>
              <div className="h-[400px] flex flex-col">
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {chatHistory.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-zinc-600 text-center px-12">
                      <Cpu size={40} className="mb-4 opacity-20" />
                      <p className="text-xs italic leading-relaxed">Ask specific questions about this regulation. <br/>"What are the reporting requirements for IT incidents?"</p>
                    </div>
                  )}
                  {chatHistory.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] p-4 rounded-xl text-xs leading-relaxed ${
                        msg.role === 'user' 
                          ? 'bg-indigo-600 text-white' 
                          : 'bg-zinc-950 text-zinc-300 border border-zinc-800 shadow-lg'
                      }`}>
                        {msg.content}
                      </div>
                    </div>
                  ))}
                  {isChatting && (
                    <div className="flex justify-start">
                      <div className="bg-zinc-950 p-4 rounded-xl text-xs flex gap-1 border border-zinc-800">
                        <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
                        <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                      </div>
                    </div>
                  )}
                </div>
                <form onSubmit={handleChat} className="p-4 bg-zinc-950 border-t border-zinc-800">
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={chatQuery}
                      onChange={e => setChatQuery(e.target.value)}
                      placeholder="Type your query regarding compliance..."
                      className="flex-1 bg-zinc-900 border border-zinc-800 rounded px-4 py-2.5 text-xs text-zinc-200 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-zinc-700"
                    />
                    <button 
                      type="submit" 
                      disabled={isChatting}
                      className="bg-indigo-600 p-2.5 rounded text-white hover:bg-indigo-500 transition-all disabled:opacity-50 active:scale-95"
                    >
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Risk Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2">
               <ShieldAlert size={14} className="text-rose-500" />
               Agentic Synthesis
            </h3>
            
            <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-2xl space-y-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                 <Zap size={100} />
              </div>
              
              <div className="relative z-10">
                <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.2em] mb-2">Aggregated Risk Factor</p>
                <div className="flex items-baseline gap-2">
                  <span className={`text-6xl font-bold font-serif italic ${riskData.overallScore > 70 ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {riskData.overallScore}
                  </span>
                  <span className="text-zinc-700 text-xl font-mono">/100</span>
                </div>
              </div>

              <div className="space-y-4 pt-8 border-t border-zinc-800 relative z-10">
                <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.2em]">Neural Flags</p>
                <ul className="space-y-3">
                  {riskData.topRisks.map((risk: string, i: number) => (
                    <li key={i} className="flex gap-3 text-xs leading-relaxed text-zinc-300 font-medium">
                      <div className="mt-0.5 p-1 bg-rose-500/10 text-rose-500 rounded border border-rose-500/20">
                        <AlertCircle size={12} />
                      </div>
                      {risk}
                    </li>
                  ))}
                </ul>
              </div>

              {riskData.reasoning && (
                <div className="space-y-3 pt-8 border-t border-zinc-800 relative z-10 transition-all">
                  <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.2em]">Neural Reasoning</p>
                  <p className="text-[11px] text-zinc-400 leading-relaxed font-medium italic">
                    "{riskData.reasoning}"
                  </p>
                </div>
              )}

              <div className="space-y-3 pt-8 border-t border-zinc-800 relative z-10">
                <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.2em]">Strategic Directives</p>
                <div className="p-4 bg-zinc-950/50 rounded-lg border border-zinc-800 italic text-zinc-400 text-xs leading-relaxed">
                   "{riskData.mitigationStrategy}"
                </div>
              </div>

              {riskData.impactAnalysis && (
                <div className="space-y-3 pt-8 border-t border-zinc-800 relative z-10">
                   <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.2em]">Business Impact</p>
                   <p className="text-xs text-zinc-400 leading-relaxed font-semibold italic">{riskData.impactAnalysis}</p>
                </div>
              )}
            </div>

            <button 
              onClick={() => window.print()}
              className="w-full py-4 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-400 font-bold text-[10px] uppercase tracking-[0.2em] hover:bg-zinc-800 hover:text-zinc-100 transition-all shadow-xl"
            >
              Export Audit Summary
            </button>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="bg-rose-500/10 p-6 rounded-xl border border-rose-500/20 flex items-center gap-4 text-rose-500 animate-in shake duration-300">
          <AlertCircle size={24} />
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-1">System Error</p>
            <p className="text-sm font-medium">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({ icon, label, value }: any) {
  return (
    <div className="group">
      <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-600 flex items-center gap-1.5 mb-2 group-hover:text-zinc-500 transition-colors">
        {icon}
        {label}
      </p>
      <p className="text-[11px] font-bold text-zinc-300 border-l border-zinc-800 pl-3 leading-tight">{value}</p>
    </div>
  );
}
