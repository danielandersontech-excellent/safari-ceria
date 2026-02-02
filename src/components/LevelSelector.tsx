// src/components/LevelSelector.tsx
"use client";

import { motion } from "framer-motion";
import { useGameAudio } from "@/hooks/useAudio";
import { useGameStore } from "@/store/useGameStore";

interface LevelSelectorProps {
    currentLevel: 1 | 2 | 3;
    onLevelChange: (level: 1 | 2 | 3) => void;
    colorTheme?: "green" | "blue" | "orange";
}

const themes = {
    green: "from-green-400 to-emerald-500 text-green-700",
    blue: "from-blue-400 to-indigo-500 text-blue-700",
    orange: "from-orange-400 to-amber-500 text-orange-700"
};

export default function LevelSelector({ currentLevel, onLevelChange, colorTheme = "orange" }: LevelSelectorProps) {
    const { playClick, speakText } = useGameAudio();
    const soundEnabled = useGameStore((state) => state.soundEnabled);

    const handleLevelChange = (level: 1 | 2 | 3) => {
        if (soundEnabled) {
            playClick();
            const levelName = level === 1 ? "Mudah" : level === 2 ? "Sedang" : "Sulit";
            speakText(`Level ${levelName}`);
        }
        onLevelChange(level);
    };

    return (
        <div className="bg-white/40 backdrop-blur-md p-2 rounded-3xl border-4 border-white shadow-xl flex gap-2">
            {[1, 2, 3].map((lvl) => (
                <motion.button
                    key={lvl}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleLevelChange(lvl as 1 | 2 | 3)}
                    className={`
                        px-4 md:px-8 py-2 md:py-3 rounded-2xl font-black text-lg md:text-xl transition-all
                        ${currentLevel === lvl
                            ? `bg-gradient-to-r ${themes[colorTheme].split(' ').slice(0, 2).join(' ')} text-white shadow-lg scale-105`
                            : `hover:bg-white/50 ${themes[colorTheme].split(' ').slice(2).join(' ')}`}
                    `}
                >
                    {lvl === 1 ? "Mudah" : lvl === 2 ? "Sedang" : "Sulit"}
                </motion.button>
            ))}
        </div>
    );
}
