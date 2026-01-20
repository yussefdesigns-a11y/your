
import React, { useState } from 'react';
import { AnalysisResult, HumanizeResult, Tone } from '../types';
import { humanizeText } from '../services/geminiService';

interface ResultsProps {
  originalText: string;
  analysis: AnalysisResult;
  humanized: HumanizeResult;
  onReset: () => void;
}

const Results: React.FC<ResultsProps> = ({ originalText, analysis, humanized, onReset }) => {
  const [tone, setTone] = useState<Tone>(Tone.PROFESSIONAL);
  const [currentHumanized, setCurrentHumanized] = useState(humanized);
  const [isRegenerating, setIsRegenerating] = useState(false);

  const handleToneChange = async (newTone: Tone) => {
    setTone(newTone);
    setIsRegenerating(true);
    try {
      const result = await humanizeText(originalText, newTone);
      setCurrentHumanized(result);
    } catch (error) {
      console.error('Humanization failed:', error);
    } finally {
      setIsRegenerating(false);
    }
  };

  const highlightAI = (text: string, highlights: string[]) => {
    let highlighted = text;
    highlights.forEach(phrase => {
      const regex = new RegExp(`(${phrase})`, 'gi');
      highlighted = highlighted.replace(regex, '<span class="ai-highlight" title="AI Pattern Detected">$1</span>');
    });
    return { __html: highlighted };
  };

  return (
    <div className="max-w-[1600px] mx-auto p-4 md:p-8 flex flex-col xl:flex-row gap-6 h-full overflow-y-auto">
      {/* Left Content Area */}
      <div className="flex-1 flex flex-col gap-6 min-w-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-500">Analysis Result</span>
              <span className="text-xs text-slate-400">• High accuracy detection</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900 dark:text-white">Detection Comparison</h2>
          </div>

          {/* Tone Selector */}
          <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-lg flex items-center">
            {Object.values(Tone).map((t) => (
              <label key={t} className="cursor-pointer relative px-4 py-1.5 rounded-md transition-all">
                <input 
                  type="radio" 
                  name="tone" 
                  value={t} 
                  checked={tone === t}
                  onChange={() => handleToneChange(t)}
                  className="peer sr-only"
                />
                <span className={`text-sm font-medium relative z-10 flex items-center gap-1 ${tone === t ? 'text-primary' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                  {tone === t && <span className="material-symbols-outlined text-[14px]">check</span>}
                </span>
                <div className="absolute inset-0 bg-white dark:bg-surface-dark shadow-sm rounded-md opacity-0 peer-checked:opacity-100 transition-opacity z-0 scale-95 peer-checked:scale-100"></div>
              </label>
            ))}
          </div>
        </div>

        {/* Comparison Split Pane */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-[500px]">
          {/* Left: Original AI Input */}
          <div className="flex flex-col bg-white dark:bg-surface-dark rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/20">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-slate-400 text-lg">smart_toy</span>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Original Input</span>
              </div>
              <span className={`px-2 py-1 text-xs font-bold rounded uppercase tracking-wide ${
                analysis.aiPercentage > 50 ? 'bg-red-50 text-red-600 dark:bg-red-900/20' : 'bg-green-50 text-green-600 dark:bg-green-900/20'
              }`}>
                {analysis.aiPercentage > 50 ? 'AI Detected' : 'Likely Human'}
              </span>
            </div>
            <div className="p-6 text-base leading-relaxed text-slate-600 dark:text-slate-300 custom-scroll overflow-y-auto flex-1 h-full">
               <div dangerouslySetInnerHTML={highlightAI(originalText, analysis.highlights)} />
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/50 px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs text-slate-400">
              <span>{originalText.split(/\s+/).length} Words</span>
              <span>Pattern: Linguistic Profiling</span>
            </div>
          </div>

          {/* Right: Humanized Output */}
          <div className="flex flex-col bg-white dark:bg-surface-dark rounded-2xl border border-primary/30 shadow-lg shadow-primary/5 overflow-hidden relative">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-teal-400"></div>
            <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-lg">face</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">Humanized Output</span>
              </div>
              <div className="flex gap-1">
                <button className="p-1.5 text-slate-400 hover:text-primary transition-colors rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Edit">
                  <span className="material-symbols-outlined text-lg">edit</span>
                </button>
                <button 
                  className={`p-1.5 text-slate-400 hover:text-primary transition-colors rounded hover:bg-slate-100 dark:hover:bg-slate-800 ${isRegenerating ? 'animate-spin' : ''}`} 
                  title="Regenerate"
                  onClick={() => handleToneChange(tone)}
                >
                  <span className="material-symbols-outlined text-lg">refresh</span>
                </button>
              </div>
            </div>
            <div className="relative flex-1">
              {isRegenerating && (
                <div className="absolute inset-0 bg-white/50 dark:bg-surface-dark/50 backdrop-blur-[2px] z-10 flex items-center justify-center">
                  <span className="material-symbols-outlined animate-spin text-primary text-4xl">sync</span>
                </div>
              )}
              <textarea 
                className="w-full h-full p-6 text-base leading-relaxed text-slate-800 dark:text-slate-100 bg-transparent border-0 focus:ring-0 resize-none custom-scroll font-medium" 
                spellCheck="false"
                value={currentHumanized.humanizedText}
                onChange={(e) => setCurrentHumanized({...currentHumanized, humanizedText: e.target.value})}
              />
            </div>
            
            {/* Floating Action Bar */}
            <div className="absolute bottom-6 right-6 flex gap-3">
              <button 
                onClick={onReset}
                className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-md hover:bg-slate-50 dark:hover:bg-slate-700 transition-all text-sm font-medium text-slate-700 dark:text-slate-200 group"
              >
                <span className="material-symbols-outlined text-lg group-hover:rotate-180 transition-transform duration-500">tune</span>
                Analyze New
              </button>
              <button 
                onClick={() => navigator.clipboard.writeText(currentHumanized.humanizedText)}
                className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-lg shadow-lg shadow-primary/30 hover:bg-primary/90 transition-all transform hover:-translate-y-0.5 text-sm font-bold"
              >
                <span className="material-symbols-outlined text-lg">content_copy</span>
                Copy Text
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar */}
      <aside className="w-full xl:w-[360px] flex flex-col gap-6 shrink-0">
        <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <span className="material-symbols-outlined text-[100px]">verified</span>
          </div>
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-6">Humanization Score</h3>
          <div className="flex items-center gap-6">
            <div className="relative size-24 shrink-0">
              <svg className="size-full rotate-[-90deg]" viewBox="0 0 36 36">
                <path className="text-slate-100 dark:text-slate-800" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3.5"></path>
                <path className="text-primary" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeDasharray={`${currentHumanized.score}, 100`} strokeLinecap="round" strokeWidth="3.5"></path>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-3xl font-black text-slate-900 dark:text-white">{currentHumanized.score}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase">/100</span>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-lg font-bold text-slate-900 dark:text-white">Excellent</p>
              <p className="text-sm text-slate-500 leading-snug">Text is now optimized for human readability and flow.</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex-1">
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center justify-between">
            Improvements Made
            <span className="bg-primary/10 text-primary text-[10px] px-2 py-0.5 rounded-full">{currentHumanized.improvements.length} Changes</span>
          </h3>
          <div className="flex flex-col gap-4">
            {currentHumanized.improvements.map((imp, idx) => (
              <div key={idx} className="flex gap-3 items-start p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group cursor-default">
                <div className="mt-0.5 bg-teal-100 dark:bg-teal-900/30 text-primary rounded-full p-1 shrink-0">
                  <span className="material-symbols-outlined text-sm block">{imp.icon}</span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">{imp.title}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{imp.description}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
            <button className="w-full py-2.5 text-xs font-bold text-slate-500 hover:text-primary dark:text-slate-400 dark:hover:text-primary border border-dashed border-slate-300 dark:border-slate-700 rounded-lg hover:border-primary transition-all flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-sm">add_chart</span>
              View Detailed Report
            </button>
          </div>
        </div>

        <div className="bg-gradient-to-br from-primary to-teal-800 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 bg-white/10 rounded-full size-24 blur-xl"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-yellow-300">lightbulb</span>
              <span className="text-xs font-bold uppercase tracking-wide opacity-80">Pro Tip</span>
            </div>
            <p className="text-sm leading-snug font-medium opacity-90">Trying to bypass a specific detector? Adjust the "Perplexity" slider in Settings for granular control.</p>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default Results;
