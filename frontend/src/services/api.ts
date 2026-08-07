import axios from 'axios';
import { SearchResult, WikipediaArticle, SimplificationResult, ReadingLevel, HistoryItem } from '../types';

// Define API_BASE at the top level so all functions can access it
const API_BASE = import.meta.env.VITE_API_URL 
  ? `${import.meta.env.VITE_API_URL}/api` 
  : '/api';

export const api = {
  // Search Wikipedia topics
  searchWikipedia: async (query: string): Promise<SearchResult[]> => {
    const res = await axios.get(`${API_BASE}/search`, { params: { query } });
    return res.data.results || [];
  },

  // Fetch Wikipedia article content
  fetchArticle: async (queryOrUrl: string): Promise<WikipediaArticle> => {
    const res = await axios.post(`${API_BASE}/article/fetch`, { query_or_url: queryOrUrl });
    return res.data;
  },

  // Simplify Article for target level
  simplifyArticle: async (article: WikipediaArticle, level: ReadingLevel): Promise<SimplificationResult> => {
    const res = await axios.post(`${API_BASE}/article/simplify`, {
      title: article.title,
      wiki_url: article.wiki_url,
      summary: article.summary,
      full_content: article.full_content,
      thumbnail_url: article.thumbnail_url || "",
      level
    });
    return res.data;
  },

  // Ask question about active article
  askQuestion: async (title: string, fullContent: string, summary: string, question: string): Promise<string> => {
    const res = await axios.post(`${API_BASE}/article/qa`, {
      title,
      full_content: fullContent,
      simplified_summary: summary,
      question
    });
    return res.data.answer;
  },

  // Download PDF summary report
  downloadPDF: async (title: string, level: string, summary: string, keyPoints: any, wikiUrl: string) => {
    const res = await axios.post(
      `${API_BASE}/export/pdf`,
      { title, level, simplified_summary: summary, key_points: keyPoints, wiki_url: wikiUrl },
      { responseType: 'blob' }
    );
    
    const blob = new Blob([res.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeName = title.replace(/[^a-zA-Z0-9]/g, '_');
    link.setAttribute('download', `Wikipedia_Simplified_${safeName}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  // History CRUD
  getHistory: async (): Promise<HistoryItem[]> => {
    const res = await axios.get(`${API_BASE}/history`);
    return res.data.history || [];
  },

  deleteHistoryItem: async (id: number): Promise<void> => {
    await axios.delete(`${API_BASE}/history/${id}`);
  }
};