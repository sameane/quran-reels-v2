import { Surah, Ayah, AyahTranslation, ProcessedAyah, VideoAsset } from '../types';
import { QURAN_API_BASE, AUDIO_BASE_URL, PEXELS_API_BASE, PEXELS_API_KEY, PEXELS_COLLECTION_ID, RECITERS } from '../constants';

export const fetchSurahs = async (): Promise<Surah[]> => {
  const response = await fetch(`${QURAN_API_BASE}/surah`);
  const data = await response.json();
  return data.data;
};

export const fetchAyahRange = async (
  surahNumber: number,
  start: number,
  end: number,
  reciterId: string
): Promise<ProcessedAyah[]> => {
  const results: ProcessedAyah[] = [];

  for (let i = start; i <= end; i++) {
    // 1. Fetch Arabic Text
    const arabicRes = await fetch(`${QURAN_API_BASE}/ayah/${surahNumber}:${i}`);
    const arabicData = await arabicRes.json();
    const arabicText = arabicData.data.text;

    // 2. Fetch Translation (Sahih International usually)
    // Edition identifier: en.sahih
    const transRes = await fetch(`${QURAN_API_BASE}/ayah/${surahNumber}:${i}/en.sahih`);
    const transData = await transRes.json();
    const transText = transData.data.text;

    // 3. Construct Audio URL
    // EveryAyah format: {ReciterID}/{SurahPad3}{AyahPad3}.mp3
    const padSurah = String(surahNumber).padStart(3, '0');
    const padAyah = String(i).padStart(3, '0');
    const audioUrl = `${AUDIO_BASE_URL}/${reciterId}/${padSurah}${padAyah}.mp3`;

    results.push({
      ayahNumber: i,
      arabic: arabicText,
      translation: transText,
      audioUrl: audioUrl,
    });
  }

  return results;
};

export const fetchBackgroundVideo = async (keyword: string): Promise<string | null> => {
  // We fetch from the specific collection provided by the user
  const url = `${PEXELS_API_BASE}/collections/${PEXELS_COLLECTION_ID}?per_page=80`;

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: PEXELS_API_KEY,
      },
    });

    if (!response.ok) throw new Error('Pexels API Error');

    const data = await response.json();
    
    // Filter for videos only (media can contain photos)
    const videos = (data.media || []).filter((item: any) => item.type === 'Video' || item.video_files);
    
    if (videos.length > 0) {
      // Heuristic: Try to find a video whose URL slug matches the keyword
      const keywordLower = keyword.toLowerCase();
      const matchingVideos = videos.filter((v: any) => 
        v.url && v.url.toLowerCase().includes(keywordLower)
      );
      
      // If we found matches, use them; otherwise use the whole collection
      const pool = matchingVideos.length > 0 ? matchingVideos : videos;
      
      // Pick a random one from the pool
      const randomIndex = Math.floor(Math.random() * pool.length);
      const video = pool[randomIndex] as VideoAsset;
      
      // Find the best quality mp4 that isn't too huge
      const file = video.video_files.find(
        (f) => f.file_type === 'video/mp4' && f.width < 1500 && f.width > 500
      ) || video.video_files[0];
      
      return file.link;
    }
    return null;
  } catch (error) {
    console.error('Pexels fetch failed', error);
    return null;
  }
};
