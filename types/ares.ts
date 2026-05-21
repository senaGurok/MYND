
export interface AresTask {
  id: string;
  content: string;
  priority: 'low' | 'med' | 'high';
  status: 'pending' | 'active' | 'done' | 'failed';
  completed: boolean; 
  dueDate?: number;
  timestamp: number;
  
  // New Analytics Fields
  category?: string; // 'code', 'writing', etc.
  totalMinutesSpent: number;
  targetMinutes?: number; // Estimated goal
  sessionIds: string[]; // Link to history
}

export interface AresNote {
  id: string;
  title: string;
  content: string;
  category: 'intel' | 'observation' | 'strategy' | 'session_log';
  linkedTaskId?: string; // Link to specific task
  timestamp: number;
}

export interface StarredMessage {
  id: string;
  content: string;
  timestamp: number;
  tags?: string[];
}

export interface JournalEntry {
    id: string;
    date: number;
    content: string;
    mood: 'great' | 'good' | 'neutral' | 'bad' | 'terrible';
    tags: string[];
    aiReflection?: string;
}

export interface AresMetrics {
  // Core Attributes
  energy: number; // 0-100
  focus: number; // 0-100
  stress: number; // 0-100
  mood: number; // 0-100
  
  // Life Attributes
  finance: number; // 0-100 (Symbolic perception of financial control)
  health: number; // 0-100
  social: number; // 0-100
}

export interface AresHabit {
    id: string;
    label: string;
    completed: boolean;
    streak: number;
    lastUpdated: number;
    category?: 'health' | 'wealth' | 'wisdom';
}

export interface BrainDumpItem {
    id: string;
    text: string;
    timestamp: number;
}

export interface DopamineActivity {
    id: string;
    label: string;
    cost: 'low' | 'med' | 'high'; 
    type: 'quick' | 'deep'; 
}

export interface FocusSession {
    id: string;
    taskId?: string; // Linked Task
    taskLabel: string;
    durationMinutes: number;
    mode: 'pomodoro' | 'stopwatch';
    timestamp: number;
    score: number; 
    notes?: string; // Session specific notes
}

export interface AresState {
  tasks: AresTask[];
  notes: AresNote[];
  journal: JournalEntry[]; // NEW
  starred: StarredMessage[];
  metrics: AresMetrics;
  habits: AresHabit[];
  brainDump: BrainDumpItem[];
  dopamineMenu: DopamineActivity[];
  focusHistory: FocusSession[];
  totalXP: number;
  currentLevel: number;
}
