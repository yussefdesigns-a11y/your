
import React, { useState, useEffect } from 'react';
import { AnalysisResult, HumanizeResult, Tone } from '../types';
import { analyzeText, humanizeText } from '../services/geminiService';

interface AnalyzerProps {
  onAnalysisComplete: (text: string, result: AnalysisResult) => void;
  onHumanizeComplete: (result: HumanizeResult) => void;
  initialText: string;
  analysis: AnalysisResult | null;
}

const Analyzer: React.FC<AnalyzerProps> = ({ 
  onAnalysisComplete, 
  onHumanizeComplete, 
  initialText, 
  analysis 
}) => {
  const [text, setText] = useState(initialText);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isHumanizing, setIsHumanizing] = useState(false);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const charCount = text.length;

  const handleAnalyze = async () => {
    if (!text.trim() || isAnalyzing) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeText(text);
      onAnalysisComplete(text, result);
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleHumanizeNow = async () => {
    if (!text.trim() || isHumanizing) return;
    setIsHumanizing(true);
    try {
      const result = await humanizeText(text, Tone.PROFESSIONAL);
      onHumanizeComplete(result);
    } catch (error) {
      console.error('Humanization failed:', error);
    } finally {
      setIsHumanizing(false);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 h-full">
      {/* Editor Column */}
      <div className="lg:col-span-8 flex flex-col h-full gap-4">
        <div className="flex justify-between items-end px-1">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-text-main dark:text-white">Message Analyzer</h1>
            <p className="text-text-secondary text-sm mt-1">Paste your text to detect AI patterns and humanize content.</p>
          </div>
          <div className="hidden sm:flex">
            <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-800 dark:text-slate-200">
              Draft Mode
            </span>
          </div>
        </div>

        <div className="bg-surface-white dark:bg-[#202020] rounded-2xl shadow-soft flex flex-col flex-1 overflow-hidden border border-slate-100 dark:border-slate-800 relative group transition-shadow hover:shadow-lg">
          {/* Toolbar */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-50 dark:border-slate-800 bg-white dark:bg-[#202020]">
            <div className="flex gap-1">
              <button 
                onClick={() => setText('')}
                className="p-2 text-text-secondary hover:text-primary hover:bg-primary-light/50 rounded-lg transition-colors group/btn" 
                title="Clear Text"
              >
                <span className="material-symbols-outlined text-[20px] group-hover/btn:scale-110 transition-transform">delete</span>
              </button>
              <button 
                onClick={() => navigator.clipboard.writeText(text)}
                className="p-2 text-text-secondary hover:text-primary hover:bg-primary-light/50 rounded-lg transition-colors group/btn" 
                title="Copy Text"
              >
                <span className="material-symbols-outlined text-[20px] group-hover/btn:scale-110 transition-transform">content_copy</span>
              </button>
              <button 
                className="p-2 text-text-secondary hover:text-primary hover:bg-primary-light/50 rounded-lg transition-colors group/btn" 
                title="Paste Text"
                onClick={async () => {
                   const t = await navigator.clipboard.readText();
                   setText(t);
                }}
              >
                <span className="material-symbols-outlined text-[20px] group-hover/btn:scale-110 transition-transform">content_paste</span>
              </button>
            </div>
            <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">Plain Text</div>
          </div>

          {/* Text Area */}
          <div className="flex-1 relative">
            <textarea 
              className="w-full h-full resize-none border-none p-6 text-base md:text-lg leading-relaxed text-text-main dark:text-slate-200 placeholder:text-slate-300 dark:placeholder:text-slate-600 focus:ring-0 bg-transparent font-display custom-scroll"
              placeholder="Start typing or paste your content here to begin analysis..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>

          {/* Footer Status */}
          <div className="px-6 py-4 bg-slate-50 dark:bg-[#1f1f1f] border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <div className="flex gap-4 text-xs font-medium text-slate-400">
              <span>{wordCount} Words</span>
              <span>{charCount} Characters</span>
            </div>
            <button 
              onClick={handleAnalyze}
              disabled={isAnalyzing || !text.trim()}
              className="flex items-center justify-center bg-primary hover:bg-primary-dark disabled:opacity-50 text-white px-6 py-2.5 rounded-lg text-sm font-bold shadow-glow hover:shadow-lg transition-all transform active:scale-95 gap-2"
            >
              <span className={`material-symbols-outlined text-[20px] ${isAnalyzing ? 'animate-spin' : ''}`}>
                {isAnalyzing ? 'sync' : 'search_check'}
              </span>
              {isAnalyzing ? 'Analyzing...' : 'Analyze Text'}
            </button>
          </div>
        </div>
      </div>

      {/* Results Report Column */}
      <div className="lg:col-span-4 flex flex-col h-full gap-4">
        <div className="flex items-end px-1 h-[60px]">
          <h2 className="text-xl font-bold tracking-tight text-text-main dark:text-white">Analysis Report</h2>
        </div>

        <div className="bg-surface-white dark:bg-[#202020] rounded-2xl shadow-soft border border-slate-100 dark:border-slate-800 p-6 flex flex-col gap-6 h-full overflow-y-auto custom-scroll">
          {analysis ? (
            <>
              {/* Circular Gauge */}
              <div className="flex flex-col items-center justify-center py-4 relative">
                <div className="relative size-48">
                  <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle className="text-slate-100 dark:text-slate-700 stroke-current" cx="50" cy="50" fill="transparent" r="40" strokeWidth="8"></circle>
                    <circle 
                      className="text-primary stroke-current gauge-circle" 
                      cx="50" cy="50" fill="transparent" r="40" 
                      strokeWidth="8"
                      strokeDasharray="251"
                      strokeDashoffset={251 - (251 * analysis.humanPercentage) / 100}
                      strokeLinecap="round"
                    ></circle>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-5xl font-black text-text-main dark:text-white tracking-tighter">{analysis.humanPercentage}%</span>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Human</span>
                  </div>
                </div>
              </div>

              {/* Verdict Box */}
              <div className={`rounded-xl p-4 flex gap-3 items-start ${
                analysis.aiPercentage > 50 
                ? 'bg-amber-50 border-amber-100 dark:bg-amber-900/20 dark:border-amber-800/30' 
                : 'bg-green-50 border-green-100 dark:bg-green-900/20 dark:border-green-800/30'
              }`}>
                <div className={`p-1.5 rounded-md shrink-0 ${
                  analysis.aiPercentage > 50 ? 'bg-amber-100 text-amber-600' : 'bg-green-100 text-green-600'
                }`}>
                  <span className="material-symbols-outlined text-[20px]">{analysis.aiPercentage > 50 ? 'warning' : 'verified_user'}</span>
                </div>
                <div>
                  <h3 className={`text-sm font-bold ${analysis.aiPercentage > 50 ? 'text-amber-900 dark:text-amber-100' : 'text-green-900 dark:text-green-100'}`}>
                    {analysis.aiPercentage > 50 ? 'AI Patterns Detected' : 'Content Safe'}
                  </h3>
                  <p className={`text-xs mt-1 leading-relaxed ${analysis.aiPercentage > 50 ? 'text-amber-700/80 dark:text-amber-200/70' : 'text-green-700/80 dark:text-green-200/70'}`}>
                    {analysis.verdict}
                  </p>
                </div>
              </div>

              {/* Action Button */}
              <button 
                onClick={handleHumanizeNow}
                disabled={isHumanizing}
                className="w-full bg-primary hover:bg-primary-dark text-white p-4 rounded-xl shadow-glow hover:shadow-lg transition-all group relative overflow-hidden flex items-center justify-center gap-2"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                <span className={`material-symbols-outlined ${isHumanizing ? 'animate-spin' : ''}`}>
                  {isHumanizing ? 'sync' : 'auto_fix_high'}
                </span>
                <span className="font-bold text-lg">{isHumanizing ? 'Humanizing...' : 'Humanize Now'}</span>
              </button>

              <div className="w-full h-px bg-slate-100 dark:bg-slate-800 my-2"></div>

              {/* Detailed Metrics */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Key Insights</h4>
                <MetricRow label="Perplexity" value={analysis.perplexity} level={analysis.perplexity === 'Low' ? 30 : analysis.perplexity === 'Medium' ? 60 : 90} />
                <MetricRow label="Burstiness" value={analysis.burstiness} level={analysis.burstiness === 'Very Low' ? 15 : 60} colorClass={analysis.burstiness === 'Very Low' ? 'bg-red-400' : 'bg-primary'} />
                <MetricRow label="Readability" value={analysis.readability} level={analysis.readability === 'Excellent' ? 100 : 85} colorClass="bg-primary" />
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-8 opacity-40">
              <span className="material-symbols-outlined text-6xl mb-4">insights</span>
              <p className="text-sm font-medium">Ready to analyze your text. Enter your message on the left to begin.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const MetricRow: React.FC<{ label: string; value: string; level: number; colorClass?: string }> = ({ label, value, level, colorClass = 'bg-slate-400' }) => (
  <div className="group">
    <div className="flex justify-between items-center mb-1">
      <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{label}</span>
      <span className="text-xs font-bold bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded text-slate-600 dark:text-slate-300">{value}</span>
    </div>
    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
      <div className={`h-full ${colorClass} transition-all duration-1000`} style={{ width: `${level}%` }}></div>
    </div>
  </div>
);

export default Analyzer;
