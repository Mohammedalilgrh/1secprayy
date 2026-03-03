import React, { useState, useEffect, useCallback } from 'react';
import { Player } from '@remotion/player';
import { MainVideo, VideoSegment } from './remotion/Video';
import { generateVideoScript, VideoScript } from './services/videoService';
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
  CheckCircle2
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
  const [script, setScript] = useState<VideoScript | null>(null);
  const [segments, setSegments] = useState<VideoSegment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [generationStatus, setGenerationStatus] = useState<string>('');

  const generateVideo = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    setGenerationStatus('Generating script and animations...');

    try {
      // 1. Generate Script
      const videoScript = await generateVideoScript(prompt);
      setScript(videoScript);

      // 2. Map script to segments (no Veo generation)
      const newSegments: VideoSegment[] = videoScript.segments.map(s => ({
        text: s.text,
        durationInSeconds: s.durationInSeconds,
        // We can add a random gradient or color here if we want
      }));
      
      setSegments(newSegments);
    } catch (err: any) {
      setError(err.message || 'Something went wrong during generation.');
    } finally {
      setIsGenerating(false);
      setGenerationStatus('');
    }
  };

  const totalDuration = segments.reduce((acc, s) => acc + s.durationInSeconds, 0);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-emerald-500/30">
      {/* Background Glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-screen">
        
        {/* Left Column: Controls */}
        <div className="space-y-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              Islamic Spiritual Studio
            </div>
            <h1 className="text-6xl font-bold tracking-tight leading-[1.1]">
              صمم <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-500">مقاطع روحانية</span> بالعربية.
            </h1>
            <p className="text-zinc-400 text-lg max-w-md">
              أنشئ فيديوهات إسلامية مؤثرة بخلفيات سوداء نقية وخطوط عربية أنيقة.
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

            <button
              onClick={generateVideo}
              disabled={isGenerating || !prompt.trim()}
              className={cn(
                "w-full py-4 px-6 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-3",
                isGenerating 
                  ? "bg-zinc-800 text-zinc-500 cursor-not-allowed" 
                  : "bg-gradient-to-r from-emerald-500 to-blue-600 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-emerald-500/20"
              )}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {generationStatus || 'جاري التصميم...'}
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-current" />
                  إنشاء الفيديو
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

          {segments.length > 0 && (
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
                <div className="text-zinc-500 text-[10px] uppercase tracking-widest mb-1">المدة</div>
                <div className="text-xl font-mono">{totalDuration.toFixed(1)}ث</div>
              </div>
              <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
                <div className="text-zinc-500 text-[10px] uppercase tracking-widest mb-1">المقاطع</div>
                <div className="text-xl font-mono">{segments.length}</div>
              </div>
              <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
                <div className="text-zinc-500 text-[10px] uppercase tracking-widest mb-1">الدقة</div>
                <div className="text-xl font-mono text-emerald-400">1080p</div>
              </div>
            </div>
          )}

          <div className="p-6 rounded-2xl bg-zinc-900/30 border border-zinc-800/50 space-y-3">
            <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              Pro Tips
            </h3>
            <ul className="text-xs text-zinc-500 space-y-2 list-disc pl-4">
              <li>Be specific about the mood (e.g., "cinematic", "high-energy", "calm").</li>
              <li>Mention the target audience for a more tailored script.</li>
              <li>Short, punchy prompts work best for viral-style captions.</li>
            </ul>
          </div>
        </div>

        {/* Right Column: Preview */}
        <div className="flex flex-col items-center justify-center">
          <div className="relative group">
            {/* Phone Frame */}
            <div className="relative w-[320px] h-[570px] bg-zinc-900 rounded-[3rem] border-[8px] border-zinc-800 shadow-2xl overflow-hidden">
              {segments.length > 0 ? (
                <Player
                  component={MainVideo}
                  inputProps={{ segments }}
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
                <div className="w-full h-full flex flex-col items-center justify-center text-zinc-700 space-y-4 p-8 text-center">
                  <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center">
                    <Video className="w-8 h-8" />
                  </div>
                  <p className="text-sm font-medium">Your video preview will appear here</p>
                </div>
              )}
            </div>

            {/* Decorative Elements */}
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-blue-500/20 blur-2xl rounded-full" />
            <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-emerald-500/20 blur-2xl rounded-full" />
          </div>

          {segments.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 flex gap-4"
            >
              <button className="px-6 py-2 rounded-full bg-zinc-800 hover:bg-zinc-700 transition-colors text-sm font-medium flex items-center gap-2">
                <Download className="w-4 h-4" />
                Export Video
              </button>
              <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
                <CheckCircle2 className="w-4 h-4" />
                Ready to share
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
