import React, { useState } from 'react';
import { Upload, File, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../services/api';

export default function UploadPage({ onComplete }: { onComplete: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'processing' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setFile(e.target.files[0]);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setStatus('uploading');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('description', description);
    
    const userStr = localStorage.getItem('user');
    if (userStr) {
      formData.append('userId', JSON.parse(userStr).id);
    }

    try {
      await api.post('/regulations/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setStatus('success');
      setTimeout(onComplete, 1500);
    } catch (err: any) {
      setStatus('error');
      setError(err.response?.data?.error || 'Upload failed');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-12">
      <div>
        <h2 className="text-3xl font-bold tracking-tight mb-2 italic font-serif text-white">Ingest Protocol</h2>
        <p className="text-zinc-500 text-sm">Synchronize physical regulatory circulars with the RAG intelligence layer.</p>
      </div>

      <form onSubmit={handleUpload} className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 space-y-6 shadow-2xl">
        <div>
          <label className="block text-[10px] font-bold mb-2 uppercase tracking-[0.2em] text-zinc-500">Resource Title</label>
          <input 
            type="text" 
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full p-4 bg-zinc-950/50 border border-zinc-800 rounded-xl text-zinc-200 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder:text-zinc-700" 
            placeholder="e.g. RBI Master Circular 2024/G-12"
            required
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold mb-2 uppercase tracking-[0.2em] text-zinc-500">Governance Context</label>
          <textarea 
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={4}
            className="w-full p-4 bg-zinc-950/50 border border-zinc-800 rounded-xl text-zinc-200 focus:ring-1 focus:ring-indigo-500 outline-none transition-all resize-none placeholder:text-zinc-700" 
            placeholder="Briefly describe the significance of this regulation for audit tracing..."
          />
        </div>

        <div 
          className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all ${
            file ? 'border-indigo-500 bg-indigo-500/5' : 'border-zinc-800 hover:border-zinc-700 bg-zinc-950/30'
          }`}
        >
          {file ? (
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-indigo-600 rounded-xl flex items-center justify-center text-white mb-4 shadow-lg shadow-indigo-900/40">
                <File size={32} />
              </div>
              <p className="font-bold text-zinc-200">{file.name}</p>
              <p className="text-[10px] text-zinc-500 font-mono">{(file.size / 1024 / 1024).toFixed(2)} MB • READY FOR EXTRACTION</p>
              <button 
                type="button" 
                onClick={() => setFile(null)}
                className="mt-6 text-[10px] font-bold text-rose-500 hover:text-rose-400 uppercase tracking-widest transition-colors"
              >
                Re-initialize Source
              </button>
            </div>
          ) : (
            <label className="cursor-pointer flex flex-col items-center group">
              <div className="w-16 h-16 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center text-zinc-600 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-all mb-4">
                <Upload size={32} />
              </div>
              <p className="font-bold text-zinc-400 group-hover:text-zinc-200 transition-colors">Select Circular Package (PDF)</p>
              <p className="text-[10px] text-zinc-600 uppercase tracking-widest mt-2">Maximum payload: 10MB</p>
              <input type="file" accept=".pdf" className="hidden" onChange={handleFileChange} />
            </label>
          )}
        </div>

        <div className="pt-4">
          <button 
            disabled={!file || status === 'uploading' || status === 'processing'}
            className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-900/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 active:scale-[0.98] uppercase tracking-[0.2em] text-xs"
          >
            {status === 'idle' && <>Execute Ingestion <Upload size={18}/></>}
            {(status === 'uploading' || status === 'processing') && <><Loader2 className="animate-spin" size={18}/> Synchronizing Chunks...</>}
            {status === 'success' && <><CheckCircle size={18}/> Ingestion Complete</>}
            {status === 'error' && <><AlertCircle size={18}/> {error}</>}
          </button>
        </div>
      </form>
    </div>
  );
}
