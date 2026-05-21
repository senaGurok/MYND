
import React, { useState } from 'react';
import { X, MessageCircle, ArrowRight, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { formatWhatsAppForAI } from '../../utils/whatsappParser';

// INLINED IMPROVED PARSER TO AVOID MULTIPLE FILE EDITS IF NOT NECESSARY
export interface WhatsAppMessage {
    date: string;
    time: string;
    sender: string;
    message: string;
    raw: string;
}

const parseWhatsAppText = (text: string): WhatsAppMessage[] => {
    const lines = text.split('\n');
    const messages: WhatsAppMessage[] = [];
    
    // --- REGEX LIBRARY ---
    // 1. iOS: [12.05.2024, 14:30:00] Name: Message
    const regexIOS = /^\[(\d{1,2}[\.\/]\d{1,2}[\.\/]\d{2,4}),\s+(\d{1,2}:\d{2}:\d{2})\]\s+(.+?):\s+(.*)/; 
    
    // 2. Android Standard: 12/05/2024, 14:30 - Name: Message
    const regexAndroid = /^(\d{1,2}[\.\/]\d{1,2}[\.\/]\d{2,4}),\s+(\d{1,2}:\d{2})\s+-\s+(.+?):\s+(.*)/; 
    
    // 3. Samsung/Other: 12.05.2024 14:30 - Name: Message
    const regexSamsung = /^(\d{1,2}[\.\/]\d{1,2}[\.\/]\d{2,4})\s+(\d{1,2}:\d{2})\s+-\s+(.+?):\s+(.*)/;

    // 4. Loose fallback: 14:30 - Name: Message (Date assumed same as prev)
    const regexSimple = /^(\d{1,2}:\d{2})\s+-\s+(.+?):\s+(.*)/; 

    let currentMessage: WhatsAppMessage | null = null;
    let lastDate = "Unknown Date";

    lines.forEach(line => {
        // Try precise matchers first
        let match = line.match(regexIOS) || line.match(regexAndroid) || line.match(regexSamsung);
        let simpleMatch = null;

        if (match) {
            // New Message Found
            if (currentMessage) messages.push(currentMessage);
            
            lastDate = match[1];
            currentMessage = {
                date: match[1],
                time: match[2],
                sender: match[3],
                message: match[4],
                raw: line
            };
        } 
        else if ((simpleMatch = line.match(regexSimple))) {
             // Partial match (no date)
             if (currentMessage) messages.push(currentMessage);
             
             currentMessage = {
                date: lastDate,
                time: simpleMatch[1],
                sender: simpleMatch[2],
                message: simpleMatch[3],
                raw: line
            };
        }
        else if (currentMessage) {
            // Multiline message append
            currentMessage.message += '\n' + line;
        }
    });

    if (currentMessage) messages.push(currentMessage);

    return messages;
};

interface WhatsAppImporterProps {
    isOpen: boolean;
    onClose: () => void;
    onImport: (formattedText: string) => void;
}

const WhatsAppImporter: React.FC<WhatsAppImporterProps> = ({ isOpen, onClose, onImport }) => {
    const [rawText, setRawText] = useState('');
    const [parsedCount, setParsedCount] = useState(0);
    const [step, setStep] = useState<1 | 2>(1);

    if (!isOpen) return null;

    const handleParse = () => {
        const messages = parseWhatsAppText(rawText);
        setParsedCount(messages.length);
        if (messages.length > 0) {
            setStep(2);
        } else {
            alert("No recognizable messages found. Please check format.");
        }
    };

    const handleConfirm = () => {
        const messages = parseWhatsAppText(rawText);
        const formatted = formatWhatsAppForAI(messages);
        onImport(formatted);
        handleClose();
    };

    const handleClose = () => {
        setRawText('');
        setStep(1);
        setParsedCount(0);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="w-full max-w-2xl bg-[#0c0c0e] border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[85vh]">
                
                {/* Header */}
                <div className="h-16 bg-[#25D366]/10 border-b border-[#25D366]/20 flex items-center justify-between px-6 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#25D366] flex items-center justify-center text-black shadow-lg shadow-green-500/20">
                            <MessageCircle size={18} fill="currentColor" />
                        </div>
                        <div>
                            <h2 className="text-sm font-bold text-white uppercase tracking-wide">WhatsApp Import</h2>
                            <p className="text-[10px] text-zinc-400 font-mono">Transfer Chat History</p>
                        </div>
                    </div>
                    <button onClick={handleClose} className="p-2 hover:bg-white/10 rounded-full text-zinc-500 hover:text-white transition-colors">
                        <X size={18} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 p-6 overflow-hidden flex flex-col">
                    {step === 1 ? (
                        <div className="flex flex-col h-full gap-4">
                            <div className="bg-white/5 border border-white/5 rounded-xl p-4 flex items-start gap-3">
                                <InfoIcon />
                                <div className="text-xs text-zinc-400 leading-relaxed">
                                    <strong className="text-white">How to use:</strong> Open WhatsApp conversation {'>'} Export Chat {'>'} Without Media. 
                                    Copy the text content and paste it below. Supports iOS, Android, and Samsung formats.
                                </div>
                            </div>
                            <textarea
                                value={rawText}
                                onChange={(e) => setRawText(e.target.value)}
                                placeholder="Paste WhatsApp export text here..."
                                className="flex-1 w-full bg-black/40 border border-white/10 rounded-xl p-4 text-xs font-mono text-zinc-300 focus:border-[#25D366] focus:ring-1 focus:ring-[#25D366]/20 outline-none resize-none custom-scrollbar leading-relaxed"
                            />
                        </div>
                    ) : (
                        <div className="flex flex-col h-full items-center justify-center gap-6 text-center animate-in zoom-in-95 duration-300">
                            <div className="w-20 h-20 bg-[#25D366]/20 rounded-full flex items-center justify-center border border-[#25D366]/30">
                                <CheckCircle2 size={40} className="text-[#25D366]" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white mb-2">{parsedCount} Messages Parsed</h3>
                                <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                                    The conversation has been structured and is ready for neural analysis. 
                                    Importing will add it as a transcript block to the current session.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-white/10 bg-black/20 flex justify-end gap-3 shrink-0">
                    {step === 1 ? (
                        <button 
                            onClick={handleParse}
                            disabled={!rawText.trim()}
                            className="px-6 py-3 bg-white text-black font-bold uppercase text-xs rounded-xl hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                        >
                            Analyze Text <ArrowRight size={14} />
                        </button>
                    ) : (
                        <>
                            <button 
                                onClick={() => setStep(1)}
                                className="px-4 py-3 bg-zinc-800 text-zinc-300 font-bold uppercase text-xs rounded-xl hover:bg-zinc-700 transition-all"
                            >
                                Back
                            </button>
                            <button 
                                onClick={handleConfirm}
                                className="px-6 py-3 bg-[#25D366] text-black font-bold uppercase text-xs rounded-xl hover:bg-[#20bd5a] shadow-[0_0_20px_rgba(37,211,102,0.3)] transition-all flex items-center gap-2"
                            >
                                Import to Chat <FileText size={14} />
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

const InfoIcon = () => (
    <div className="shrink-0 text-blue-400 mt-0.5">
        <AlertCircle size={16} />
    </div>
);

export default WhatsAppImporter;
