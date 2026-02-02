// src/components/Mascot.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Volume2, X } from "lucide-react";
import { useGameAudio } from "@/hooks/useAudio";
import { useGameStore } from "@/store/useGameStore";

interface MascotProps {
    message: string;
    emotion?: "happy" | "excited" | "thinking" | "proud" | "sad" | "waving";
    position?: "left" | "right" | "center";
    showBubble?: boolean;
    autoSpeak?: boolean;
    onClose?: () => void;
    size?: "small" | "medium" | "large";
}

const emotionEmojis = {
    happy: "😊",
    excited: "🤩",
    thinking: "🤔",
    proud: "😎",
    sad: "😢",
    waving: "👋"
};

const mascotAnimations = {
    idle: {
        y: [0, -10, 0],
        rotate: [0, -3, 3, 0],
        transition: { duration: 2, repeat: Infinity, ease: "easeInOut" }
    },
    excited: {
        scale: [1, 1.1, 1],
        rotate: [0, -10, 10, -10, 10, 0],
        transition: { duration: 0.5, repeat: Infinity }
    },
    thinking: {
        rotate: [0, 5, 0],
        transition: { duration: 1.5, repeat: Infinity }
    },
    waving: {
        rotate: [0, 20, -20, 20, 0],
        transition: { duration: 1, repeat: Infinity }
    }
};

export default function Mascot({
    message,
    emotion = "happy",
    position = "left",
    showBubble = true,
    autoSpeak = true,
    onClose,
    size = "medium"
}: MascotProps) {
    const [isVisible, setIsVisible] = useState(true);
    const [bubbleVisible, setBubbleVisible] = useState(showBubble);
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakText } = useGameAudio();

    const sizeClasses = {
        small: "w-16 h-16 text-4xl",
        medium: "w-24 h-24 text-6xl",
        large: "w-32 h-32 text-8xl"
    };

    const positionClasses = {
        left: "left-4",
        right: "right-4",
        center: "left-1/2 -translate-x-1/2"
    };

    useEffect(() => {
        if (autoSpeak && soundEnabled && message) {
            const timer = setTimeout(() => {
                speakText(message);
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [message, autoSpeak, soundEnabled, speakText]);

    const handleSpeak = () => {
        if (soundEnabled) {
            speakText(message);
        }
    };

    const handleClose = () => {
        setIsVisible(false);
        onClose?.();
    };

    if (!isVisible) return null;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0, y: 50 }}
            className={`fixed bottom-4 ${positionClasses[position]} z-40 flex flex-col items-center`}
        >
            {/* Speech Bubble */}
            <AnimatePresence>
                {bubbleVisible && message && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0, y: 20 }}
                        className="relative mb-2 max-w-xs"
                    >
                        <div className="bg-white rounded-2xl p-4 shadow-xl border-4 border-amber-300 relative">
                            {/* Close button */}
                            {onClose && (
                                <button
                                    onClick={handleClose}
                                    className="absolute -top-2 -right-2 bg-red-400 text-white p-1 rounded-full hover:bg-red-500 transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                            
                            {/* Emotion indicator */}
                            <span className="absolute -top-3 -left-3 text-2xl bg-white rounded-full p-1 shadow-md">
                                {emotionEmojis[emotion]}
                            </span>

                            {/* Message */}
                            <p className="text-gray-800 font-bold text-sm md:text-base pr-4">
                                {message}
                            </p>

                            {/* Speak button */}
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={handleSpeak}
                                className="absolute -bottom-2 -right-2 bg-amber-400 text-white p-2 rounded-full shadow-md hover:bg-amber-500 transition-colors"
                            >
                                <Volume2 className="w-4 h-4" />
                            </motion.button>

                            {/* Bubble tail */}
                            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-0 h-0 
                                          border-l-[12px] border-l-transparent 
                                          border-r-[12px] border-r-transparent 
                                          border-t-[12px] border-t-amber-300" />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Mascot Character - Simba the Lion */}
            <motion.div
                animate={emotion === "excited" ? mascotAnimations.excited : 
                         emotion === "thinking" ? mascotAnimations.thinking :
                         emotion === "waving" ? mascotAnimations.waving :
                         mascotAnimations.idle}
                onClick={() => setBubbleVisible(!bubbleVisible)}
                className={`${sizeClasses[size]} cursor-pointer relative`}
            >
                {/* Mascot Body */}
                <motion.div 
                    className="w-full h-full bg-gradient-to-br from-amber-400 to-orange-500 rounded-full 
                             flex items-center justify-center shadow-xl border-4 border-amber-300
                             relative overflow-hidden"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                >
                    {/* Lion face */}
                    <span className="text-4xl md:text-5xl">🦁</span>
                    
                    {/* Sparkle effects */}
                    <motion.span
                        animate={{ 
                            opacity: [0, 1, 0],
                            scale: [0.5, 1, 0.5],
                            rotate: [0, 180, 360]
                        }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute -top-1 -right-1 text-xl"
                    >
                        ✨
                    </motion.span>
                </motion.div>

                {/* Name tag */}
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-amber-600 text-white 
                              text-xs font-black px-2 py-0.5 rounded-full shadow-md whitespace-nowrap">
                    Simba
                </div>
            </motion.div>
        </motion.div>
    );
}

// Helper component for inline mascot in content
export function InlineMascot({ 
    message, 
    emotion = "happy" 
}: { 
    message: string; 
    emotion?: "happy" | "excited" | "thinking" | "proud" 
}) {
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakText } = useGameAudio();

    return (
        <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-start gap-3 bg-amber-50 rounded-2xl p-4 border-4 border-amber-200"
        >
            <motion.span 
                animate={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="text-4xl"
            >
                🦁
            </motion.span>
            <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                    <span className="font-black text-amber-800">Simba</span>
                    <span>{emotionEmojis[emotion]}</span>
                </div>
                <p className="text-gray-700 font-medium text-sm">{message}</p>
            </div>
            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => soundEnabled && speakText(message)}
                className="bg-amber-400 text-white p-2 rounded-full"
            >
                <Volume2 className="w-4 h-4" />
            </motion.button>
        </motion.div>
    );
}
