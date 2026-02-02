// src/components/CelebrationModal.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect } from "react";
import { Star, Trophy, RefreshCw, ArrowRight, Sparkles, PartyPopper } from "lucide-react";
import { useGameAudio } from "@/hooks/useAudio";
import { useGameStore } from "@/store/useGameStore";
import confetti from "canvas-confetti";

interface CelebrationModalProps {
    show: boolean;
    score: number;
    totalQuestions: number;
    starsEarned: number;
    title?: string;
    message?: string;
    onPlayAgain: () => void;
    onContinue?: () => void;
    onClose: () => void;
}

export default function CelebrationModal({
    show,
    score,
    totalQuestions,
    starsEarned,
    title,
    message,
    onPlayAgain,
    onContinue,
    onClose
}: CelebrationModalProps) {
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakCelebration, playCorrect } = useGameAudio();

    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

    // Tentukan pesan berdasarkan skor
    const getResultData = () => {
        if (percentage === 100) {
            return { emoji: "🏆", text: "SEMPURNA!", color: "from-yellow-400 to-amber-500", stars: 5 };
        } else if (percentage >= 80) {
            return { emoji: "🌟", text: "LUAR BIASA!", color: "from-green-400 to-emerald-500", stars: 4 };
        } else if (percentage >= 60) {
            return { emoji: "✨", text: "HEBAT!", color: "from-blue-400 to-cyan-500", stars: 3 };
        } else if (percentage >= 40) {
            return { emoji: "👍", text: "BAGUS!", color: "from-purple-400 to-pink-500", stars: 2 };
        } else {
            return { emoji: "💪", text: "SEMANGAT!", color: "from-orange-400 to-red-500", stars: 1 };
        }
    };

    const resultData = getResultData();

    useEffect(() => {
        if (show) {
            // Play celebration sound
            if (soundEnabled) {
                playCorrect();
                setTimeout(() => {
                    const celebrationText = title || resultData.text;
                    const scoreText = `Kamu mendapat ${score} dari ${totalQuestions} benar!`;
                    const starText = `Dan mendapat ${starsEarned} bintang!`;
                    speakCelebration(`${celebrationText}! ${scoreText} ${starText}`);
                }, 500);
            }

            // Confetti burst
            const duration = 3000;
            const end = Date.now() + duration;

            const frame = () => {
                confetti({
                    particleCount: 7,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0, y: 0.8 },
                    colors: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'],
                });
                confetti({
                    particleCount: 7,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1, y: 0.8 },
                    colors: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'],
                });

                if (Date.now() < end) {
                    requestAnimationFrame(frame);
                }
            };
            frame();
        }
    }, [show, soundEnabled, playCorrect, speakCelebration, score, totalQuestions, starsEarned, title, resultData.text]);

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0, rotate: -10 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0, rotate: 10 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                        className={`bg-gradient-to-br ${resultData.color} max-w-md w-full p-8 rounded-[3rem] shadow-2xl border-8 border-white relative overflow-hidden`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Decorative elements */}
                        <div className="absolute -top-6 -left-6 text-6xl animate-bounce">🎉</div>
                        <div className="absolute -top-6 -right-6 text-6xl animate-bounce" style={{ animationDelay: "0.2s" }}>🎊</div>
                        <div className="absolute -bottom-4 -left-4 text-5xl animate-pulse">⭐</div>
                        <div className="absolute -bottom-4 -right-4 text-5xl animate-pulse" style={{ animationDelay: "0.3s" }}>🌟</div>

                        {/* Main content */}
                        <div className="relative z-10 text-center">
                            {/* Big emoji */}
                            <motion.div
                                animate={{ 
                                    scale: [1, 1.2, 1],
                                    rotate: [0, -10, 10, 0]
                                }}
                                transition={{ repeat: Infinity, duration: 1.5 }}
                                className="text-8xl mb-4"
                            >
                                {resultData.emoji}
                            </motion.div>

                            {/* Title */}
                            <motion.h2
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                className="text-4xl md:text-5xl font-black text-white drop-shadow-lg mb-2"
                            >
                                {title || resultData.text}
                            </motion.h2>

                            {/* Custom message or score */}
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.3 }}
                                className="bg-white/30 backdrop-blur rounded-2xl p-4 mb-4"
                            >
                                {message ? (
                                    <p className="text-xl text-white font-bold">{message}</p>
                                ) : (
                                    <>
                                        <p className="text-2xl text-white font-black mb-1">
                                            Skor: {score}/{totalQuestions}
                                        </p>
                                        <p className="text-white/90 font-bold">
                                            ({percentage}% Benar)
                                        </p>
                                    </>
                                )}
                            </motion.div>

                            {/* Stars earned */}
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.4, type: "spring" }}
                                className="flex items-center justify-center gap-2 bg-white/40 backdrop-blur px-6 py-3 rounded-full mb-6 mx-auto w-fit"
                            >
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                                >
                                    <Star className="w-8 h-8 text-yellow-300 fill-yellow-300" />
                                </motion.div>
                                <span className="text-2xl font-black text-white">+{starsEarned} Bintang!</span>
                            </motion.div>

                            {/* Star rating display */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.5 }}
                                className="flex justify-center gap-2 mb-6"
                            >
                                {[1, 2, 3, 4, 5].map((star, i) => (
                                    <motion.span
                                        key={i}
                                        initial={{ scale: 0, rotate: -180 }}
                                        animate={{ 
                                            scale: i < resultData.stars ? 1 : 0.6,
                                            rotate: 0,
                                            opacity: i < resultData.stars ? 1 : 0.3
                                        }}
                                        transition={{ delay: 0.5 + i * 0.1 }}
                                        className="text-4xl"
                                    >
                                        ⭐
                                    </motion.span>
                                ))}
                            </motion.div>

                            {/* Action buttons */}
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.6 }}
                                className="flex flex-col sm:flex-row gap-3 justify-center"
                            >
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={onPlayAgain}
                                    className="flex items-center justify-center gap-2 bg-white text-gray-800 px-6 py-3 rounded-full font-black text-lg shadow-lg hover:bg-gray-100 transition-colors"
                                >
                                    <RefreshCw className="w-5 h-5" />
                                    Main Lagi!
                                </motion.button>

                                {onContinue && (
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={onContinue}
                                        className="flex items-center justify-center gap-2 bg-white/30 text-white px-6 py-3 rounded-full font-black text-lg shadow-lg hover:bg-white/40 transition-colors border-2 border-white"
                                    >
                                        Lanjut!
                                        <ArrowRight className="w-5 h-5" />
                                    </motion.button>
                                )}
                            </motion.div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
