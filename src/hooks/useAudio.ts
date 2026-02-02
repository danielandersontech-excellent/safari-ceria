// src/hooks/useAudio.ts
"use client";

import { useCallback, useRef, useEffect, useState } from 'react';

// Hook untuk Text-to-Speech Indonesia
export function useSpeech() {
    const [isSpeaking, setIsSpeaking] = useState(false);

    const speak = useCallback((text: string, options?: {
        rate?: number;
        pitch?: number;
        volume?: number;
        onEnd?: () => void;
    }) => {
        if (typeof window === 'undefined' || !window.speechSynthesis) return;

        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'id-ID';
        utterance.rate = options?.rate ?? 0.9;
        utterance.pitch = options?.pitch ?? 1.1;
        utterance.volume = options?.volume ?? 1;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => {
            setIsSpeaking(false);
            options?.onEnd?.();
        };
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.speak(utterance);
    }, []);

    const stop = useCallback(() => {
        if (typeof window !== 'undefined' && window.speechSynthesis) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
        }
    }, []);

    useEffect(() => {
        return () => {
            if (typeof window !== 'undefined' && window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

    return { speak, stop, isSpeaking };
}

// Hook gabungan untuk semua audio game
export function useGameAudio() {
    const { speak, stop: stopSpeaking, isSpeaking } = useSpeech();

    const speakText = useCallback((text: string, onEnd?: () => void) => {
        speak(text, { rate: 0.85, pitch: 1.2, onEnd });
    }, [speak]);

    const speakCelebration = useCallback((text: string) => {
        speak(text, { rate: 0.8, pitch: 1.3 });
    }, [speak]);

    const playClick = useCallback(() => {
        // Simple click feedback - bisa diganti dengan audio file
        if (typeof window !== 'undefined') {
            try {
                const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.value = 800;
                oscillator.type = 'sine';
                gainNode.gain.value = 0.1;
                
                oscillator.start();
                oscillator.stop(audioContext.currentTime + 0.05);
            } catch (e) {
                // Fallback jika AudioContext tidak tersedia
            }
        }
    }, []);

    const playCorrect = useCallback(() => {
        if (typeof window !== 'undefined') {
            try {
                const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.value = 523.25; // C5
                oscillator.type = 'sine';
                gainNode.gain.value = 0.2;
                
                oscillator.start();
                setTimeout(() => {
                    oscillator.frequency.value = 659.25; // E5
                }, 100);
                setTimeout(() => {
                    oscillator.frequency.value = 783.99; // G5
                }, 200);
                oscillator.stop(audioContext.currentTime + 0.4);
            } catch (e) {}
        }
    }, []);

    const playWrong = useCallback(() => {
        if (typeof window !== 'undefined') {
            try {
                const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.value = 200;
                oscillator.type = 'sawtooth';
                gainNode.gain.value = 0.15;
                
                oscillator.start();
                oscillator.stop(audioContext.currentTime + 0.2);
            } catch (e) {}
        }
    }, []);

    // FUNGSI BARU: Memutar suara asli hewan dari file audio
    const playAnimalSound = useCallback((soundUrl: string) => {
        if (typeof window !== 'undefined' && soundUrl) {
            try {
                const audio = new Audio(soundUrl);
                audio.volume = 0.7;
                audio.play().catch(e => {
                    console.warn('Gagal memutar suara hewan:', e);
                });
            } catch (e) {
                console.warn('Error saat memutar suara hewan:', e);
            }
        }
    }, []);

    return {
        speakText,
        speakCelebration,
        stopSpeaking,
        isSpeaking,
        playClick,
        playCorrect,
        playWrong,
        playAnimalSound, // Export fungsi baru
    };
}