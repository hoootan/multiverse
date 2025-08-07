export type ProjectType = 'client' | 'personal';

export type ProjectStatus = 'active' | 'on-hold' | 'completed';

export type PriorityLevel = 'low' | 'medium' | 'high' | 'critical';

export interface WorkSession {
  id: string;
  projectId: string;
  date: Date;
  hours?: number;
  notes?: string;
}

export interface Project {
  id: string;
  title: string;
  type: ProjectType;
  status: ProjectStatus;
  priority: PriorityLevel;
  lastWorked?: Date;
  createdAt: Date;
  deadline?: Date;
  description?: string;
  contextNotes?: string;
  clientName?: string;
  estimatedHours?: number;
  completedHours?: number;
  progress: number; // 0-100 percentage
  tags: string[];
  color?: string; // Custom project color
  urgencyLevel: 'low' | 'medium' | 'high';
  workSessions: WorkSession[];
  todayHours?: number; // Hours worked today
  sortOrder?: number; // For maintaining stable sort order
}

export interface TimeEntry {
  id: string;
  projectId: string;
  date: Date;
  notes?: string;
}