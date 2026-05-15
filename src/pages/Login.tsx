import React, { useState } from 'react';
import { Cpu, ShieldCheck } from 'lucide-react';
import api from '../services/api';

export default function Login({ onLogin }: { onLogin: (user: any) => void }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('officer');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) {
        await api.post('/auth/register', { email, password, name, role });
        setIsRegister(false);
        setError('Registration successful. Please login.');
      } else {
        const res = await api.post('/auth/login', { email, password });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        onLogin(res.data.user);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-screen flex bg-zinc-950 font-sans text-zinc-100">
      <div className="flex-1 flex flex-col justify-center px-12 lg:px-24 bg-zinc-950">
        <div className="max-w-md w-full mx-auto">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-900/50">
              <Cpu className="text-white w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">RegIntel AI</h1>
          </div>

          <h2 className="text-4xl font-bold mb-3 tracking-tight italic font-serif">
            {isRegister ? 'Initialize Account' : 'Authenticate Console'}
          </h2>
          <p className="text-zinc-500 mb-10 text-sm leading-relaxed">
            Enterprise regulatory intelligence for SuRaksha Cyber Hackathon. Standard protocol encryption active.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {isRegister && (
              <>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Operational Identity</label>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full p-3 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-200 outline-none focus:ring-1 focus:ring-indigo-500 transition-all" 
                    placeholder="Jane Doe"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Division Role</label>
                  <select 
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full p-3 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-200 outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-mono"
                  >
                    <option value="officer">Compliance Officer</option>
                    <option value="auditor">Auditor</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
              </>
            )}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Access Credentials</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-200 outline-none focus:ring-1 focus:ring-indigo-500 transition-all" 
                placeholder="identity@bank.gov"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Security Hash</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-200 outline-none focus:ring-1 focus:ring-indigo-500 transition-all" 
                placeholder="••••••••••••"
                required
              />
            </div>

            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-center gap-2 text-rose-500 text-xs">
                <ShieldCheck size={14} />
                {error}
              </div>
            )}

            <button className="w-full bg-indigo-600 text-white py-4 rounded-lg font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-900/40 active:scale-[0.98] mt-6 uppercase tracking-widest text-xs">
              {isRegister ? 'Join Network' : 'Establish Link'}
            </button>
          </form>

          <p className="mt-10 text-center text-xs text-zinc-500 uppercase tracking-widest font-medium">
            {isRegister ? 'Already registered?' : "Access restricted to authorized personnel"}{' '}
            <button 
              onClick={() => setIsRegister(!isRegister)}
              className="text-indigo-400 font-bold hover:text-indigo-300 ml-2"
            >
              {isRegister ? 'Authenticate' : 'Request Access'}
            </button>
          </p>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 bg-zinc-950 flex-col justify-center items-center p-24 text-white relative overflow-hidden border-l border-zinc-800">
        <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/30 to-rose-900/30" />
          <div className="grid grid-cols-12 h-full w-full">
            {Array.from({ length: 144 }).map((_, i) => (
              <div key={i} className="border-[0.5px] border-zinc-800" />
            ))}
          </div>
        </div>
        
        <div className="relative z-10 max-w-lg text-center">
          <div className="mb-10 inline-flex p-5 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl">
            <ShieldCheck size={48} className="text-indigo-500" />
          </div>
          <h2 className="text-4xl font-bold mb-6 tracking-tight italic font-serif">Deep Inteligent Compliance</h2>
          <p className="text-zinc-400 text-base leading-relaxed tracking-wide">
            Automating the bridge between complex regulatory directives and actionable institutional posture using Agentic RAG workflows.
          </p>
          <div className="mt-12 flex items-center justify-center gap-8 opacity-40 grayscale contrast-125">
             <div className="text-[10px] uppercase tracking-[0.2em] font-bold">RBI</div>
             <div className="text-[10px] uppercase tracking-[0.2em] font-bold">SEBI</div>
             <div className="text-[10px] uppercase tracking-[0.2em] font-bold">NPCI</div>
             <div className="text-[10px] uppercase tracking-[0.2em] font-bold">FSDC</div>
          </div>
        </div>
      </div>
    </div>
  );
}
