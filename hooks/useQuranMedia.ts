import { useState, useCallback } from 'react';
import { ProcessedAyah, GenerationState, Surah } from '../types';
import { fetchAyahRange, fetchBackgroundVideo } from '../services/api';
import { getVisualKeyword } from '../services/geminiService';
import { FALLBACK_VIDEO_URL } from '../constants';

interface UseQuranMediaReturn {
  generate: (surah: Surah, start: number, end: number, reciterId: string) => Promise<void>;
  state: GenerationState;
  data: {
    ayahs: ProcessedAyah[];
    videoUrl: string | null;
    surahInfo: Surah | null;
  };
  reset: () => void;
}

export const useQuranMedia = (): UseQuranMediaReturn => {
  const [state, setState] = useState<GenerationState>({
    status: 'idle',
    message: 'جاهز للإنشاء',
    progress: 0,
  });

  const [data, setData] = useState<{
    ayahs: ProcessedAyah[];
    videoUrl: string | null;
    surahInfo: Surah | null;
  }>({
    ayahs: [],
    videoUrl: null,
    surahInfo: null,
  });

  const reset = useCallback(() => {
    setState({ status: 'idle', message: 'جاهز', progress: 0 });
    setData({ ayahs: [], videoUrl: null, surahInfo: null });
  }, []);

  const generate = useCallback(async (surah: Surah, start: number, end: number, reciterId: string) => {
    try {
      setState({ status: 'fetching_data', message: 'جاري جلب الآيات والتلاوة...', progress: 10 });
      
      // 1. Fetch Ayahs
      const ayahs = await fetchAyahRange(surah.number, start, end, reciterId);
      
      setState({ status: 'analyzing_context', message: 'تحليل المعنى بالذكاء الاصطناعي...', progress: 40 });

      // 2. AI Analysis
      const fullTranslation = ayahs.map(a => a.translation).join(' ');
      const keyword = await getVisualKeyword(fullTranslation);
      console.log("AI Keyword:", keyword);

      setState({ status: 'finding_video', message: `جاري البحث عن خلفية مناسبة...`, progress: 60 });

      // 3. Pexels Search
      let videoUrl = await fetchBackgroundVideo(keyword);
      if (!videoUrl) {
        console.warn("No video found, using fallback");
        videoUrl = FALLBACK_VIDEO_URL;
      }

      setState({ status: 'downloading_assets', message: 'تجهيز محرك الفيديو...', progress: 80 });

      // 4. Finalize
      setData({
        ayahs,
        videoUrl,
        surahInfo: surah,
      });

      setState({ status: 'ready', message: 'تم الإنشاء بنجاح', progress: 100 });

    } catch (error: any) {
      console.error(error);
      setState({ 
        status: 'error', 
        message: 'فشل الإنشاء', 
        progress: 0, 
        error: error.message || 'خطأ غير معروف' 
      });
    }
  }, []);

  return { generate, state, data, reset };
};
