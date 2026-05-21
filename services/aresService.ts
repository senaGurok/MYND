
import { AresState, AresTask, AresNote, AresMetrics, StarredMessage, AresHabit, BrainDumpItem, DopamineActivity, FocusSession, JournalEntry } from '../types/ares';
import { storageService } from './storageService';

const DEFAULT_HABITS: AresHabit[] = [
    { id: 'h1', label: 'Sabah Protokolü', completed: false, streak: 0, lastUpdated: 0, category: 'health' },
    { id: 'h2', label: 'Derin İş (4 Saat)', completed: false, streak: 0, lastUpdated: 0, category: 'wealth' },
    { id: 'h3', label: 'Antrenman', completed: false, streak: 0, lastUpdated: 0, category: 'health' },
    { id: 'h4', label: 'Okuma / Öğrenme', completed: false, streak: 0, lastUpdated: 0, category: 'wisdom' },
    { id: 'h5', label: 'Finansal Kontrol', completed: false, streak: 0, lastUpdated: 0, category: 'wealth' }
];

const DEFAULT_DOPAMINE_MENU: DopamineActivity[] = [
    { id: 'd1', label: 'Soğuk Duş', cost: 'med', type: 'quick' },
    { id: 'd2', label: 'Yürüyüş (15dk)', cost: 'low', type: 'quick' },
    { id: 'd3', label: 'Müzik + Dans', cost: 'low', type: 'quick' },
    { id: 'd4', label: 'Kodlama (Side Project)', cost: 'high', type: 'deep' },
    { id: 'd5', label: 'Oyun (1 Maç)', cost: 'med', type: 'quick' },
    { id: 'd6', label: 'Kitap Okuma', cost: 'med', type: 'deep' }
];

const DEFAULT_STATE: AresState = {
    tasks: [],
    notes: [],
    journal: [],
    starred: [],
    metrics: { energy: 70, focus: 50, stress: 30, mood: 60, finance: 50, health: 60, social: 40 },
    habits: DEFAULT_HABITS,
    brainDump: [],
    dopamineMenu: DEFAULT_DOPAMINE_MENU,
    focusHistory: [],
    totalXP: 0,
    currentLevel: 1
};

