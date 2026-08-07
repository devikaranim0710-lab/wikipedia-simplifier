import React, { useState } from 'react';
import { ExternalLink, BookOpen, ChevronDown, ChevronUp, FileText } from 'lucide-react';
import { WikipediaArticle } from '../types';

interface ArticleViewerProps {
  article: WikipediaArticle;
}

export const ArticleViewer: React.FC<ArticleViewerProps> = ({ article }) => {
  const [showFullOriginal, setShowFullOriginal] = useState(false);

  return (
    <div className="glass-panel rounded-2xl p-6 mb-6 shadow-md border border-slate-200 dark:border-slate-800 transition-colors">
      <div className="flex flex-col md:flex-row gap-6 items-start">
        
        {/* Optional Thumbnail Image */}
        {article.thumbnail_url && (
          <div className="w-full md:w-48 h-36 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 flex-shrink-0 border border-slate-200 dark:border-slate-700 shadow-sm">
            <img
              src={article.thumbnail_url}
              alt={article.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Title & Original Content Overview */}
        <div className="flex-1">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {article.title}
            </h2>

            {/* Link to canonical Wikipedia page */}
            <a
              href={article.wiki_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              <span>View Wikipedia</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mb-3">
            <span className="flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-sky-500" /> Original Length: {article.word_count || 'N/A'} words
            </span>
          </div>

          {/* Original Abstract Preview */}
          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-3">
            {article.summary}
          </p>

          {/* Expandable full raw content */}
          <button
            onClick={() => setShowFullOriginal(!showFullOriginal)}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{showFullOriginal ? 'Hide Original Full Text' : 'View Original Raw Text Excerpt'}</span>
            {showFullOriginal ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showFullOriginal && (
            <div className="mt-3 p-4 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-xs font-mono max-h-60 overflow-y-auto leading-relaxed border border-slate-200 dark:border-slate-800">
              {article.full_content}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
