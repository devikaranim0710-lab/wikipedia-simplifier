import React, { useState } from 'react';
import { ReadingLevel, SimplificationResult } from '../types';
import { Baby, GraduationCap, Microscope, Copy, Check, Download, Loader2, Sparkles } from 'lucide-react';

interface SimplifierProps {
  currentLevel: ReadingLevel;
  onLevelChange: (level: ReadingLevel) => void;
  simplification: SimplificationResult | null;
  isLoading: boolean;
  onExportPDF: () => void;
  isExportingPDF: boolean;
}

export const Simplifier: React.FC<SimplifierProps> = ({
  currentLevel,
  onLevelChange,
  simplification,
  isLoading,
  onExportPDF,
  isExportingPDF
}) => {
  const [copied, setCopied] = useState(false);

  const levels: { id: ReadingLevel; label: string; icon: any; description: string; badgeColor: string }[] = [
    {
      id: 'beginner',
      label: 'Beginner (Ages 5-10)',
      icon: Baby,
      description: 'Simple analogies, basic words, and fun explanations.',
      badgeColor: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300'
    },
    {
      id: 'student',
      label: 'Student (High School)',
      icon: GraduationCap,
      description: 'Clear educational breakdown with core concepts.',
      badgeColor: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300 border-sky-300'
    },
    {
      id: 'advanced',
      label: 'Advanced (Technical)',
      icon: Microscope,
      description: 'Executive & technical analysis preserving precision.',
      badgeColor: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 border-purple-300'
    }
  ];

  const handleCopy = () => {
    if (simplification?.simplified_summary) {
      navigator.clipboard.writeText(simplification.simplified_summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-6 mb-6 shadow-lg border border-slate-200 dark:border-slate-800">
      
      {/* Header & Reading Level Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-500" />
            AI Simplification Engine
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select a target reading complexity level to transform the article text.
          </p>
        </div>

        {/* Action Buttons: Export PDF & Copy */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            disabled={!simplification || isLoading}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-colors disabled:opacity-50"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy Summary'}</span>
          </button>

          <button
            onClick={onExportPDF}
            disabled={!simplification || isLoading || isExportingPDF}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 transition-all disabled:opacity-50"
          >
            {isExportingPDF ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Level Selector Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
        {levels.map((lvl) => {
          const Icon = lvl.icon;
          const isSelected = currentLevel === lvl.id;
          return (
            <button
              key={lvl.id}
              onClick={() => onLevelChange(lvl.id)}
              className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between ${
                isSelected
                  ? 'bg-sky-500/10 border-sky-500 ring-2 ring-sky-500/20 shadow-md'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`p-2 rounded-lg ${isSelected ? 'bg-sky-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                  <Icon className="w-4 h-4" />
                </span>
                {isSelected && (
                  <span className="text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full bg-sky-500 text-white">
                    Active
                  </span>
                )}
              </div>
              <div>
                <div className="font-bold text-sm text-slate-900 dark:text-white">{lvl.label}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{lvl.description}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Simplified Content Display */}
      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center text-center">
          <Loader2 className="w-10 h-10 text-sky-500 animate-spin mb-3" />
          <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base">
            Simplifying Article for {currentLevel.toUpperCase()} level...
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
            Our AI engine is breaking down complex terminology and restructuring key takeaways.
          </p>
        </div>
      ) : simplification?.simplified_summary ? (
        <div className="prose dark:prose-invert max-w-none text-slate-800 dark:text-slate-200 text-sm leading-relaxed whitespace-pre-wrap p-5 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
          {simplification.simplified_summary}
        </div>
      ) : (
        <div className="py-12 text-center text-slate-400 text-sm">
          No simplification available yet. Search an article above to get started.
        </div>
      )}

    </div>
  );
};
