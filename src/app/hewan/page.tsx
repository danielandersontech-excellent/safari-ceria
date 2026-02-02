// src/app/hewan/page.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useCallback } from "react";
import { Volume2, HelpCircle, BookOpen, Check, X, Sparkles } from "lucide-react";
import Navigation from "@/components/Navigation";
import QuizQuestion from "@/components/QuizQuestion";
import CelebrationModal from "@/components/CelebrationModal";
import { animals } from "@/data/animals";
import { useGameStore } from "@/store/useGameStore";
import { useGameAudio } from "@/hooks/useAudio";
import confetti from "canvas-confetti";

type Mode = "learn" | "quiz";
const TOTAL_QUESTIONS = 5;

export default function HewanPage() {
    const [mounted, setMounted] = useState(false);
    const [mode, setMode] = useState<Mode>("learn");
    const [quizTarget, setQuizTarget] = useState(animals[0]);
    const [showResult, setShowResult] = useState<Record<string, "correct" | "wrong" | null>>({});
    const [score, setScore] = useState(0);
    const [questionsAnswered, setQuestionsAnswered] = useState(0);
    const [selectedAnimal, setSelectedAnimal] = useState<typeof animals[0] | null>(null);
    const [showCelebration, setShowCelebration] = useState(false);
    const [starsEarned, setStarsEarned] = useState(0);

    const addStar = useGameStore((state) => state.addStar);
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakText, speakCelebration, playClick, playCorrect, playWrong, playAnimalSound } = useGameAudio();

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (mounted && soundEnabled) {
            const timer = setTimeout(() => {
                speakText("Selamat datang di Petualangan Rimba! Ketuk kartu hewan untuk belajar!");
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [mounted, soundEnabled, speakText]);

    const generateQuestion = useCallback(() => {
        const randomAnimal = animals[Math.floor(Math.random() * animals.length)];
        setQuizTarget(randomAnimal);
        setShowResult({});

        if (soundEnabled) {
            setTimeout(() => {
                speakText(`Coba temukan hewan ${randomAnimal.name}!`);
            }, 300);
        }
    }, [soundEnabled, speakText]);

    const startQuiz = useCallback(() => {
        setMode("quiz");
        setScore(0);
        setQuestionsAnswered(0);
        setStarsEarned(0);
        generateQuestion();
        setSelectedAnimal(null);

        if (soundEnabled) {
            speakText("Mode Kuis dimulai! Temukan hewan yang disebutkan! Ada 5 soal!");
        }
    }, [generateQuestion, soundEnabled, speakText]);

    const handleCardClick = (animal: typeof animals[0]) => {
        if (soundEnabled) playClick();

        if (mode === "learn") {
            setSelectedAnimal(animal);
            if (soundEnabled) {
                // PERBAIKAN: Mainkan suara hewan asli terlebih dahulu
                playAnimalSound(animal.soundUrl);
                
                // Lalu baru bicara fun fact dengan delay sedikit
                setTimeout(() => {
                    speakText(`${animal.name}. ${animal.funFact}`);
                }, 800); // Delay 800ms agar suara hewan selesai dulu
            }
        } else {
            if (animal.id === quizTarget.id) {
                // CORRECT ANSWER
                setShowResult({ [animal.id]: "correct" });
                const newScore = score + 1;
                setScore(newScore);
                setQuestionsAnswered(prev => prev + 1);

                const earnedNow = 2;
                setStarsEarned(prev => prev + earnedNow);
                addStar(earnedNow);

                if (soundEnabled) {
                    playCorrect();
                    // PERBAIKAN: Mainkan suara hewan saat jawaban benar
                    playAnimalSound(animal.soundUrl);
                    setTimeout(() => {
                        speakCelebration(`Hebat! Itu benar, ${animal.name}!`);
                    }, 600);
                }

                confetti({
                    particleCount: 80,
                    spread: 60,
                    origin: { y: 0.6 },
                    colors: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1'],
                });

                setTimeout(() => {
                    if (questionsAnswered + 1 >= TOTAL_QUESTIONS) {
                        // Quiz complete!
                        setShowCelebration(true);
                    } else {
                        generateQuestion();
                    }
                }, 1500);
            } else {
                // WRONG ANSWER
                setShowResult({ [animal.id]: "wrong" });
                setQuestionsAnswered(prev => prev + 1);

                if (soundEnabled) {
                    playWrong();
                    speakText(`Ups, itu ${animal.name}. Coba lagi ya!`);
                }

                setTimeout(() => {
                    setShowResult({});
                    if (questionsAnswered + 1 >= TOTAL_QUESTIONS) {
                        setShowCelebration(true);
                    }
                }, 800);
            }
        }
    };

    const handlePlayAgain = () => {
        setShowCelebration(false);
        startQuiz();
    };

    if (!mounted) {
        return (
            <main className="min-h-screen bg-gradient-to-b from-amber-100 via-orange-50 to-yellow-100 flex items-center justify-center">
                <motion.div
                    animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="text-center"
                >
                    <span className="text-8xl block mb-4">🦁</span>
                    <p className="text-2xl font-bold text-orange-600">Menyiapkan Rimba...</p>
                </motion.div>
            </main>
        );
    }

    return (
        <main className="h-screen bg-gradient-to-b from-amber-100 via-orange-50 to-yellow-100 pt-24 pb-6 overflow-auto flex flex-col no-select">
            <Navigation title="🦁 Petualangan Rimba" />

            <div className="max-w-7xl mx-auto px-4 w-full flex-1">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-6"
                >
                    <h2 className="text-2xl md:text-4xl font-black text-amber-800 mb-2">Selamat Datang di Rimba! 🌴</h2>
                    <p className="text-base md:text-lg text-amber-700/80 font-medium">Jelajahi hutan dan temukan teman-teman hewan yang lucu!</p>
                </motion.div>

                {/* Mode Toggle */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="flex flex-wrap justify-center gap-3 mb-6"
                >
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                            setMode("learn");
                            setSelectedAnimal(null);
                            if (soundEnabled) {
                                playClick();
                                speakText("Mode Jelajah! Ketuk hewan untuk belajar!");
                            }
                        }}
                        className={`flex items-center gap-2 px-5 py-3 rounded-full font-bold text-base border-4 transition-all shadow-lg
                            ${mode === "learn"
                                ? "bg-gradient-to-r from-green-400 to-emerald-500 text-white border-green-200"
                                : "bg-white text-gray-600 border-gray-200 hover:border-green-300"}`}
                    >
                        <BookOpen className="w-5 h-5" />
                        <span>Jelajah</span>
                        {mode === "learn" && <span>✨</span>}
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={startQuiz}
                        className={`flex items-center gap-2 px-5 py-3 rounded-full font-bold text-base border-4 transition-all shadow-lg
                            ${mode === "quiz"
                                ? "bg-gradient-to-r from-purple-400 to-pink-500 text-white border-purple-200"
                                : "bg-white text-gray-600 border-gray-200 hover:border-purple-300"}`}
                    >
                        <HelpCircle className="w-5 h-5" />
                        <span>Tebak Hewan</span>
                        {mode === "quiz" && <span>🎯</span>}
                    </motion.button>
                </motion.div>

                {/* Selected Animal Detail (Learn Mode) */}
                <AnimatePresence>
                    {selectedAnimal && mode === "learn" && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="mb-6 bg-white rounded-2xl p-4 md:p-6 shadow-xl border-4 border-amber-200 relative"
                        >
                            <button
                                onClick={() => setSelectedAnimal(null)}
                                className="absolute top-3 right-3 bg-gray-100 hover:bg-gray-200 p-2 rounded-full"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>

                            <div className="flex flex-col md:flex-row items-center gap-4">
                                <motion.span
                                    animate={{ y: [0, -10, 0], rotate: [0, -5, 5, 0] }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                    className={`text-6xl md:text-8xl p-4 md:p-6 rounded-full ${selectedAnimal.bgColor}`}
                                >
                                    {selectedAnimal.emoji}
                                </motion.span>

                                <div className="flex-1 text-center md:text-left">
                                    <h3 className="text-2xl md:text-3xl font-black text-gray-800 mb-2 flex items-center justify-center md:justify-start gap-3">
                                        {selectedAnimal.name}
                                        <button
                                            onClick={() => {
                                                if (soundEnabled) {
                                                    // PERBAIKAN: Mainkan suara hewan asli
                                                    playAnimalSound(selectedAnimal.soundUrl);
                                                    setTimeout(() => {
                                                        speakText(`${selectedAnimal.name}. ${selectedAnimal.funFact}`);
                                                    }, 800);
                                                }
                                            }}
                                            className="bg-amber-100 p-2 rounded-full hover:bg-amber-200"
                                        >
                                            <Volume2 className="w-5 h-5 text-amber-600" />
                                        </button>
                                    </h3>

                                    <div className="bg-amber-50 p-4 rounded-xl border-2 border-dashed border-amber-200">
                                        <h4 className="font-bold text-amber-800 mb-1 flex items-center gap-2">
                                            <Sparkles className="w-4 h-4" /> Tahukah Kamu?
                                        </h4>
                                        <p className="text-base md:text-lg text-amber-900 font-medium">
                                            {selectedAnimal.funFact}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Quiz Target Display */}
                <AnimatePresence>
                    {mode === "quiz" && (
                        <QuizQuestion
                            targetAnimal={quizTarget}
                            score={score}
                            totalQuestions={TOTAL_QUESTIONS}
                        />
                    )}
                </AnimatePresence>

                {/* Animal Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                    {animals.map((animal, index) => (
                        <motion.div
                            key={animal.id}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.05 }}
                            whileHover={{ scale: 1.05, y: -8 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleCardClick(animal)}
                            className={`
                                relative ${animal.bgColor} rounded-2xl p-4
                                cursor-pointer border-4 border-white shadow-lg
                                flex flex-col items-center justify-center
                                min-h-[140px] md:min-h-[180px] transition-all
                                ${selectedAnimal?.id === animal.id ? "ring-4 ring-amber-400" : ""}
                                ${showResult[animal.id] === "correct" ? "ring-4 ring-green-400" : ""}
                                ${showResult[animal.id] === "wrong" ? "ring-4 ring-red-400" : ""}
                            `}
                        >
                            <AnimatePresence>
                                {showResult[animal.id] === "correct" && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        exit={{ scale: 0 }}
                                        className="absolute -top-2 -right-2 bg-green-500 p-2 rounded-full shadow-lg z-20"
                                    >
                                        <Check className="w-5 h-5 text-white stroke-[3px]" />
                                    </motion.div>
                                )}
                                {showResult[animal.id] === "wrong" && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        exit={{ scale: 0 }}
                                        className="absolute -top-2 -right-2 bg-red-500 p-2 rounded-full shadow-lg z-20"
                                    >
                                        <X className="w-5 h-5 text-white stroke-[3px]" />
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <span className="text-5xl md:text-6xl mb-2">{animal.emoji}</span>
                            <h3 className="text-base md:text-lg font-black text-gray-800 bg-white/50 px-3 py-1 rounded-full">
                                {animal.name}
                            </h3>

                            {mode === "learn" && (
                                <div className="absolute bottom-2 left-2 bg-white/70 p-1 rounded-full">
                                    <Volume2 className="w-3 h-3 text-gray-400" />
                                </div>
                            )}
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Celebration Modal */}
            <CelebrationModal
                show={showCelebration}
                score={score}
                totalQuestions={TOTAL_QUESTIONS}
                starsEarned={starsEarned}
                onPlayAgain={handlePlayAgain}
                onClose={() => setShowCelebration(false)}
            />
        </main>
    );
}