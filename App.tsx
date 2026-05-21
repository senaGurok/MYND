
import React, { useEffect, useState } from 'react';
import { settingsService } from './services/settingsService'; 
import { AlertTriangle, Lock } from 'lucide-react'; 

// Services & Hooks
import { authService } from './services/authService';
import { useAppLifecycle } from './hooks/useAppLifecycle';
import { useUIState } from './hooks/useUIState';
import { useChatStore } from './hooks/useChatStore';
import { useChatLogic } from './hooks/useChatLogic';
import { useSpeech } from './hooks/useSpeech';
import { useScroll } from './hooks/useScroll';

// Contexts
import { ThemeContext } from './contexts/ThemeContext';

// Components (Modular)
import MainLayout from './components/layout/MainLayout';
import Header from './components/layout/Header';
import { InputArea } from './components/layout/InputArea';
import ChatArea from './components/layout/ChatArea';
import IdleDashboard from './components/layout/IdleDashboard';
import ChatSidebar from './components/ChatSidebar';
import ConfigPanel from './components/ConfigPanel';
import AdminPanel from './components/AdminPanel';
import AuthScreen from './components/AuthScreen';
import SplashScreen from './components/SplashScreen';
import ImmersiveContainer from './components/ImmersiveContainer';
// WelcomeModal removed
import AresWarRoom from './components/ares/AresWarRoom';
import BackupStatus from './components/ui/BackupStatus';
import WhatsAppImporter from './components/modules/WhatsAppImporter';

