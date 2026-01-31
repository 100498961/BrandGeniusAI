import React from 'react';
import { AdResult } from '../types';

interface AdPreviewProps {
  data: AdResult;
  onReset: () => void;
}

const AdPreview: React.FC<AdPreviewProps> = ({ data, onReset }) => {
  const { copy, analysis, logoUrl, generatedImageUrl } = data;

  return (
    <div className="w-full max-w-6xl mx-auto animate-fade-in-up">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        
        {/* Mockup Preview Phone Style */}
        <div className="w-full lg:w-1/2 flex justify-center">
            <div className="relative bg-black border-4 border-slate-800 rounded-[3rem] shadow-2xl overflow-hidden aspect-[9/16] w-full max-w-sm h-auto ring-8 ring-slate-900/50">
                {/* Background Image */}
                <div className="absolute inset-0 bg-slate-800 animate-pulse">
                    {generatedImageUrl && (
                        <img 
                            src={generatedImageUrl} 
                            alt="Ad Background" 
                            className="w-full h-full object-cover"
                        />
                    )}
                </div>
                
                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>

                {/* Content Overlay */}
                <div className="absolute inset-0 p-6 flex flex-col justify-between z-10">
                    
                    {/* Top Bar */}
                    <div className="flex items-center gap-2 pt-2 opacity-80">
                         <div className="h-1 w-8 bg-white/50 rounded-full"></div>
                         <div className="h-1 w-8 bg-white/30 rounded-full"></div>
                    </div>

                    {/* Logo Placement (Simulated Integration) */}
                    <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-32 h-32 flex items-center justify-center">
                        <img 
                            src={logoUrl} 
                            alt="Logo" 
                            className="max-w-full max-h-full object-contain drop-shadow-2xl filter brightness-110 contrast-110" 
                        />
                    </div>

                    {/* Text Content */}
                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-white leading-tight mb-2 drop-shadow-lg">
                            {copy.headline}
                        </h2>
                        <p className="text-white/90 text-sm font-medium mb-4 drop-shadow-md">
                            {copy.tagline}
                        </p>
                        <button className="bg-white text-black font-bold py-3 px-6 rounded-full w-full shadow-lg transform active:scale-95 transition-transform">
                            Más Información
                        </button>
                    </div>
                </div>
            </div>
        </div>

        {/* Copy and Details Panel */}
        <div className="w-full lg:w-1/2 space-y-6">
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                <div className="flex items-center justify-between mb-4">
                     <span className="text-xs font-mono text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-2 py-1 rounded">Análisis de Marca</span>
                     <span className="text-xs text-slate-500">{analysis.industry}</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{analysis.brandName || "Tu Marca"}</h3>
                <p className="text-slate-400 text-sm mb-4">{analysis.vibe} · {analysis.targetAudience}</p>
                <div className="flex gap-2">
                    {analysis.colors.map((color, i) => (
                        <div key={i} className="w-8 h-8 rounded-full border border-slate-700 shadow-sm" style={{ backgroundColor: color }}></div>
                    ))}
                </div>
            </div>

            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                <h4 className="text-sm font-bold text-slate-300 mb-3 uppercase tracking-wider">Texto Generado</h4>
                <div className="space-y-4 font-light text-slate-300">
                    <p className="whitespace-pre-wrap">{copy.body}</p>
                    <div className="flex flex-wrap gap-2">
                        {copy.hashtags.map(tag => (
                            <span key={tag} className="text-indigo-400 text-sm">{tag}</span>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex gap-4">
                <button 
                    onClick={onReset}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                    </svg>
                    Nuevo Anuncio
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AdPreview;