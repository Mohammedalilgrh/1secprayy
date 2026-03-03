import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Player, PlayerRef } from '@remotion/player';
import { MainVideo, VideoSegment } from './remotion/Video';
import { generateVideoScript, generateBulkVideoScripts, VideoScript } from './services/videoService';
import { GoogleGenAI } from "@google/genai";
import { 
  Sparkles, 
  Play, 
  Loader2, 
  Video, 
  Type, 
  Clock, 
  AlertCircle,
  Key,
  Download,
  CheckCircle2,
  Layers,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Global window extension for AI Studio API Key Selection
declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoCount, setVideoCount] = useState(1);
  const [isExporting, setIsExporting] = useState(false);
  const [renderedVideoUrl, setRenderedVideoUrl] = useState<string | null>(null);
  const [generatedVideos, setGeneratedVideos] = useState<{ script: VideoScript; segments: VideoSegment[] }[]>([]);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [generationStatus, setGenerationStatus] = useState<string>('');
  const playerRef = useRef<PlayerRef>(null);

  const generateVideos = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    setGenerationStatus(`جاري تصميم ${videoCount} مقاطع...`);

    try {
      const scripts = await generateBulkVideoScripts(prompt, videoCount);
      
      const newVideos = scripts.map(script => ({
        script,
        segments: script.segments.map(s => ({
          text: s.text,
          durationInSeconds: s.durationInSeconds,
        }))
      }));

      setGeneratedVideos(newVideos);
      setActiveVideoIndex(0);
      setRenderedVideoUrl(null);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء التصميم.');
    } finally {
      setIsGenerating(false);
      setGenerationStatus('');
    }
  };

  const downloadVideo = async () => {
    if (!generatedVideos.length) return;
    setIsExporting(true);
    setRenderedVideoUrl(null);
    
    try {
      // Wait for React to re-render and mount the Player
      // We use a longer initial wait and then a retry loop
      let canvas: HTMLCanvasElement | null = null;
      
      for (let attempt = 0; attempt < 20; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 200));
        
        // Try to find the canvas inside our tagged phone frame
        const phoneFrame = document.querySelector('[data-phone-frame]');
        canvas = phoneFrame?.querySelector('canvas') as HTMLCanvasElement;
        
        if (canvas && playerRef.current) break;
      }

      if (!canvas || !playerRef.current) {
        throw new Error('لم يتم العثور على مشغل الفيديو. يرجى التأكد من ظهور الفيديو على الشاشة والمحاولة مرة أخرى.');
      }

      // Seek to start and play for clean capture
      playerRef.current.seekTo(0);
      await playerRef.current.play();

      // Try different mime types for better compatibility
      const mimeTypes = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
        'video/mp4'
      ];
      
      let selectedMimeType = '';
      for (const type of mimeTypes) {
        if (MediaRecorder.isTypeSupported(type)) {
          selectedMimeType = type;
          break;
        }
      }

      const stream = canvas.captureStream(30);
      const recorder = new MediaRecorder(stream, {
        mimeType: selectedMimeType
      });

      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: selectedMimeType || 'video/webm' });
        const url = URL.createObjectURL(blob);
        setRenderedVideoUrl(url);
        setIsExporting(false);
        
        // Auto-trigger download for better UX
        const a = document.createElement('a');
        a.href = url;
        a.download = `spiritual-video-${activeVideoIndex + 1}.${selectedMimeType.includes('mp4') ? 'mp4' : 'webm'}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      };

      recorder.start();
      
      setTimeout(() => {
        recorder.stop();
        if (playerRef.current) playerRef.current.pause();
      }, totalDuration * 1000 + 1000);

    } catch (err: any) {
      console.error('Export error:', err);
      alert('عذراً، حدث خطأ أثناء التجهيز. يرجى المحاولة مرة أخرى.');
      setIsExporting(false);
    }
  };

  const currentVideo = generatedVideos[activeVideoIndex];
  const totalDuration = currentVideo?.segments.reduce((acc, s) => acc + s.durationInSeconds, 0) || 0;

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-emerald-500/30">
      <div className="relative max-w-5xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-screen">
        
        {/* Left Column: Controls */}
        <div className="space-y-8">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2"
          >
            <h1 className="text-5xl font-bold tracking-tight">
              مقاطع <span className="text-emerald-400">روحانية</span>
            </h1>
            <p className="text-zinc-500 text-lg">
              أنشئ فيديوهات إسلامية بسيطة ومؤثرة.
            </p>
          </motion.div>

          <div className="space-y-4">
            <div className="relative group">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="ما هو موضوع المقطع؟ (مثلاً: الصبر، الشكر، الاستغفار)"
                className="w-full h-32 bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all resize-none text-right text-lg"
                dir="rtl"
              />
              <div className="absolute bottom-4 right-4 text-xs text-zinc-600">
                {prompt.length} characters
              </div>
            </div>

            <div className="space-y-4 p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-zinc-400">
                  <Layers className="w-4 h-4" />
                  <span className="text-sm font-medium">عدد المقاطع: {videoCount}</span>
                </div>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={videoCount}
                onChange={(e) => setVideoCount(parseInt(e.target.value))}
                className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>

            <button
              onClick={generateVideos}
              disabled={isGenerating || !prompt.trim()}
              className={cn(
                "w-full py-4 px-6 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-3",
                isGenerating 
                  ? "bg-zinc-800 text-zinc-500 cursor-not-allowed" 
                  : "bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20"
              )}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  جاري التصميم...
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-current" />
                  إنشاء المقاطع
                </>
              )}
            </button>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-3"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </motion.div>
          )}

          {generatedVideos.length > 0 && (
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
                <div className="text-zinc-500 text-[10px] uppercase tracking-widest mb-1">المدة</div>
                <div className="text-xl font-mono">{totalDuration.toFixed(1)}ث</div>
              </div>
              <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
                <div className="text-zinc-500 text-[10px] uppercase tracking-widest mb-1">المقاطع</div>
                <div className="text-xl font-mono">{currentVideo?.segments.length}</div>
              </div>
              <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
                <div className="text-zinc-500 text-[10px] uppercase tracking-widest mb-1">الدقة</div>
                <div className="text-xl font-mono text-emerald-400">1080p</div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Preview */}
        <div className="flex flex-col items-center justify-center space-y-6">
          <div className="relative group">
            {/* Phone Frame */}
            <div data-phone-frame className="relative w-[320px] h-[570px] bg-zinc-900 rounded-[3rem] border-[8px] border-zinc-800 shadow-2xl overflow-hidden">
              {renderedVideoUrl ? (
                <video 
                  src={renderedVideoUrl} 
                  controls 
                  className="w-full h-full object-cover"
                  autoPlay
                  loop
                />
              ) : generatedVideos.length > 0 ? (
                <Player
                  ref={playerRef}
                  key={activeVideoIndex}
                  component={MainVideo}
                  inputProps={{ segments: currentVideo.segments }}
                  durationInFrames={Math.max(1, Math.floor(totalDuration * 30))}
                  fps={30}
                  compositionWidth={1080}
                  compositionHeight={1920}
                  style={{
                    width: '100%',
                    height: '100%',
                  }}
                  controls
                  loop
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center">
                    <Video className="w-8 h-8 text-zinc-600" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-zinc-400 font-medium">بانتظار الإلهام...</p>
                    <p className="text-zinc-600 text-xs">أدخل موضوعاً لبدء تصميم مقاطعك الروحانية</p>
                  </div>
                </div>
              )}
            </div>

            {/* Decorative Elements */}
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-blue-500/20 blur-2xl rounded-full" />
            <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-emerald-500/20 blur-2xl rounded-full" />
          </div>

          {generatedVideos.length > 1 && (
            <div className="flex items-center gap-4">
              <button
                onClick={() => setActiveVideoIndex(prev => Math.max(0, prev - 1))}
                disabled={activeVideoIndex === 0}
                className="p-2 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 disabled:opacity-30 hover:text-white transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div className="flex gap-2">
                {generatedVideos.map((_, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "w-2 h-2 rounded-full transition-all",
                      activeVideoIndex === idx ? "bg-emerald-500 w-4" : "bg-zinc-800"
                    )}
                  />
                ))}
              </div>
              <button
                onClick={() => setActiveVideoIndex(prev => Math.min(generatedVideos.length - 1, prev + 1))}
                disabled={activeVideoIndex === generatedVideos.length - 1}
                className="p-2 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 disabled:opacity-30 hover:text-white transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          )}

          {generatedVideos.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-4 w-full"
            >
              <button 
                onClick={downloadVideo}
                disabled={isExporting}
                className="w-full py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 transition-colors text-sm font-medium flex items-center justify-center gap-2"
              >
                {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                {isExporting ? 'جاري التجهيز (يرجى الانتظار)...' : renderedVideoUrl ? 'تجهيز نسخة أخرى' : 'تجهيز الفيديو للتحميل'}
              </button>
              {renderedVideoUrl && (
                <div className="space-y-2 w-full">
                  <a 
                    href={renderedVideoUrl}
                    download={`spiritual-video-${activeVideoIndex + 1}.webm`}
                    className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white transition-colors text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                  >
                    <Download className="w-4 h-4" />
                    حفظ الفيديو في الجهاز
                  </a>
                  <p className="text-[10px] text-zinc-500 text-center">
                    إذا لم يبدأ التحميل تلقائياً، اضغط على الزر أعلاه أو استخدم النقاط الثلاث في المشغل
                  </p>
                </div>
              )}
              <div className="flex items-center justify-center gap-2 text-emerald-400 text-sm font-medium">
                <CheckCircle2 className="w-4 h-4" />
                جاهز للمشاركة
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
