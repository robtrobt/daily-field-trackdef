export interface CrewMember {
  name: string;
  role: string;
}

export interface PhotoAttachment {
  id: string;
  name: string;
  dataUrl: string;
  timestamp: string;
}

export interface DailyLog {
  id: string;
  date: string;
  client: string;
  jobLocation: string;
  crewMembers: CrewMember[];
  tasksCompleted: string[];
  pendingItems: string[];
  photos: PhotoAttachment[];
  notes: string;
  synced: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GoogleConfig {
  apiKey: string;
  clientId: string;
  spreadsheetId: string;
  driveFolderId: string;
  isConfigured: boolean;
}

export type ViewMode = 'form' | 'dashboard' | 'settings' | 'detail';