export const aresService = {
    getState: (): AresState => {
        try {
            const raw = storageService.getAresState();
            if (!raw) return DEFAULT_STATE;
            
            // Schema migration safety
            if (!raw.starred) raw.starred = [];
            if (!raw.tasks) raw.tasks = [];
            if (!raw.notes) raw.notes = [];
            if (!raw.journal) raw.journal = [];
            if (!raw.metrics) raw.metrics = DEFAULT_STATE.metrics;
            if (!raw.habits || raw.habits.length === 0) raw.habits = DEFAULT_HABITS;
            if (!raw.brainDump) raw.brainDump = [];
            if (!raw.dopamineMenu) raw.dopamineMenu = DEFAULT_DOPAMINE_MENU;
            if (!raw.focusHistory) raw.focusHistory = [];
            if (!raw.totalXP) raw.totalXP = 0;
            if (!raw.currentLevel) raw.currentLevel = 1;
            
            // Daily Habit Reset Check
            const now = Date.now();
            const today = new Date(now).setHours(0,0,0,0);
            
            let habitsUpdated = false;
            raw.habits = raw.habits.map((h: AresHabit) => {
                const lastDate = new Date(h.lastUpdated).setHours(0,0,0,0);
                if (lastDate < today) {
                    habitsUpdated = true;
                    // Reset completed status but keep streak if it was yesterday
                    // If more than 1 day passed, reset streak? For now, simplistic approach.
                    return { ...h, completed: false };
                }
                return h;
            });

            // Clean up task structure if migrating from old version
            raw.tasks = raw.tasks.map((t: any) => ({
                ...t,
                totalMinutesSpent: t.totalMinutesSpent || 0,
                sessionIds: t.sessionIds || []
            }));

            return raw;
        } catch (e) {
            console.error("Ares DB Corrupt", e);
            return DEFAULT_STATE;
        }
    },

    saveState: (state: AresState) => {
        storageService.saveAresState(state);
        window.dispatchEvent(new Event('ares-update'));
    },

    // --- JOURNAL ---
    addJournalEntry: (content: string, mood: JournalEntry['mood'], tags: string[]) => {
        const state = aresService.getState();
        const entry: JournalEntry = {
            id: Date.now().toString(),
            date: Date.now(),
            content,
            mood,
            tags
        };
        state.journal = [entry, ...state.journal];
        
        // Journaling gives XP
        state.totalXP += 20;
        aresService.saveState(state);
        return entry;
    },

    // --- BRAIN DUMP ---
    addBrainDump: (text: string) => {
        const state = aresService.getState();
        const item: BrainDumpItem = { id: Date.now().toString(), text, timestamp: Date.now() };
        state.brainDump = [item, ...state.brainDump];
        aresService.saveState(state);
    },

    deleteBrainDump: (id: string) => {
        const state = aresService.getState();
        state.brainDump = state.brainDump.filter(i => i.id !== id);
        aresService.saveState(state);
    },

    // --- TASKS ---
    addTask: (content: string, priority: 'low'|'med'|'high' = 'med', targetMinutes?: number, category?: string) => {
        const state = aresService.getState();
        const newTask: AresTask = {
            id: Date.now().toString(),
            content,
            priority,
            status: 'active',
            completed: false,
            timestamp: Date.now(),
            totalMinutesSpent: 0,
            targetMinutes,
            category,
            sessionIds: []
        };
        state.tasks = [newTask, ...state.tasks];
        aresService.saveState(state);
        return newTask;
    },

    toggleTaskCompletion: (id: string) => {
        const state = aresService.getState();
        state.tasks = state.tasks.map(t => {
            if (t.id === id) {
                const isNowCompleted = !t.completed;
                // Award XP for completion
                if (isNowCompleted) {
                    const priorityBonus = t.priority === 'high' ? 50 : t.priority === 'med' ? 30 : 10;
                    state.totalXP += priorityBonus;
                }
                return { ...t, completed: isNowCompleted, status: isNowCompleted ? 'done' : 'active' };
            }
            return t;
        });
        aresService.saveState(state);
    },

    deleteTask: (id: string) => {
        const state = aresService.getState();
        state.tasks = state.tasks.filter(t => t.id !== id);
        aresService.saveState(state);
    },

    // --- HABITS ---
    toggleHabit: (id: string) => {
        const state = aresService.getState();
        state.habits = state.habits.map(h => {
            if (h.id === id) {
                const isCompleting = !h.completed;
                // Streak Logic
                let newStreak = h.streak;
                if (isCompleting) {
                    newStreak += 1;
                    state.totalXP += 15; // Small daily win
                }
                
                return {
                    ...h,
                    completed: isCompleting,
                    streak: newStreak,
                    lastUpdated: Date.now()
                };
            }
            return h;
        });
        aresService.saveState(state);
    },

    // --- FOCUS & ANALYTICS ---
    logSession: (taskLabel: string, durationMinutes: number, mode: 'pomodoro' | 'stopwatch', notes?: string, taskId?: string) => {
        const state = aresService.getState();
        
        // XP Calculation: 10xp per minute + 50xp bonus if Pomodoro > 25m
        let earnedXP = Math.floor(durationMinutes * 10);
        if (mode === 'pomodoro' && durationMinutes >= 25) {
            earnedXP += 50; 
        }
        
        const newSession: FocusSession = {
            id: Date.now().toString(),
            taskLabel,
            taskId,
            durationMinutes,
            mode,
            timestamp: Date.now(),
            score: earnedXP,
            notes
        };

        state.focusHistory = [newSession, ...state.focusHistory]; // Keep all history for analytics
        state.totalXP += earnedXP;
        
        // Update Linked Task if exists
        if (taskId) {
            state.tasks = state.tasks.map(t => {
                if (t.id === taskId) {
                    return {
                        ...t,
                        totalMinutesSpent: (t.totalMinutesSpent || 0) + durationMinutes,
                        sessionIds: [...(t.sessionIds || []), newSession.id]
                    };
                }
                return t;
            });
        }
        
        // Level Up Logic (Simple curve)
        const oldLevel = state.currentLevel;
        const newLevel = Math.floor(Math.sqrt(state.totalXP / 500)) + 1;
        state.currentLevel = newLevel;

        aresService.saveState(state);
        return { xpGained: earnedXP, levelUp: newLevel > oldLevel, newLevel };
    },

    // --- VAULT ---
    toggleStar: (id: string, content: string) => {
        const state = aresService.getState();
        const exists = state.starred.find(s => s.id === id);
        if (exists) {
            state.starred = state.starred.filter(s => s.id !== id);
        } else {
            const newStar: StarredMessage = { id, content, timestamp: Date.now() };
            state.starred = [newStar, ...state.starred];
        }
        aresService.saveState(state);
    },

    // --- NOTES ---
    addNote: (title: string, content: string, category: 'intel' | 'observation' | 'strategy' | 'session_log' = 'strategy', taskId?: string) => {
        const state = aresService.getState();
        const newNote: AresNote = {
            id: Date.now().toString(),
            title,
            content,
            category,
            linkedTaskId: taskId,
            timestamp: Date.now()
        };
        state.notes = [newNote, ...state.notes];
        aresService.saveState(state);
    },

    deleteNote: (id: string) => {
        const state = aresService.getState();
        state.notes = state.notes.filter(n => n.id !== id);
        aresService.saveState(state);
    },

    // --- METRICS ---
    updateMetrics: (partialMetrics: Partial<AresMetrics>) => {
        const state = aresService.getState();
        if (!state.metrics) state.metrics = DEFAULT_STATE.metrics;
        state.metrics = { ...state.metrics, ...partialMetrics };
        aresService.saveState(state);
    }
};
