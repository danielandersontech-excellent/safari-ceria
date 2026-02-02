// src/components/AnimalCard.tsx
"use client";

import { motion, Variants } from "framer-motion";
import { Volume2, Star, Check, X } from "lucide-react";
import { Animal } from "@/data/animals";
import { useState, useRef } from "react";
import { useGameAudio } from "@/hooks/useAudio";
import { useGameStore } from "@/store/useGameStore";

interface AnimalCardProps {
    animal: Animal;
    mode: "learn" | "quiz";
    isCorrectAnswer?: boolean;
    isSelected?: boolean;
    onClick: () => void;
    showResult?: "correct" | "wrong" | null;
}

export default function AnimalCard({
    animal,
    mode,
    isCorrectAnswer,
    isSelected,
    onClick,
    showResult,
}: AnimalCardProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const { speakText, playClick } = useGameAudio();
    const soundEnabled = useGameStore((state) => state.soundEnabled);

    const springConfig = {
        type: "spring" as const,
        stiffness: 400,
        damping: 17,
    };

    const cardVariants: Variants = {
        initial: {
            scale: 0,
            rotate: -10,
            opacity: 0
        },
        animate: {
            scale: 1,
            rotate: 0,
            opacity: 1,
            transition: {
                ...springConfig,
                delay: Math.random() * 0.3,
            }
        },
        hover: {
            scale: 1.08,
            rotate: [0, -2, 2, 0],
            y: -8,
            transition: springConfig
        },
        tap: {
            scale: 0.95,
            transition: { duration: 0.1 }
        },
        shake: {
            x: [0, -10, 10, -10, 10, 0],
            transition: { duration: 0.5 }
        },
        correct: {
            scale: [1, 1.2, 1],
            rotate: [0, 5, -5, 0],
            transition: { duration: 0.5 }
        }
    };

    const emojiVariants: Variants = {
        initial: { scale: 1 },
        hover: {
            scale: 1.2,
            rotate: [0, -10, 10, 0],
            transition: {
                rotate: {
                    repeat: Infinity,
                    duration: 0.5,
                }
            }
        },
        tap: {
            scale: 1.5,
            transition: springConfig
        }
    };

    const playSound = () => {
        if (!soundEnabled) return;
        
        setIsPlaying(true);
        // Gunakan Text-to-Speech untuk membacakan nama hewan
        speakText(`${animal.name}. ${animal.funFact}`, () => {
            setIsPlaying(false);
        });
    };

    const handleClick = () => {
        if (soundEnabled) {
            playClick();
        }
        if (mode === "learn") {
            playSound();
        }
        onClick();
    };

    const getBorderClass = () => {
        if (showResult === "correct") return "ring-4 ring-green-400 ring-offset-2";
        if (showResult === "wrong") return "ring-4 ring-red-400 ring-offset-2";
        if (isSelected) return "ring-4 ring-blue-400 ring-offset-2";
        return "";
    };

    return (
        <motion.div
            variants={cardVariants}
            initial="initial"
            animate={
                showResult === "wrong"
                    ? "shake"
                    : showResult === "correct"
                        ? "correct"
                        : "animate"
            }
            whileHover="hover"
            whileTap="tap"
            onClick={handleClick}
            className={`
                relative cursor-pointer select-none
                ${animal.bgColor}
                rounded-3xl p-6 
                shadow-lg hover:shadow-2xl
                border-4 border-white/50
                overflow-hidden
                min-h-[200px]
                flex flex-col items-center justify-center gap-3
                ${getBorderClass()}
                transition-shadow duration-300
            `}
        >
            {/* Background Pattern - Polka Dots */}
            <div className="absolute inset-0 opacity-10">
                <div className="absolute w-4 h-4 bg-white rounded-full top-4 left-4" />
                <div className="absolute w-3 h-3 bg-white rounded-full top-8 right-6" />
                <div className="absolute w-5 h-5 bg-white rounded-full bottom-6 left-8" />
                <div className="absolute w-2 h-2 bg-white rounded-full bottom-10 right-4" />
            </div>

            {/* Emoji Hewan */}
            <motion.span
                variants={emojiVariants}
                className="text-7xl md:text-8xl drop-shadow-lg relative z-10"
            >
                {animal.emoji}
            </motion.span>

            {/* Nama Hewan */}
            <motion.h3
                className="text-xl md:text-2xl font-bold text-gray-800 relative z-10
                   bg-white/70 px-4 py-1 rounded-full shadow-sm"
            >
                {animal.name}
            </motion.h3>

            {/* Sound Indicator (Mode Belajar) */}
            {mode === "learn" && (
                <motion.div
                    animate={isPlaying ? { scale: [1, 1.2, 1] } : {}}
                    transition={{ repeat: isPlaying ? Infinity : 0, duration: 0.3 }}
                    className="absolute top-3 right-3 bg-white/80 p-2 rounded-full shadow-md"
                >
                    <Volume2
                        className={`w-5 h-5 ${isPlaying ? 'text-green-500' : 'text-gray-500'}`}
                    />
                </motion.div>
            )}

            {/* Result Icons */}
            {showResult === "correct" && (
                <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    className="absolute top-3 right-3 bg-green-500 p-2 rounded-full shadow-lg"
                >
                    <Check className="w-6 h-6 text-white" />
                </motion.div>
            )}

            {showResult === "wrong" && (
                <motion.div
                    initial={{ scale: 0, rotate: 180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    className="absolute top-3 right-3 bg-red-500 p-2 rounded-full shadow-lg"
                >
                    <X className="w-6 h-6 text-white" />
                </motion.div>
            )}

            {/* Sparkle Effect on Hover */}
            <motion.div
                className="absolute inset-0 pointer-events-none"
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
            >
                {[...Array(5)].map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute w-2 h-2 bg-yellow-300 rounded-full"
                        style={{
                            top: `${20 + i * 15}%`,
                            left: `${10 + i * 20}%`,
                        }}
                        animate={{
                            scale: [0, 1, 0],
                            opacity: [0, 1, 0],
                        }}
                        transition={{
                            duration: 1,
                            repeat: Infinity,
                            delay: i * 0.2,
                        }}
                    />
                ))}
            </motion.div>
        </motion.div>
    );
}
