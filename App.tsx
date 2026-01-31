import React, { useState } from 'react';
import LogoUploader from './components/LogoUploader';
import LoadingState from './components/LoadingState';
import AdPreview from './components/AdPreview';
import { AppState, AdResult, BrandAnalysis, AdCopy } from './types';
import { fileToGenerativePart, analyzeLogo, generateAdCopy, generateAdVisual } from './services/geminiService';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [adData, setAdData] = useState<AdResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleProcessLogo = async (file: File) => {
    try {
      setAppState(AppState.ANALYZING);
      setErrorMsg(null);
      
      // 0. Prepare Image
      const base64Data = await fileToGenerativePart(file);
      const mimeType = file.type;
      const logoUrl = URL.createObjectURL(file);

      // 1. Analyze Logo
      const analysis: BrandAnalysis = await analyzeLogo(base64Data, mimeType);
      
      // 2. Generate Copy & Strategy
      setAppState(AppState.GENERATING_COPY);
      const copy: AdCopy = await generateAdCopy(analysis);

      // 3. Generate Visual Background
      setAppState(AppState.GENERATING_VISUAL);
      let generatedImageUrl = "";
      try {
        generatedImageUrl = await generateAdVisual(copy.imagePrompt);
      } catch (imgError) {
        console.warn("Visual generation failed, proceeding with text only", imgError);
        // We continue even if image gen fails, just without background
      }

      setAdData({
        analysis,
        copy,
        logoUrl,
        generatedImageUrl
      });

      setAppState(AppState.COMPLETE);

    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || "Ocurrió un error inesperado.");
      setAppState(AppState.ERROR);
    }
  };

  const handleReset = () => {
    setAppState(AppState.IDLE);
    setAdData(null);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-950 to-slate-950 text-slate-100 flex flex-col">
      
      {/* Header */}
      <header className="py-6 border-b border-white/5 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
               <span className="font-bold text-white text-lg">B</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight">BrandGenius AI</h1>
          </div>
          <div className="text-xs font-medium text-indigo-300 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
            Powered by Gemini
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-6 py-12 flex flex-col items-center">
        
        {/* Intro Text (Only show when IDLE) */}
        {appState === AppState.IDLE && (
          <div className="text-center max-w-2xl mx-auto mb-12 animate-fade-in">
            <h2 className="text-4xl md:text-5xl font-extrabold mb-6 leading-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
              Convierte tu Logo en una Campaña Publicitaria
            </h2>
            <p className="text-lg text-slate-400">
              Sube tu logo y deja que nuestra IA analice tu marca, redacte el mensaje perfecto y diseñe el visual para tus redes sociales en segundos.
            </p>
          </div>
        )}

        {/* Uploader */}
        {appState === AppState.IDLE && (
          <LogoUploader onFileSelect={handleProcessLogo} />
        )}

        {/* Loading States */}
        {(appState === AppState.ANALYZING || 
          appState === AppState.GENERATING_COPY || 
          appState === AppState.GENERATING_VISUAL) && (
          <LoadingState state={appState} />
        )}

        {/* Result */}
        {appState === AppState.COMPLETE && adData && (
          <AdPreview data={adData} onReset={handleReset} />
        )}

        {/* Error */}
        {appState === AppState.ERROR && (
          <div className="text-center p-8 bg-red-500/10 border border-red-500/20 rounded-2xl max-w-lg">
            <div className="text-red-400 mb-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 mx-auto">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Algo salió mal</h3>
            <p className="text-slate-300 mb-6">{errorMsg}</p>
            <button 
              onClick={handleReset}
              className="bg-white text-black font-semibold py-2 px-6 rounded-lg hover:bg-slate-200 transition-colors"
            >
              Intentar de nuevo
            </button>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-white/5 text-center text-slate-500 text-sm">
        <p>&copy; {new Date().getFullYear()} BrandGenius AI. Experimental Demo.</p>
      </footer>

    </div>
  );
};

export default App;