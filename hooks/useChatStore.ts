
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { ChatSession, Message } from '../types';
import { audioService } from '../services/audioService';
import { exportService } from '../services/exportService';
import { storageService } from '../services/storageService';

export const useChatStore = () => {
  // 1. INITIAL STATE
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
      return storageService.getSessions();
  });
  
  const [currentSessionId, setCurrentSessionId] = useState<string>(() => {
    return storageService.getCurrentSessionId() || '';
  });

  const isLoaded = useRef(false);

  // 2. LISTEN FOR SERVER UPDATES (Critical for Hostinger Sync)
  useEffect(() => {
      const handleServerRefresh = () => {
          console.log("[ChatStore] Server data received, hydrating state...");
          const freshSessions = storageService.getSessions();
          setSessions(freshSessions);
          
          // Eğer geçerli oturum yoksa veya silindiyse güncelle
          const freshId = storageService.getCurrentSessionId();
          if (freshId && (!currentSessionId || !freshSessions.find(s => s.id === currentSessionId))) {
              setCurrentSessionId(freshId);
          }
      };

      window.addEventListener('storage-data-refreshed', handleServerRefresh);
      isLoaded.current = true;

      return () => {
          window.removeEventListener('storage-data-refreshed', handleServerRefresh);
      };
  }, [currentSessionId]);

  // 3. PERSISTENCE EFFECT (Save changes to Storage)
  useEffect(() => {
      if (isLoaded.current) {
          storageService.saveSessions(sessions);
      }
  }, [sessions]);

  useEffect(() => {
      if (isLoaded.current) {
          storageService.saveCurrentSessionId(currentSessionId);
      }
  }, [currentSessionId]);

  const createNewSession = useCallback((isSelfDestruct: boolean = false) => {
    const newId = Date.now().toString();
    const newSession: ChatSession = {
        id: newId,
        title: isSelfDestruct ? 'SELF-DESTRUCT PROTOCOL' : 'New Operation',
        messages: [],
        createdAt: Date.now(),
        lastModified: Date.now(),
        isSelfDestruct
    };
    
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newId);
    return newId;
  }, []);

  const deleteSession = useCallback((id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (window.confirm("Purge this log?")) {
        setSessions(prev => {
            const next = prev.filter(s => s.id !== id);
            return next;
        });
        
        if (currentSessionId === id) {
            setSessions(prev => {
                const remaining = prev.filter(s => s.id !== id);
                if (remaining.length > 0) {
                    setCurrentSessionId(remaining[0].id);
                } else {
                    setCurrentSessionId('');
                }
                return remaining;
            });
        }
    }
  }, [currentSessionId]);

  const updateSessionMessages = useCallback((updater: (msgs: Message[]) => Message[]) => {
     setSessions(prev => {
        return prev.map(s => {
            if (s.id === currentSessionId) {
                const newMsgs = updater(s.messages);
                let title = s.title;
                if (s.messages.length === 0 && newMsgs.length > 0 && s.title.includes('New')) {
                    const firstTxt = newMsgs[0].text;
                    if(firstTxt) title = firstTxt.slice(0, 30) + (firstTxt.length > 30 ? '...' : '');
                }
                return { ...s, messages: newMsgs, title, lastModified: Date.now() };
            }
            return s;
        });
     });
  }, [currentSessionId]);

  const updateSessionById = useCallback((sessionId: string, updater: (msgs: Message[]) => Message[]) => {
      setSessions(prev => prev.map(s => {
          if (s.id === sessionId) {
              const newMsgs = updater(s.messages);
              return { ...s, messages: newMsgs, lastModified: Date.now() };
          }
          return s;
      }));
  }, []);

  // Safe access
  const currentSession = sessions.find(s => s.id === currentSessionId);

  const updateSessionTitle = (id: string, title: string) => {
      setSessions(prev => prev.map(s => s.id === id ? { ...s, title } : s));
  };

  const moveSessionToFolder = (sessionId: string, folderId: string | undefined) => {
      setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, folderId } : s));
  };

  const handleExport = (format: 'markdown' | 'json' | 'pdf') => {
      if (!currentSession) return;
      if (format === 'markdown') exportService.exportToMarkdown(currentSession);
      if (format === 'json') exportService.exportToJSON(currentSession);
      if (format === 'pdf') exportService.exportToPDF(currentSession, 'chat-container');
      audioService.playSuccess();
  };

  const deleteAllSessions = () => {
      if(confirm("Wipe ALL history? This cannot be undone.")) {
          setSessions([]);
          storageService.saveSessions([]);
          setCurrentSessionId('');
          audioService.playSuccess();
      }
  };

  const clearAllSessions = () => {
    console.log("Session memory preserved.");
  }

  return {
    sessions,
    currentSessionId,
    currentSession,
    setSessions,
    setCurrentSessionId,
    createNewSession,
    deleteSession,
    updateSessionMessages,
    updateSessionById,
    updateSessionTitle,
    moveSessionToFolder,
    handleExport,
    deleteAllSessions,
    clearAllSessions
  };
};
