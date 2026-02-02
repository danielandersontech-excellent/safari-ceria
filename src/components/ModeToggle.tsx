// src/components/ModeToggle.tsx
"use client";

import { motion } from "framer-motion";
import { BookOpen, HelpCircle } from "lucide-react";
import { useGameAudio } from "@/hooks/useAudio";
import { useGameStore } from "@/store/useGameStore";

interface ModeToggleProps {
    mode: "learn" | "quiz";
    onToggle: (mode: "learn" | "quiz") => void;
}

export default function ModeToggle({ mode, onToggle }: ModeToggleProps) {
    const { playClick, speakText } = useGameAudio();
    const soundEnabled = useGameStore((state) => state.soundEnabled);

    const handleToggle = (newMode: "learn" | "quiz") => {
        if (soundEnabled) {
            playClick();
            if (newMode === "learn") {
                speakText("Mode Belajar! Ketuk hewan untuk mendengar namanya!");
            } else {
                speakText("Mode Kuis! Temukan hewan yang disebutkan!");
            }
        }
        onToggle(newMode);
    };

    return (
        <div className="flex items-center justify-center gap-2 p-2 bg-white/80 backdrop-blur-sm rounded-full shadow-lg">
            {/* Tombol Mode Belajar */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleToggle("learn")}
                className={`
                    flex items-center gap-2 px-6 py-3 rounded-full font-bold text-lg
                    transition-all duration-300
                    ${mode === "learn"
                        ? "bg-gradient-to-r from-green-400 to-emerald-500 text-white shadow-lg"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }
                `}
            >
                <BookOpen className="w-5 h-5" />
                <span>Belajar</span>
                {mode === "learn" && (
                    <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="ml-1"
                    >
                        ✨
                    </motion.span>
                )}
            </motion.button>

            {/* Tombol Mode Kuis */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleToggle("quiz")}
                className={`
                    flex items-center gap-2 px-6 py-3 rounded-full font-bold text-lg
                    transition-all duration-300
                    ${mode === "quiz"
                        ? "bg-gradient-to-r from-purple-400 to-pink-500 text-white shadow-lg"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }
                `}
            >
                <HelpCircle className="w-5 h-5" />
                <span>Kuis</span>
                {mode === "quiz" && (
                    <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="ml-1"
                    >
                        🎯
                    </motion.span>
                )}
            </motion.button>
        </div>
    );
}