export default function App() {
  // 1. LIFECYCLE & DATA
  const lifecycle = useAppLifecycle();
  const ui = useUIState();
  const [globalSettings, setGlobalSettings] = useState(settingsService.getSettings()); 
  
  // ARES STATE
  const [showAres, setShowAres] = useState(false);

  // WHATSAPP STATE
  const [showWhatsApp, setShowWhatsApp] = useState(false);

  // Listen for broadcast updates
  useEffect(() => {
      const listener = () => setGlobalSettings(settingsService.getSettings());
      window.addEventListener('settings-updated', listener);
      return () => window.removeEventListener('settings-updated', listener);
  }, []);

  // 2. CHAT ENGINE
  const store = useChatStore();
  const logic = useChatLogic({
      currentSessionId: store.currentSessionId,
      sessions: store.sessions,
      config: lifecycle.config,
      updateSessionMessages: store.updateSessionMessages,
      updateSessionById: store.updateSessionById,
      language: lifecycle.language,
      createNewSession: store.createNewSession,
      setCurrentSessionId: store.setCurrentSessionId,
      setConfig: lifecycle.setConfig
  });

  // 3. UTILITIES
  const speech = useSpeech({
      language: lifecycle.language,
      onInput: (text) => logic.setInputValue(prev => prev + ' ' + text),
      soundEnabled: lifecycle.config.soundSettings.uiClicks
  });
  
  const scroll = useScroll({
      isStreaming: logic.isStreaming,
      dependency: store.currentSession?.messages
  });

  // 4. CONNECTOR EFFECTS
  useEffect(() => {
      ui.checkAutoImmersive(logic.isStreaming, store.currentSession);
  }, [logic.isStreaming, store.currentSession]);

  // Derived State
  const currentUser = authService.getCurrentUser();
  const isSena = currentUser?.username === 'Sena';
  const isTuna = currentUser?.username === 'Tuna'; // Detect Tuna
  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 's3na';
  const isIdle = !store.currentSession || store.currentSession.messages.length === 0;
  const immersiveMessage = store.currentSession?.messages.find(m => m.id === ui.immersiveState.targetMessageId) || null;

  // --- SAFE LOGOUT HANDLER ---
  const handleSafeLogout = () => {
      lifecycle.handleLogout();
      ui.closeAllPanels();
      setShowAres(false);
  };

  // --- MAINTENANCE MODE GUARD ---
  if (globalSettings.systemStatus?.maintenanceMode && !isAdmin) {
      return (
          <div className="fixed inset-0 bg-[#050505] flex flex-col items-center justify-center text-center p-8 z-[9999]">
              <div className="p-6 bg-red-900/10 border border-red-500/20 rounded-full mb-6 animate-pulse">
                  <Lock size={48} className="text-red-500"/>
              </div>
              <h1 className="text-2xl font-black uppercase tracking-[0.2em] text-white mb-2">System Locked</h1>
              <p className="text-zinc-500 font-mono text-sm max-w-md leading-relaxed">
                  {globalSettings.systemStatus.message || "Scheduled maintenance in progress."}
              </p>
              <div className="mt-8 text-[10px] text-zinc-700 font-bold uppercase tracking-widest">
                  MYND CORE v5.3.0
              </div>
          </div>
      );
  }

  // 5. RENDER GATES
  if (!lifecycle.isAuthenticated) {
      return <AuthScreen onLoginSuccess={lifecycle.handleLoginSuccess} initialMessage={lifecycle.authMessage}/>;
  }
  
  if (!lifecycle.isSplashComplete) {
      return <SplashScreen onComplete={() => lifecycle.setIsSplashComplete(true)} lastSession={store.sessions[0]} />;
  }

  // --- ARES WAR ROOM OVERRIDE ---
  if (showAres) {
      return <AresWarRoom onClose={() => setShowAres(false)} config={lifecycle.config} setConfig={lifecycle.setConfig} />;
  }

  // 6. MAIN RENDER
  return (
    <ThemeContext.Provider value={{ 
        ...lifecycle, 
        openImmersive: ui.openImmersive 
    }}>
      <MainLayout isSena={isSena} themePreset={lifecycle.themePreset} godMode={lifecycle.config.godMode}>
        
        {/* --- GLOBAL ANNOUNCEMENT BANNER --- */}
        {globalSettings.globalAnnouncement?.active && (
            <div className={`absolute top-0 left-0 right-0 z-[110] py-2 px-4 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest shadow-xl backdrop-blur-md ${globalSettings.globalAnnouncement.type === 'error' ? 'bg-red-600 text-white' : globalSettings.globalAnnouncement.type === 'warning' ? 'bg-yellow-500 text-black' : 'bg-blue-600 text-white'}`}>
                <AlertTriangle size={12} fill="currentColor"/> {globalSettings.globalAnnouncement.message}
            </div>
        )}

        {/* --- FLOATING BACKUP INDICATOR --- */}
        <BackupStatus />

        {showWhatsApp && (
            <WhatsAppImporter 
                isOpen={showWhatsApp}
                onImport={(text) => {
                    logic.setInputValue(prev => prev + "\n" + text);
                    setShowWhatsApp(false);
                    setTimeout(() => logic.inputRef.current?.focus(), 100);
                }}
                onClose={() => setShowWhatsApp(false)}
            />
        )}

        <ImmersiveContainer 
            isActive={ui.immersiveState.isActive}
            mode={ui.immersiveState.mode}
            message={immersiveMessage}
            onClose={ui.closeImmersive}
            onStop={logic.stopGeneration}
        />

        {/* --- SIDE PANELS OVERLAY --- */}
        {ui.isSidebarOpen && (
            <div 
                onClick={ui.closeAllPanels}
                className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm transition-opacity duration-300 animate-in fade-in"
            />
        )}

        <div className={`fixed z-[100] transform transition-transform duration-500 cubic-bezier(0.19, 1, 0.22, 1) ${ui.isSidebarOpen ? 'translate-x-0' : '-translate-x-[320px]'} top-0 bottom-0 left-0`}>
            <ChatSidebar 
                sessions={store.sessions} 
                currentSessionId={store.currentSessionId}
                onSelectSession={store.setCurrentSessionId}
                onCreateSession={store.createNewSession}
                onDeleteSession={store.deleteSession}
                onUpdateSession={store.updateSessionTitle}
                onMoveSessionToFolder={store.moveSessionToFolder}
                isOpen={ui.isSidebarOpen}
                onClose={ui.toggleSidebar}
                onOpenAdmin={() => { ui.setShowAdminPanel(true); ui.setIsSidebarOpen(false); }}
                onExport={store.handleExport}
                onWipeAll={store.deleteAllSessions}
                onLogout={handleSafeLogout}
                onOpenWhatsApp={() => setShowWhatsApp(true)}
            />
        </div>

        <ConfigPanel 
            config={lifecycle.config} 
            setConfig={lifecycle.setConfig} 
            isOpen={ui.isConfigOpen} 
            toggleOpen={ui.toggleConfig} 
            resetChat={store.deleteAllSessions}
            userProfile={lifecycle.userProfile}
            onUpdateProfile={lifecycle.handleUpdateProfile}
            currentSession={store.currentSession}
            onExport={store.handleExport}
        />

        {/* WelcomeModal removed as requested */}

        {ui.showAdminPanel && <AdminPanel onClose={() => ui.setShowAdminPanel(false)} />}

        <Header 
            isIdle={isIdle}
            config={lifecycle.config}
            setConfig={lifecycle.setConfig}
            themePreset={lifecycle.themePreset}
            setIsSidebarOpen={ui.setIsSidebarOpen}
            setIsConfigOpen={ui.setIsConfigOpen}
            setShowAdminPanel={ui.setShowAdminPanel}
            currentUser={currentUser}
            isAdmin={isAdmin}
            onOpenAres={() => setShowAres(true)}
        />

        <ChatArea 
            store={store}
            logic={logic}
            scroll={scroll}
            config={lifecycle.config}
            isIdle={isIdle}
            userProfile={lifecycle.userProfile}
            currentUser={currentUser}
        />

        <IdleDashboard 
            isIdle={isIdle}
            config={lifecycle.config}
            themePreset={lifecycle.themePreset}
            sysStats={lifecycle.sysStats}
        />

        <InputArea 
            logic={logic}
            speech={speech}
            scroll={scroll}
            config={lifecycle.config}
            isIdle={isIdle}
        />

      </MainLayout>
    </ThemeContext.Provider>
  );
}
