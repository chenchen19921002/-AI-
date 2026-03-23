export type Stage = 'Proposal' | 'Analysis' | 'Review' | 'Design' | 'Testing' | 'None';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  stage?: Stage;
  steps?: {
    intent?: string;
    thinking?: string;
    decomposition?: string[];
    agent?: string;
  };
  references?: { title: string; url: string }[];
}

export interface ChatSession {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
  stage: Stage;
}

export interface RequirementDoc {
  id: string;
  title: string;
  content: string;
  status: 'Draft' | 'Reviewing' | 'Approved' | 'Rejected';
  updatedAt: Date;
}
