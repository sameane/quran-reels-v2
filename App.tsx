import React, { useEffect, useState } from 'react';
import { Controls } from './components/Controls';
import { Player } from './components/Player';
import { useQuranMedia } from './hooks/useQuranMedia';
import { fetchSurahs } from './services/api';
import { Surah } from './types';
import { RECITERS } from './constants';

function App() {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [currentReciterName, setCurrentReciterName] = useState<string>('');
  const { generate, state, data, reset } = useQuranMedia();

  useEffect(() => {
    // Initial Data Load
    fetchSurahs().then(setSurahs).catch(console.error);
  }, []);

  const handleGenerate = (surah: Surah, start: number, end: number, reciterId: string) => {
    // Find reciter name for the file name
    const reciter = RECITERS.find(r => r.id === reciterId);
    setCurrentReciterName(reciter ? reciter.name : 'Unknown Reciter');
    
    generate(surah, start, end, reciterId);
  };

  return (
    <div className="flex h-screen w-screen bg-slate-950 text-white overflow-hidden flex-col md:flex-row">
      {/* Sidebar Controls */}
      <Controls 
        surahs={surahs} 
        onGenerate={handleGenerate} 
        isLoading={state.status !== 'idle' && state.status !== 'ready' && state.status !== 'error'}
        statusMessage={`${state.message} ${state.progress > 0 ? `(${state.progress}%)` : ''}`}
      />

      {/* Main Content Area */}
      <main className="flex-1 relative flex items-center justify-center bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] bg-slate-950">
        
        {state.status === 'ready' && data.ayahs.length > 0 ? (
          <Player 
            ayahs={data.ayahs} 
            videoUrl={data.videoUrl} 
            surahInfo={data.surahInfo}
            reciterName={currentReciterName}
            onReset={reset}
          />
        ) : (
          <div className="flex flex-col items-center justify-center p-8 text-center opacity-50">
            <div className="w-24 h-24 border-4 border-slate-800 rounded-full flex items-center justify-center mb-6">
                <div className="w-3 h-3 bg-slate-600 rounded-full" />
            </div>
            <h2 className="text-2xl font-bold text-slate-700">لم يتم إنشاء أي ريل بعد</h2>
            <p className="text-slate-500 mt-2 max-w-md">
              اختر السورة والآيات من القائمة الجانبية لإنشاء فيديو روحاني مدعوم بالذكاء الاصطناعي.
            </p>
            {state.status === 'error' && (
               <div className="mt-4 p-4 bg-red-900/20 border border-red-900/50 rounded text-red-400">
                  خطأ: {state.error}
               </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;