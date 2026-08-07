import React from 'react';
import { KeyPoints as KeyPointsType } from '../types';
import { CheckCircle, Users, Calendar, MapPin, Sparkles } from 'lucide-react';

interface KeyPointsProps {
  keyPoints: KeyPointsType | undefined;
  isLoading: boolean;
}

export const KeyPoints: React.FC<KeyPointsProps> = ({ keyPoints, isLoading }) => {
  if (isLoading) {
    return (
      <div className="glass-panel rounded-2xl p-6 mb-6 shadow-md border border-slate-200 dark:border-slate-800 animate-pulse">
        <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-4"></div>
        <div className="space-y-3">
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/3"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (!keyPoints) return null;

  const facts = keyPoints.facts || [];
  const people = keyPoints.people || [];
  const dates = keyPoints.dates || [];
  const locations = keyPoints.locations || [];

  return (
    <div className="glass-panel rounded-2xl p-6 mb-6 shadow-md border border-slate-200 dark:border-slate-800">
      
      <div className="mb-6">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          Extracted Key Points & Entity Highlights
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Core breakdown of essential facts, important historical figures, milestone dates, and key locations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Core Breakthrough Facts */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-3 text-slate-900 dark:text-white font-bold text-sm">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            <span>Core Breakthrough Facts ({facts.length})</span>
          </div>
          {facts.length > 0 ? (
            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
              {facts.map((fact, idx) => (
                <li key={idx} className="flex items-start gap-2 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0"></span>
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-400">No key facts extracted.</p>
          )}
        </div>

        {/* Key People & Entities */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-3 text-slate-900 dark:text-white font-bold text-sm">
            <Users className="w-4 h-4 text-sky-500" />
            <span>Key People & Key Figures ({people.length})</span>
          </div>
          {people.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {people.map((person, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-lg bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800 text-xs font-semibold"
                >
                  {person}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">No specific historical figures identified.</p>
          )}
        </div>

        {/* Milestone Dates & Timelines */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-3 text-slate-900 dark:text-white font-bold text-sm">
            <Calendar className="w-4 h-4 text-purple-500" />
            <span>Milestone Dates & Timeline ({dates.length})</span>
          </div>
          {dates.length > 0 ? (
            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
              {dates.map((date, idx) => (
                <li key={idx} className="flex items-start gap-2 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5 flex-shrink-0"></span>
                  <span>{date}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-400">No specific milestone dates found.</p>
          )}
        </div>

        {/* Locations & Geography */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-3 text-slate-900 dark:text-white font-bold text-sm">
            <MapPin className="w-4 h-4 text-rose-500" />
            <span>Key Locations ({locations.length})</span>
          </div>
          {locations.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {locations.map((loc, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-semibold"
                >
                  {loc}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">No primary geographic locations specified.</p>
          )}
        </div>

      </div>
    </div>
  );
};
