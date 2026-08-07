import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { SearchBar } from './components/SearchBar';
import { ArticleViewer } from './components/ArticleViewer';
import { Simplifier } from './components/Simplifier';
import { KeyPoints } from './components/KeyPoints';
import { ChatQA } from './components/ChatQA';
import { HistoryList } from './components/HistoryList';

import { WikipediaArticle, SimplificationResult, ReadingLevel, HistoryItem } from './types';
import { api } from './services/api';
import { Sparkles, AlertCircle } from 'lucide-react';

export const App: React.FC = () => {
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('theme') === 'dark' ||
      (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  // Main state
  const [currentArticle, setCurrentArticle] = useState<WikipediaArticle | null>(null);
  const [currentLevel, setCurrentLevel] = useState<ReadingLevel>('student');
  const [simplification, setSimplification] = useState<SimplificationResult | null>(null);
  
  const [isLoadingArticle, setIsLoadingArticle] = useState<boolean>(false);
  const [isLoadingSimplification, setIsLoadingSimplification] = useState<boolean>(false);
  const [isExportingPDF, setIsExportingPDF] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // History state
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);

  // Apply dark mode class to html element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Load history on mount
  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const items = await api.getHistory();
      setHistoryItems(items);
    } catch (err) {
      console.error('Failed to load history:', err);
    }
  };

  // Perform Article Fetch & Default Simplification
  const handleSearch = async (queryOrUrl: string) => {
    setErrorMsg(null);
    setIsLoadingArticle(true);
    setSimplification(null);

    try {
      // 1. Fetch Wikipedia article data
      const article = await api.fetchArticle(queryOrUrl);
      setCurrentArticle(article);
      setIsLoadingArticle(false);

      // 2. Automatically simplify for default active level
      await runSimplification(article, currentLevel);
      await loadHistory();
    } catch (err: any) {
      console.error('Search error:', err);
      setIsLoadingArticle(false);
      setErrorMsg(err.response?.data?.detail || 'Could not find or fetch Wikipedia article. Please check the topic name or URL.');
    }
  };

  // Run simplification for a target reading level
  const runSimplification = async (article: WikipediaArticle, level: ReadingLevel) => {
    setIsLoadingSimplification(true);
    try {
      const result = await api.simplifyArticle(article, level);
      setSimplification(result);
    } catch (err) {
      console.error('Simplification error:', err);
      setErrorMsg('Failed to simplify article text. Please try again.');
    } finally {
      setIsLoadingSimplification(false);
    }
  };

  // Switch level for active article
  const handleLevelChange = (level: ReadingLevel) => {
    setCurrentLevel(level);
    if (currentArticle) {
      runSimplification(currentArticle, level);
    }
  };

  // Export PDF Report
  const handleExportPDF = async () => {
    if (!currentArticle || !simplification) return;
    setIsExportingPDF(true);
    try {
      await api.downloadPDF(
        currentArticle.title,
        simplification.level,
        simplification.simplified_summary,
        simplification.key_points,
        currentArticle.wiki_url
      );
    } catch (err) {
      console.error('PDF Export error:', err);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsExportingPDF(false);
    }
  };

  // Reopen item from History
  const handleSelectHistoryItem = (item: HistoryItem) => {
    setCurrentArticle({
      title: item.title,
      wiki_url: item.wiki_url,
      summary: item.original_summary,
      full_content: item.simplified_summary, // or original
      thumbnail_url: item.thumbnail_url
    });
    setCurrentLevel(item.level);
    setSimplification({
      id: item.id,
      title: item.title,
      wiki_url: item.wiki_url,
      level: item.level,
      simplified_summary: item.simplified_summary,
      key_points: item.key_points
    });
  };

  const handleDeleteHistory = async (id: number) => {
    try {
      await api.deleteHistoryItem(id);
      await loadHistory();
    } catch (err) {
      console.error('Error deleting history item:', err);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      
      {/* Navigation Bar */}
      <Navbar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onOpenHistory={() => setIsHistoryOpen(true)}
        historyCount={historyItems.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Search Bar Container */}
        <SearchBar onSearch={handleSearch} isLoading={isLoadingArticle} />

        {/* Error Alert Toast */}
        {errorMsg && (
          <div className="max-w-4xl mx-auto mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Hero Welcome Banner if no article selected */}
        {!currentArticle && !isLoadingArticle && (
          <div className="max-w-3xl mx-auto py-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white mx-auto mb-4 shadow-xl shadow-sky-500/20">
              <Sparkles className="w-8 h-8 animate-bounce" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-3">
              Simplify Any Wikipedia Topic with AI
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-base max-w-xl mx-auto mb-8 leading-relaxed">
              Enter any topic or paste a Wikipedia URL above to get easy-to-understand explanations for 
              <strong> Beginner</strong>, <strong>Student</strong>, or <strong>Advanced</strong> reading levels.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
              <div className="p-4 rounded-xl glass-panel border border-slate-200 dark:border-slate-800">
                <div className="font-bold text-sky-600 dark:text-sky-400 mb-1">🎯 3 Reading Levels</div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Tailored explanations for kids (ages 5-10), high school students, or researchers.</p>
              </div>
              <div className="p-4 rounded-xl glass-panel border border-slate-200 dark:border-slate-800">
                <div className="font-bold text-indigo-600 dark:text-indigo-400 mb-1">💡 Key Entity Highlights</div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Automatically extracts breakthrough facts, historical figures, dates, and locations.</p>
              </div>
              <div className="p-4 rounded-xl glass-panel border border-slate-200 dark:border-slate-800">
                <div className="font-bold text-emerald-600 dark:text-emerald-400 mb-1">💬 Grounded AI Q&A</div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Ask questions and get answers strictly grounded in the Wikipedia article content.</p>
              </div>
            </div>
          </div>
        )}

        {/* Render Article & Simplification Dashboard */}
        {currentArticle && (
          <div className="animate-in fade-in duration-300">
            {/* Article Overview */}
            <ArticleViewer article={currentArticle} />

            {/* Simplification Controls & Text */}
            <Simplifier
              currentLevel={currentLevel}
              onLevelChange={handleLevelChange}
              simplification={simplification}
              isLoading={isLoadingSimplification}
              onExportPDF={handleExportPDF}
              isExportingPDF={isExportingPDF}
            />

            {/* Extracted Key Points */}
            <KeyPoints
              keyPoints={simplification?.key_points}
              isLoading={isLoadingSimplification}
            />

            {/* Grounded AI Q&A Chat */}
            <ChatQA
              article={currentArticle}
              simplifiedSummary={simplification?.simplified_summary || ''}
            />
          </div>
        )}

      </main>

      {/* History Drawer */}
      <HistoryList
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        historyItems={historyItems}
        onSelectHistory={handleSelectHistoryItem}
        onDeleteHistory={handleDeleteHistory}
      />

      {/* Footer */}
      <footer className="py-6 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
        <p>Wikipedia Simplifier AI • Built with React, TypeScript, FastAPI & OpenAI</p>
      </footer>

    </div>
  );
};

export default App;
