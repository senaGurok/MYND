
import React, { useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { settingsService } from '../services/settingsService';
import { modelRegistryService } from '../services/modelRegistryService'; 
import { UserProfile, AppConfig, DEFAULT_CONFIG, ThemePreset, ColorMode, FontFamily, Language, BubbleStyle, InputStyle, ButtonStyle } from '../types';
import { getThemeClasses } from '../services/themeService';
import { storageService } from '../services/storageService'; 

export const useAppLifecycle = () => {
    // Auth & Init State
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isSplashComplete, setIsSplashComplete] = useState(false);
    const [authMessage, setAuthMessage] = useState<string>('');
    const [isInitialized, setIsInitialized] = useState(false);
    
    // Data State
    const [userProfile, setUserProfile] = useState<UserProfile>({});
    const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
    const [sysStats, setSysStats] = useState({ cpu: 12, ram: 45, net: 24, latency: 18 });

    // Theme State - DEFAULT TO 'main' EXPLICITLY
    const [themePreset, setThemePreset] = useState<ThemePreset>('main');
    const [colorMode, setColorMode] = useState<ColorMode>('dark');
    const [fontFamily, setFontFamily] = useState<FontFamily>('Inter');
    const [language, setLanguage] = useState<Language>('tr'); 
    const [bubbleStyle, setBubbleStyle] = useState<BubbleStyle>('modern');
    
    // NEW: Detailed UI Styles
    const [inputStyle, setInputStyle] = useState<InputStyle>('modern');
    const [buttonStyle, setButtonStyle] = useState<ButtonStyle>('minimal');

    // Helper to reload settings cleanly
    const reloadSettings = (preserveUserPrefs: boolean = true) => {
        const user = authService.getCurrentUser();
        const settings = settingsService.getSettings();

        // 1. Load from Global Settings first (Admin overrides)
        // Check equality before setting to prevent re-renders on every minor sync
        if (settings.uiOverrides) {
            if (themePreset !== settings.uiOverrides.theme) setThemePreset(settings.uiOverrides.theme || 'main');
            if (fontFamily !== settings.uiOverrides.fontFamily) setFontFamily(settings.uiOverrides.fontFamily || 'Inter');
            if (language !== settings.uiOverrides.language) setLanguage(settings.uiOverrides.language || 'tr');
            if (bubbleStyle !== settings.uiOverrides.bubbleStyle) setBubbleStyle(settings.uiOverrides.bubbleStyle || 'modern');
            if (settings.uiOverrides.inputStyle && inputStyle !== settings.uiOverrides.inputStyle) setInputStyle(settings.uiOverrides.inputStyle);
            if (settings.uiOverrides.buttonStyle && buttonStyle !== settings.uiOverrides.buttonStyle) setButtonStyle(settings.uiOverrides.buttonStyle);
        }
        
        if (settings.reasoningOverrides) {
            setConfig(prev => ({
                ...prev,
                thinkingBudget: settings.reasoningOverrides.thinkingBudget,
            }));
        }

        // 2. Load User Preferences (Highest Priority)
        if (user && preserveUserPrefs) {
            setIsAuthenticated(true);
            // Deep equality check for profile could be expensive, just set it
            setUserProfile(user.profile || {});
            
            if (user.preferences) {
                if (user.preferences.theme && user.preferences.theme !== themePreset) setThemePreset(user.preferences.theme);
                if (user.preferences.language && user.preferences.language !== language) setLanguage(user.preferences.language);
                if (user.preferences.fontFamily && user.preferences.fontFamily !== fontFamily) setFontFamily(user.preferences.fontFamily);
                if (user.preferences.bubbleStyle && user.preferences.bubbleStyle !== bubbleStyle) setBubbleStyle(user.preferences.bubbleStyle);
                if (user.preferences.inputStyle && user.preferences.inputStyle !== inputStyle) setInputStyle(user.preferences.inputStyle);
                if (user.preferences.buttonStyle && user.preferences.buttonStyle !== buttonStyle) setButtonStyle(user.preferences.buttonStyle);
            }
        }
    };

    // Initialization Logic
    useEffect(() => {
        const boot = async () => {
            // 1. Initialize Local Storage
            await storageService.initialize();

            // 2. Initialize Logic
            authService.initializeDB();
            reloadSettings();
            
            // 3. Prefetch Models (Safe - won't throw)
            try {
                await modelRegistryService.getModels();
            } catch (e) {
                // Silent catch
            }
            
            setIsInitialized(true);
        };

        boot();

        const interval = setInterval(() => {
            setSysStats({
                cpu: Math.floor(Math.random() * 20) + 10,
                ram: Math.floor(Math.random() * 10) + 40,
                net: Math.floor(Math.random() * 50) + 10,
                latency: Math.floor(Math.random() * 15) + 10
            });
        }, 2000);

        const handleSettingsUpdate = () => {
            reloadSettings(true);
        };
        window.addEventListener('settings-updated', handleSettingsUpdate);

        return () => {
            clearInterval(interval);
            window.removeEventListener('settings-updated', handleSettingsUpdate);
        };
    }, [themePreset, fontFamily, language, bubbleStyle, inputStyle, buttonStyle]); // Deps added to allow smart equality check inside

    const handleLoginSuccess = () => {
        setIsAuthenticated(true);
        const user = authService.getCurrentUser();
        // Force reload settings from user profile on login
        if (user) {
            setUserProfile(user.profile || {});
            if (user.preferences) {
                setThemePreset(user.preferences.theme);
                setLanguage(user.preferences.language);
                setFontFamily(user.preferences.fontFamily);
                setBubbleStyle(user.preferences.bubbleStyle);
                if (user.preferences.inputStyle) setInputStyle(user.preferences.inputStyle);
                if (user.preferences.buttonStyle) setButtonStyle(user.preferences.buttonStyle);
            }
        }
    };

    const handleLogout = () => {
        authService.logout();
        setIsAuthenticated(false);
        setAuthMessage('Disconnected.');
        // Reset to system defaults
        reloadSettings(false);
    };

    const handleUpdateProfile = (p: UserProfile) => {
        setUserProfile(p);
        authService.updateProfile(p);
    };

    const getFontStack = (f: FontFamily): string => {
        switch (f) {
            case 'Orbitron': return '"Orbitron", sans-serif';
            case 'JetBrains Mono': return '"JetBrains Mono", monospace';
            case 'Playfair Display': return '"Playfair Display", serif';
            default: return '"Plus Jakarta Sans", "Inter", sans-serif';
        }
    };

    const fontStack = getFontStack(fontFamily);
    // PASS DYNAMIC STYLES TO SERVICE
    const themeClasses = getThemeClasses(themePreset, colorMode, bubbleStyle, inputStyle, buttonStyle);
    themeClasses.cssVars = { 
        ...themeClasses.cssVars, 
        '--font-sans': fontStack, 
        '--font-display': fontStack 
    } as React.CSSProperties;

    // Loading State
    if (!isInitialized) {
        return {
            isAuthenticated: false,
            isSplashComplete: false,
            themeClasses,
            handleLoginSuccess: () => {},
            handleLogout: () => {},
            handleUpdateProfile: (p: UserProfile) => {},
            setIsSplashComplete: (v: boolean) => {},
            setConfig: (c: any) => {},
            setThemePreset: (t: ThemePreset) => {},
            setFontFamily: (f: FontFamily) => {},
            setLanguage: (l: Language) => {},
            setBubbleStyle: (b: BubbleStyle) => {},
            setColorMode: (m: ColorMode) => {},
            setInputStyle: (i: InputStyle) => {},
            setButtonStyle: (b: ButtonStyle) => {},
            inputStyle: 'modern' as InputStyle,
            buttonStyle: 'minimal' as ButtonStyle,
            authMessage: "Yükleniyor...",
            userProfile: {},
            config: DEFAULT_CONFIG,
            sysStats,
            themePreset: 'main' as ThemePreset,
            colorMode: 'dark' as ColorMode,
            fontFamily: 'Inter' as FontFamily,
            language: 'tr' as Language,
            bubbleStyle: 'modern' as BubbleStyle
        };
    }

    return {
        isAuthenticated,
        isSplashComplete,
        setIsSplashComplete,
        authMessage,
        userProfile,
        config,
        setConfig, 
        sysStats,
        themePreset, setThemePreset,
        colorMode, setColorMode,
        fontFamily, setFontFamily,
        language, setLanguage,
        bubbleStyle, setBubbleStyle,
        inputStyle, setInputStyle,
        buttonStyle, setButtonStyle,
        themeClasses,
        handleLoginSuccess,
        handleLogout,
        handleUpdateProfile
    };
};
