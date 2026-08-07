import React from 'react';
import { HistoryItem } from '../types';
import { X, Clock, Trash2, ArrowRight, BookOpen } from 'lucide-react';

interface HistoryListProps {
  isOpen: boolean;
  onClose: () => void;
  historyItems: HistoryItem[];
  onSelectHistory: (item: HistoryItem) => void;
  onDeleteHistory: (id: number) => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({
  isOpen,
  onClose,
  historyItems,
  onSelectHistory,
  onDeleteHistory
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm transition-opacity">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col p-6 animate-in slide-in-from-right duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-500" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Search & Simplification History</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Item List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {historyItems.length === 0 ? (
            <div className="py-16 text-center text-slate-400 text-sm">
              <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-40 text-slate-400" />
              <p>No saved simplifications yet.</p>
              <p className="text-xs text-slate-500 mt-1">Searched articles will automatically appear here.</p>
            </div>
          ) : (
            historyItems.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 hover:border-sky-400 dark:hover:border-sky-500 transition-all group"
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                    {item.title}
                  </h4>
                  <button
                    onClick={(e) => { e.stopPropagation(); onDeleteHistory(item.id); }}
                    className="text-slate-400 hover:text-rose-500 transition-colors p-1"
                    title="Delete History Item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
                  {item.original_summary}
                </p>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="capitalize font-semibold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950 px-2 py-0.5 rounded border border-sky-200 dark:border-sky-800">
                    {item.level} Level
                  </span>
                  
                  <button
                    onClick={() => { onSelectHistory(item); onClose(); }}
                    className="flex items-center gap-1 font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    <span>Reopen</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};
