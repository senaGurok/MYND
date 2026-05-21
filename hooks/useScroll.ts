
import { useState, useRef, useEffect, useCallback } from 'react';

interface UseScrollProps {
    isStreaming: boolean;
    dependency: any; // Trigger auto-scroll on this change
}

export const useScroll = ({ isStreaming, dependency }: UseScrollProps) => {
    const [showScrollButton, setShowScrollButton] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const isScrolledUpRef = useRef(false);
    const messagesEndRef = useRef<HTMLDivElement>(null); // To create manually if needed

    const handleScroll = useCallback(() => {
        if (!scrollRef.current) return;
        const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
        const isUp = scrollHeight - scrollTop - clientHeight >= 200;
        isScrolledUpRef.current = isUp;
        setShowScrollButton(isUp);
    }, []);

    const scrollToBottom = useCallback((force: boolean = false) => {
        if (!scrollRef.current) return;
        
        // Auto scroll if user hasn't scrolled up, OR if force is true
        if (force || !isScrolledUpRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }

        if (force) {
            isScrolledUpRef.current = false;
            setShowScrollButton(false);
        }
    }, []);

    // Auto-scroll on dependency change (new message)
    useEffect(() => {
        scrollToBottom();
    }, [dependency, scrollToBottom]);

    return {
        showScrollButton,
        scrollRef,
        handleScroll,
        scrollToBottom
    };
};
