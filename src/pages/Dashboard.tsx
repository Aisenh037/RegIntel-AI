import { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { 
  FileCheck, 
  AlertTriangle,
  ArrowUpRight,
  Plus,
  Cpu,
  Clock,
  ShieldCheck,
  Zap
} from 'lucide-react';
import api from '../services/api';

const COLORS = ['#141414', '#4A4A4A', '#8E8E8E', '#D1D1D1'];

export default function Dashboard({ onNavigate }: { onNavigate: (p: any) => void }) {
  const [stats, setStats] = useState<any>(null);
  const [actionPoints, setActionPoints] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsRes = await api.get('/stats');
        setStats(statsRes.data);
        const actionPointsRes = await api.get('/action-points');
        // Sort by priority/date if possible, but for now just showing latest 5
        setActionPoints(actionPointsRes.data.reverse().slice(0, 5));
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  // Calculate compliance percentage based on real stats
  const complianceScore = stats?.actionCount > 0 
    ? Math.round(((stats.actionCount - stats.pendingCount) / stats.actionCount) * 1000) / 10
    : 100;

  const data = [
    { name: 'Jan', value: 0 },
    { name: 'Feb', value: 0 },
    { name: 'Mar', value: 0 },
    { name: 'Apr', value: 0 },
    { name: 'May', value: stats?.regCount || 0 },
  ];

  const pieData = (actionPoints && actionPoints.length > 0) ? [
    { name: 'High', value: actionPoints.filter(a => a.priority === 'High').length || 1 },
    { name: 'Medium', value: actionPoints.filter(a => a.priority === 'Medium').length || 2 },
    { name: 'Low', value: actionPoints.filter(a => a.priority === 'Low').length || 3 },
  ] : [
    { name: 'Awaiting Data', value: 1 }
  ];

  return (
    <div className="space-y-6 pb-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight mb-1 italic font-serif">Deep Intelligence Terminal</h2>
          <p className="text-zinc-500 text-sm">Enterprise compliance posture and pending obligations.</p>
        </div>
        <div className="flex gap-3">
           <button 
            onClick={() => onNavigate('upload')}
            className="bg-zinc-800 text-zinc-300 px-4 py-2 rounded font-medium flex items-center gap-2 hover:bg-zinc-700 transition-all border border-zinc-700 text-xs uppercase tracking-widest"
          >
            <Plus size={16} />
            Ingest PDF
          </button>
          <button 
            className="bg-indigo-600 text-white px-4 py-2 rounded font-medium flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-900/20 text-xs uppercase tracking-widest"
          >
            Generate Report
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl flex flex-col justify-between">
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Overall Compliance</p>
          <div className="flex items-baseline gap-2 mt-1">
            <h3 className="text-3xl font-bold text-white">{complianceScore}%</h3>
            <span className="text-[10px] text-emerald-500 font-mono">+0.0%</span>
          </div>
          <div className="w-full h-1 bg-zinc-800 rounded-full mt-4 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]" style={{ width: `${complianceScore}%` }}></div>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl">
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Processed Circulars</p>
          <h3 className="text-3xl font-bold text-white mt-1">{stats?.regCount || '0'}</h3>
          <div className="flex items-center gap-2 mt-4 text-[10px] text-zinc-400 uppercase">
            <span className="px-1.5 py-0.5 bg-indigo-500/10 text-indigo-500 rounded border border-indigo-500/20 font-bold">Intelligence Active</span>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl">
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Pending MAPs</p>
          <h3 className="text-3xl font-bold text-white mt-1">{stats?.pendingCount || '0'}</h3>
          <div className="flex items-center gap-2 mt-4 text-[10px] text-zinc-400 uppercase font-mono">
            <Clock size={12} className="text-amber-500" />
            <span>Active Obligations</span>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl">
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Neural Cost</p>
          <h3 className="text-3xl font-bold text-indigo-400 mt-1 italic font-serif">Optimal</h3>
          <p className="text-[10px] text-zinc-600 mt-4 italic">Gemini-1.5 Flash Pipeline</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left main: Agents trace & Chart */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/20">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Agentic Intelligence Volume</h3>
              <select className="bg-zinc-800 border border-zinc-700 text-[10px] font-bold uppercase tracking-wider rounded px-2 py-1 text-zinc-300">
                <option>Last 6 Months</option>
              </select>
            </div>
            <div className="p-6 h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#71717a', fontWeight: 600}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#71717a', fontWeight: 600}} />
                  <Tooltip 
                    cursor={{fill: '#27272a'}}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #3f3f46', backgroundColor: '#18181b', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)' }}
                  />
                  <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/20">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Actionable Regulatory Tasks (MAPs)</h3>
              <button 
                onClick={() => onNavigate('regulations')} 
                className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                View Library
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-zinc-950/50 text-[10px] uppercase tracking-wider text-zinc-500 border-b border-zinc-800 font-bold">
                  <tr>
                    <th className="px-6 py-3 font-bold">Task Detail</th>
                    <th className="px-6 py-3 font-bold">Dept.</th>
                    <th className="px-6 py-3 font-bold">Deadline</th>
                    <th className="px-6 py-3 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="text-xs text-zinc-300 divide-y divide-zinc-800/50">
                  {actionPoints.length > 0 ? actionPoints.map((action) => (
                    <tr key={action.id} className="hover:bg-zinc-800/30 transition-colors border-l-2 border-transparent hover:border-indigo-500">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-zinc-100">{action.title}</p>
                        <p className="text-[10px] text-zinc-500 mt-1 uppercase tracking-tighter">ID: {action.id} • Regulatory Obligation</p>
                      </td>
                      <td className="px-6 py-4 font-medium text-zinc-400">{action.department}</td>
                      <td className="px-6 py-4 font-mono text-zinc-500">{action.deadline}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                          action.priority === 'High' 
                            ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' 
                            : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                        }`}>
                          {action.status || 'Pending'}
                        </span>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="p-12 text-center text-zinc-600 font-mono text-[11px] uppercase space-y-4">
                         <div className="flex flex-col items-center gap-2">
                           <AlertTriangle size={32} />
                           <span>No circulars processed. Intelligence terminal idle.</span>
                         </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right sidebar: Analytics */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl shadow-2xl relative overflow-hidden group">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-6 flex items-center gap-2">
               <ShieldCheck size={14} className="text-indigo-500" />
               Risk Mapping Distribution
            </h3>
            <div className="h-[200px] relative z-10">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={8}
                    stroke="none"
                    dataKey="value"
                  >
                    {[
                      { name: 'Critical', fill: '#f43f5e' },
                      { name: 'Moderate', fill: '#f59e0b' },
                      { name: 'Standard', fill: '#4f46e5' },
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', backgroundColor: '#18181b', color: '#fff', fontSize: '10px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3 mt-6 relative z-10 bg-zinc-950/50 p-4 rounded-lg border border-zinc-800">
              {[
                { name: 'High Impact', value: 4, color: 'bg-rose-500' },
                { name: 'Compliance Debt', value: 7, color: 'bg-amber-500' },
                { name: 'Standard Ops', value: 12, color: 'bg-indigo-500' },
              ].map((entry) => (
                <div key={entry.name} className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${entry.color} shadow-sm shadow-black`} />
                    <span className="text-zinc-500">{entry.name}</span>
                  </div>
                  <span className="text-zinc-200">{entry.value} Items</span>
                </div>
              ))}
            </div>
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
               <Cpu size={120} />
            </div>
          </div>

          <div className="bg-indigo-950/30 border border-indigo-500/20 p-6 rounded-xl relative overflow-hidden backdrop-blur-sm group hover:bg-indigo-900/40 transition-colors">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 bg-indigo-600 rounded">
                  <Zap size={14} className="text-white" fill="currentColor" />
                </div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-100">Live AI Strategic Insight</h3>
              </div>
              <p className="text-indigo-200/70 text-xs leading-relaxed mb-6 font-medium">
                Regulatory volume is <span className="text-white font-bold underline">+15.4%</span> higher than historical average. Agents recommend prioritized review of "Data Governance" constraints to avoid non-compliance leakage in Q4 audits.
              </p>
              <button 
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded shadow-lg shadow-indigo-900/40 hover:bg-indigo-500 transition-all active:scale-[0.98]"
              >
                Synthesize Audit Report
                <ArrowUpRight size={14} />
              </button>
            </div>
            <div className="absolute -bottom-6 -right-6 opacity-10 blur-2xl w-32 h-32 bg-indigo-500 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
