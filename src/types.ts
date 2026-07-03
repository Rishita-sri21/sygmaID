export type CategoryType = 'Projects' | 'Skills' | 'Certifications' | 'Internships' | 'Achievements' | 'Academics';

export interface Connection {
  targetId: string;
  targetTitle: string;
  targetCategory: string;
  type: string;
  description: string;
}

export interface IdentityItem {
  id: string;
  title: string;
  category: CategoryType;
  organization: string;
  date: string;
  description: string;
  skills: string[];
  rawText: string;
  portfolioUrl?: string;
  connections: Connection[];
  createdAt: number;
}

export interface TimelineEvent {
  id: string;
  year: number;
  dateStr: string;
  title: string;
  category: CategoryType;
  organization: string;
  description: string;
  itemId: string;
}

export interface SearchResult {
  answer: string;
  matchedItemIds: string[];
  keyConnectionsHighlighted: { sourceTitle: string; targetTitle: string; reason: string }[];
}