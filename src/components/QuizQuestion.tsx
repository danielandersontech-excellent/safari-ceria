// src/components/QuizQuestion.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Volume2 } from "lucide-react";
import { Animal } from "@/data/animals";
import { useGameAudio } from "@/hooks/useAudio";
import { useGameStore } from "@/store/useGameStore";

interface QuizQuestionProps {
    targetAnimal: Animal | null;
    score: number;
    totalQuestions: number;
}

export default function QuizQuestion({
    targetAnimal,
    score,
    totalQuestions
}: QuizQuestionProps) {
    const { speakText } = useGameAudio();
    const soundEnabled = useGameStore((state) => state.soundEnabled);

    if (!targetAnimal) return null;

    const handleSpeak = () => {
        if (soundEnabled) {
            speakText(`Coba temukan ${targetAnimal.name}!`);
        }
    };

    return (
        <motion.div
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            className="text-center mb-8"
        >
            {/* Score Display */}
            <motion.div
                className="flex items-center justify-center gap-4 mb-4"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
            >
                <div className="bg-white/90 backdrop-blur px-6 py-2 rounded-full shadow-lg">
                    <span className="text-lg font-bold text-gray-700">
                        Skor:
                    </span>
                    <AnimatePresence mode="wait">
                        <motion.span
                            key={score}
                            initial={{ y: -20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 20, opacity: 0 }}
                            className="text-2xl font-bold text-green-500 ml-2"
                        >
                            {score}
                        </motion.span>
                    </AnimatePresence>
                    <span className="text-lg text-gray-500">
                        /{totalQuestions}
                    </span>
                </div>

                {/* Stars Display */}
                <div className="flex gap-1">
                    {[...Array(totalQuestions)].map((_, i) => (
                        <motion.span
                            key={i}
                            initial={{ rotate: -180, opacity: 0 }}
                            animate={{
                                rotate: 0,
                                opacity: i < score ? 1 : 0.3,
                                scale: i < score ? [1, 1.3, 1] : 1
                            }}
                            transition={{ delay: i * 0.1 }}
                            className="text-3xl"
                        >
                            ⭐
                        </motion.span>
                    ))}
                </div>
            </motion.div>

            {/* Question */}
            <motion.div
                className="bg-gradient-to-r from-purple-500 to-pink-500 
                   text-white px-8 py-6 rounded-3xl shadow-xl
                   inline-flex items-center gap-3"
                animate={{
                    scale: [1, 1.02, 1],
                }}
                transition={{
                    repeat: Infinity,
                    duration: 2,
                    ease: "easeInOut"
                }}
            >
                <div>
                    <h2 className="text-2xl md:text-3xl font-bold mb-2">
                        🔍 Tebak Hewan!
                    </h2>
                    <p className="text-xl md:text-2xl">
                        Dimana <span className="font-black underline decoration-wavy decoration-yellow-300">
                            {targetAnimal.name}
                        </span>?
                        <motion.span
                            animate={{ rotate: [0, 20, -20, 0] }}
                            transition={{ repeat: Infinity, duration: 0.5 }}
                            className="inline-block ml-2"
                        >
                            🤔
                        </motion.span>
                    </p>
                </div>

                {/* Sound Button */}
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleSpeak}
                    className="bg-white/20 p-3 rounded-full hover:bg-white/30 transition-colors"
                >
                    <Volume2 className="w-6 h-6 text-white" />
                </motion.button>
            </motion.div>
        </motion.div>
    );
}
