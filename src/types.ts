export type ProjectType = 'client' | 'personal';

export type ProjectStatus = 'active' | 'on-hold' | 'completed';

export interface Project {
  id: string;
  title: string;
  type: ProjectType;
  status: ProjectStatus;
  lastWorked?: Date;
  createdAt: Date;
  deadline?: Date;
  description?: string;
  contextNotes?: string;
  clientName?: string;
  estimatedHours?: number;
  urgencyLevel: 'low' | 'medium' | 'high';
}

export interface TimeEntry {
  id: string;
  projectId: string;
  date: Date;
  notes?: string;
}