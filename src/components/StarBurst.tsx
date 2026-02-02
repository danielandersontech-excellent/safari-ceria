// src/components/StarBurst.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect } from "react";
import { useGameAudio } from "@/hooks/useAudio";
import { useGameStore } from "@/store/useGameStore";

interface StarBurstProps {
    show: boolean;
    message?: string;
}

export default function StarBurst({ show, message = "HEBAT!" }: StarBurstProps) {
    const { speakCelebration, playCorrect } = useGameAudio();
    const soundEnabled = useGameStore((state) => state.soundEnabled);

    useEffect(() => {
        if (show && soundEnabled) {
            playCorrect();
            setTimeout(() => {
                speakCelebration(message);
            }, 300);
        }
    }, [show, soundEnabled, playCorrect, speakCelebration, message]);

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    {/* Big Star in Center */}
                    <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{
                            scale: [0, 1.5, 1],
                            rotate: [0, 360],
                        }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ duration: 0.5 }}
                        className="text-9xl"
                    >
                        ⭐
                    </motion.div>

                    {/* Flying Stars */}
                    {[...Array(12)].map((_, i) => {
                        const angle = (i / 12) * 360;
                        const rad = (angle * Math.PI) / 180;
                        const x = Math.cos(rad) * 200;
                        const y = Math.sin(rad) * 200;

                        return (
                            <motion.span
                                key={i}
                                className="absolute text-4xl"
                                initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                                animate={{
                                    x: x,
                                    y: y,
                                    scale: [0, 1.5, 0],
                                    opacity: [1, 1, 0],
                                    rotate: 360,
                                }}
                                transition={{
                                    duration: 1,
                                    delay: i * 0.05,
                                    ease: "easeOut",
                                }}
                            >
                                {i % 3 === 0 ? "⭐" : i % 3 === 1 ? "🌟" : "✨"}
                            </motion.span>
                        );
                    })}

                    {/* Message Text */}
                    <motion.div
                        className="absolute top-1/3 left-1/2 -translate-x-1/2"
                        initial={{ y: 50, opacity: 0, scale: 0 }}
                        animate={{
                            y: 0,
                            opacity: 1,
                            scale: [0, 1.2, 1],
                        }}
                        exit={{ y: -50, opacity: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <span className="text-5xl md:text-7xl font-black text-transparent 
                           bg-clip-text bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-500
                           drop-shadow-lg">
                            {message} 🎉
                        </span>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
