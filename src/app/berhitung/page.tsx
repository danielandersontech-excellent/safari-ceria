// src/app/berhitung/page.tsx
"use client";

import { motion } from "framer-motion";
import { useState, useEffect, useCallback } from "react";
import { Volume2 } from "lucide-react";
import Navigation from "@/components/Navigation";
import LevelSelector from "@/components/LevelSelector";
import CelebrationModal from "@/components/CelebrationModal";
import MathQuestion from "@/components/MathQuestion";
import { useGameStore } from "@/store/useGameStore";
import { useGameAudio } from "@/hooks/useAudio";
import { animals } from "@/data/animals";
import confetti from "canvas-confetti";

interface Question {
    type: "count" | "add";
    items: { emoji: string; name: string; count: number }[];
    targetCount: number;
}

const TOTAL_QUESTIONS = 5;

export default function BerhitungPage() {
    const [mounted, setMounted] = useState(false);
    const [question, setQuestion] = useState<Question | null>(null);
    const [userAnswer, setUserAnswer] = useState<number | null>(null);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [score, setScore] = useState(0);
    const [questionsAnswered, setQuestionsAnswered] = useState(0);
    const [level, setLevel] = useState<1 | 2 | 3>(1);
    const [showCelebration, setShowCelebration] = useState(false);
    const [starsEarned, setStarsEarned] = useState(0);

    const addStar = useGameStore((state) => state.addStar);
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakText, speakCelebration, playClick, playCorrect, playWrong } = useGameAudio();

    const speakQuestion = useCallback((q: Question) => {
        if (!soundEnabled) return;

        setTimeout(() => {
            if (q.type === "count") {
                speakText(`Berapa jumlah ${q.items[0].name}? Hitung ya!`);
            } else {
                speakText(`Berapa ${q.items[0].count} ${q.items[0].name} ditambah ${q.items[1].count} ${q.items[1].name}?`);
            }
        }, 300);
    }, [soundEnabled, speakText]);

    const generateQuestion = useCallback((currentLevel = level) => {
        const type = Math.random() > 0.5 ? "add" : "count";
        const maxSum = currentLevel === 1 ? 10 : currentLevel === 2 ? 15 : 20;

        let newQuestion: Question;

        if (type === "count") {
            const randomAnimal = animals[Math.floor(Math.random() * animals.length)];
            const targetCount = Math.floor(Math.random() * Math.min(maxSum, 10)) + 1;

            newQuestion = {
                type: "count",
                items: [{ emoji: randomAnimal.emoji, name: randomAnimal.name, count: targetCount }],
                targetCount
            };
        } else {
            const animal1 = animals[Math.floor(Math.random() * animals.length)];
            let animal2 = animals[Math.floor(Math.random() * animals.length)];
            while (animal2.id === animal1.id) {
                animal2 = animals[Math.floor(Math.random() * animals.length)];
            }

            const count1 = Math.floor(Math.random() * (maxSum / 2)) + 1;
            const count2 = Math.floor(Math.random() * (maxSum - count1)) + 1;

            newQuestion = {
                type: "add",
                items: [
                    { emoji: animal1.emoji, name: animal1.name, count: count1 },
                    { emoji: animal2.emoji, name: animal2.name, count: count2 }
                ],
                targetCount: count1 + count2
            };
        }

        setQuestion(newQuestion);
        setUserAnswer(null);
        setIsCorrect(null);
        speakQuestion(newQuestion);
    }, [level, speakQuestion]);

    useEffect(() => {
        setMounted(true);
        generateQuestion();
    }, []);

    useEffect(() => {
        if (mounted && soundEnabled) {
            setTimeout(() => {
                speakText("Selamat datang di Taman Berhitung! Ayo hitung bersama!");
            }, 500);
        }
    }, [mounted, soundEnabled, speakText]);

    const checkAnswer = (num: number) => {
        if (isCorrect !== null) return;

        if (soundEnabled) playClick();
        setUserAnswer(num);

        if (question && num === question.targetCount) {
            setIsCorrect(true);
            const newScore = score + 1;
            setScore(newScore);
            const earned = level === 1 ? 1 : level === 2 ? 2 : 3;
            addStar(earned);
            setQuestionsAnswered(prev => prev + 1);

            if (soundEnabled) {
                playCorrect();
                speakCelebration("Hebat! Jawabanmu benar!");
            }

            confetti({
                particleCount: 80,
                spread: 60,
                origin: { y: 0.6 },
                colors: ['#55EFC4', '#00B894', '#81ECEC', '#00CEC9']
            });

            setTimeout(() => {
                if (questionsAnswered + 1 >= TOTAL_QUESTIONS) {
                    setShowCelebration(true);
                }
            }, 1000);
        } else {
            setIsCorrect(false);
            setQuestionsAnswered(prev => prev + 1);

            if (soundEnabled) {
                playWrong();
                speakText(`Ups, jawabannya adalah ${question?.targetCount}. Coba lagi ya!`);
            }

            setTimeout(() => {
                if (questionsAnswered + 1 >= TOTAL_QUESTIONS) {
                    setShowCelebration(true);
                }
            }, 1000);
        }
    };

    const handleNextQuestion = () => {
        if (soundEnabled) playClick();
        if (questionsAnswered >= TOTAL_QUESTIONS) {
            setShowCelebration(true);
        } else {
            generateQuestion();
        }
    };

    const handlePlayAgain = () => {
        setShowCelebration(false);
        setScore(0);
        setQuestionsAnswered(0);
        generateQuestion();
    };

    if (!mounted || !question) {
        return (
            <main className="min-h-screen bg-gradient-to-b from-green-100 via-emerald-50 to-teal-100 flex items-center justify-center">
                <div className="text-center">
                    <span className="text-6xl animate-bounce block mb-4">🔢</span>
                    <p className="text-xl font-bold text-green-600">Menyiapkan Soal...</p>
                </div>
            </main>
        );
    }

    const maxAnswer = level === 1 ? 10 : level === 2 ? 15 : 20;

    return (
        <main className="h-screen bg-gradient-to-b from-green-100 via-emerald-50 to-teal-100 pt-24 pb-6 overflow-auto flex flex-col no-select">
            <Navigation title="🔢 Taman Berhitung" />

            <div className="max-w-4xl mx-auto px-4 flex-1 flex flex-col w-full">

                {/* Header Controls */}
                <div className="flex flex-col md:flex-row justify-center items-center gap-4 mb-6">
                    <LevelSelector
                        currentLevel={level}
                        onLevelChange={(lvl) => {
                            setLevel(lvl);
                            setScore(0);
                            setQuestionsAnswered(0);
                            generateQuestion(lvl);
                        }}
                        colorTheme="green"
                    />

                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-4 bg-white/60 backdrop-blur px-6 py-3 rounded-2xl border-4 border-white shadow-lg">
                            <span className="text-lg">✅</span>
                            <span className="bg-green-500 text-white px-3 py-1 rounded-full font-bold">{score}</span>
                        </div>
                        <div className="bg-white/60 backdrop-blur px-6 py-3 rounded-2xl border-4 border-white shadow-lg">
                            <span className="font-bold text-green-700">📝 {questionsAnswered}/{TOTAL_QUESTIONS}</span>
                        </div>
                    </div>
                </div>

                {/* Main Quiz Area */}
                <motion.div
                    key={score}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white rounded-[2rem] p-6 md:p-8 shadow-xl border-4 border-green-200 flex-1 flex flex-col"
                >
                    {/* Question Title */}
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <h2 className="text-xl md:text-3xl font-black text-center text-gray-800">
                            {question.type === "count" ? "Ayo Hitung! 🧐" : "Penjumlahan 🧠"}
                        </h2>
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => speakQuestion(question)}
                            className="bg-green-100 p-2 rounded-full hover:bg-green-200"
                        >
                            <Volume2 className="w-5 h-5 text-green-600" />
                        </motion.button>
                    </div>

                    <MathQuestion
                        question={question}
                        userAnswer={userAnswer}
                        isCorrect={isCorrect}
                        maxAnswer={maxAnswer}
                        onAnswer={checkAnswer}
                        onNext={handleNextQuestion}
                    />
                </motion.div>
            </div>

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
