
import { useState, useRef, useCallback } from 'react';
import { audioService } from '../services/audioService';

interface UseSpeechProps {
    language: 'en' | 'tr';
    onInput: (text: string) => void;
    soundEnabled: boolean;
}

export const useSpeech = ({ language, onInput, soundEnabled }: UseSpeechProps) => {
    const [isRecording, setIsRecording] = useState(false);
    const recognitionRef = useRef<any>(null);

    const toggleMic = useCallback(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert("Speech recognition not supported in this browser.");
            return;
        }

        if (isRecording) {
            recognitionRef.current?.stop();
            setIsRecording(false);
            if (soundEnabled) audioService.playClick();
        } else {
            try {
                const recognition = new SpeechRecognition();
                recognition.continuous = true;
                recognition.interimResults = true;
                recognition.lang = language === 'tr' ? 'tr-TR' : 'en-US';
                
                recognition.onstart = () => {
                    setIsRecording(true);
                    audioService.playProcessing();
                };
                
                recognition.onend = () => {
                    setIsRecording(false);
                };
                
                recognition.onerror = (e: any) => {
                    setIsRecording(false);
                    if (e.error !== 'no-speech') {
                        audioService.playError();
                        console.error("Mic Error:", e.error);
                    }
                };
                
                recognition.onresult = (event: any) => {
                    let finalTranscript = '';
                    for (let i = event.resultIndex; i < event.results.length; ++i) {
                        if (event.results[i].isFinal) {
                            finalTranscript += event.results[i][0].transcript;
                        }
                    }
                    if (finalTranscript) {
                        onInput(finalTranscript);
                    }
                };
                
                recognition.start();
                recognitionRef.current = recognition;
            } catch (e) {
                console.error("Mic Start Error", e);
                setIsRecording(false);
            }
        }
    }, [isRecording, language, onInput, soundEnabled]);

    return {
        isRecording,
        toggleMic
    };
};
