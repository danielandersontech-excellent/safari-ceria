// src/components/FunFact.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Lightbulb, X, Volume2 } from "lucide-react";
import { Animal } from "@/data/animals";
import { useGameAudio } from "@/hooks/useAudio";
import { useGameStore } from "@/store/useGameStore";

interface FunFactProps {
    animal: Animal | null;
    onClose: () => void;
}

export default function FunFact({ animal, onClose }: FunFactProps) {
    const { speakText } = useGameAudio();
    const soundEnabled = useGameStore((state) => state.soundEnabled);

    const handleSpeak = () => {
        if (animal && soundEnabled) {
            speakText(`${animal.name}. ${animal.funFact}`);
        }
    };

    return (
        <AnimatePresence>
            {animal && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 
                     flex items-center justify-center p-4"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0, rotate: -10 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0, rotate: 10 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                        className={`
                            ${animal.bgColor}
                            max-w-md w-full p-8 rounded-3xl shadow-2xl
                            border-4 border-white relative
                        `}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Close Button */}
                        <motion.button
                            whileHover={{ scale: 1.1, rotate: 90 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={onClose}
                            className="absolute top-4 right-4 bg-white/80 p-2 rounded-full
                                shadow-md hover:bg-white transition-colors"
                        >
                            <X className="w-5 h-5 text-gray-600" />
                        </motion.button>

                        {/* Animal Emoji */}
                        <motion.div
                            animate={{
                                y: [0, -10, 0],
                                rotate: [0, -5, 5, 0]
                            }}
                            transition={{
                                repeat: Infinity,
                                duration: 2,
                                ease: "easeInOut"
                            }}
                            className="text-center mb-4"
                        >
                            <span className="text-8xl">{animal.emoji}</span>
                        </motion.div>

                        {/* Animal Name with Sound Button */}
                        <div className="flex items-center justify-center gap-3 mb-4">
                            <h3 className="text-3xl font-bold text-center text-gray-800">
                                {animal.name}
                            </h3>
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={handleSpeak}
                                className="bg-white/80 p-2 rounded-full shadow-md hover:bg-white transition-colors"
                            >
                                <Volume2 className="w-6 h-6 text-blue-500" />
                            </motion.button>
                        </div>

                        {/* Fun Fact */}
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white/80 rounded-2xl p-4 shadow-inner"
                        >
                            <div className="flex items-start gap-3">
                                <motion.div
                                    animate={{ rotate: [0, 15, -15, 0] }}
                                    transition={{ repeat: Infinity, duration: 2 }}
                                >
                                    <Lightbulb className="w-8 h-8 text-yellow-500 flex-shrink-0" />
                                </motion.div>
                                <div>
                                    <p className="text-sm font-bold text-gray-500 mb-1">
                                        Tahukah Kamu? 🤓
                                    </p>
                                    <p className="text-lg text-gray-700 font-medium">
                                        {animal.funFact}
                                    </p>
                                </div>
                            </div>
                        </motion.div>

                        {/* Decorative Elements */}
                        <div className="absolute -top-4 -left-4 text-4xl animate-bounce">
                            ✨
                        </div>
                        <div className="absolute -bottom-4 -right-4 text-4xl animate-bounce delay-150">
                            🌟
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
