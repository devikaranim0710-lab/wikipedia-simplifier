export type ReadingLevel = 'beginner' | 'student' | 'advanced';

export interface SearchResult {
  title: string;
  snippet: string;
  url: string;
}

export interface WikipediaArticle {
  title: string;
  wiki_url: string;
  summary: string;
  full_content: string;
  thumbnail_url?: string;
  word_count?: number;
}

export interface KeyPoints {
  facts: string[];
  people: string[];
  dates: string[];
  locations: string[];
}

export interface SimplificationResult {
  id?: number;
  title: string;
  wiki_url: string;
  level: ReadingLevel;
  simplified_summary: string;
  key_points: KeyPoints;
  created_at?: string;
}

export interface HistoryItem {
  id: number;
  title: string;
  wiki_url: string;
  original_summary: string;
  thumbnail_url?: string;
  level: ReadingLevel;
  simplified_summary: string;
  key_points: KeyPoints;
  created_at: string;
}

export interface QAMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}
