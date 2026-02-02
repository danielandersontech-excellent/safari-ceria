// src/app/puzzle/page.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useCallback } from "react";
import { RefreshCw, ArrowRight, Trophy, Volume2, Lightbulb } from "lucide-react";
import Navigation from "@/components/Navigation";
import LevelSelector from "@/components/LevelSelector";
import CelebrationModal from "@/components/CelebrationModal";
import { animals } from "@/data/animals";
import { useGameStore } from "@/store/useGameStore";
import { useGameAudio } from "@/hooks/useAudio";
import confetti from "canvas-confetti";

export default function PuzzlePage() {
    const [mounted, setMounted] = useState(false);
    const [selectedAnimal, setSelectedAnimal] = useState(animals[0]);
    const [pieces, setPieces] = useState<{ id: number; currentPos: number }[]>([]);
    const [isWon, setIsWon] = useState(false);
    const [level, setLevel] = useState<1 | 2 | 3>(1);
    const [firstSelected, setFirstSelected] = useState<number | null>(null);
    const [moveCount, setMoveCount] = useState(0);
    const [showCelebration, setShowCelebration] = useState(false);

    const addStar = useGameStore((state) => state.addStar);
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakText, speakCelebration, playClick, playCorrect } = useGameAudio();

    const initPuzzle = useCallback((currentLevel = level, animal = selectedAnimal) => {
        const rowCount = currentLevel === 1 ? 2 : currentLevel === 2 ? 3 : 4;
        const totalPieces = rowCount * 2;

        const initialPieces = Array.from({ length: totalPieces }).map((_, i) => ({
            id: i,
            currentPos: i
        }));

        let shuffled = [...initialPieces];
        do {
            shuffled = shuffled.sort(() => Math.random() - 0.5);
            shuffled = shuffled.map((p, i) => ({ ...p, currentPos: i }));
        } while (shuffled.every(p => p.currentPos === p.id));

        setPieces(shuffled);
        setIsWon(false);
        setSelectedAnimal(animal);
        setFirstSelected(null);
        setMoveCount(0);

        if (soundEnabled) {
            setTimeout(() => {
                speakText(`Susun gambar ${animal.name}! Tukar posisi kotak!`);
            }, 300);
        }
    }, [level, selectedAnimal, soundEnabled, speakText]);

    useEffect(() => {
        setMounted(true);
        initPuzzle();
    }, []);

    useEffect(() => {
        if (mounted && soundEnabled) {
            setTimeout(() => {
                speakText("Selamat datang di Puzzle Rimba! Susun gambar menjadi utuh!");
            }, 500);
        }
    }, [mounted, soundEnabled, speakText]);

    const swapPieces = (idx1: number, idx2: number) => {
        if (soundEnabled) playClick();
        setMoveCount(prev => prev + 1);

        const newPieces = [...pieces];
        const tempPos = newPieces[idx1].currentPos;
        newPieces[idx1].currentPos = newPieces[idx2].currentPos;
        newPieces[idx2].currentPos = tempPos;

        const sorted = newPieces.sort((a, b) => a.currentPos - b.currentPos);
        setPieces(sorted);

        if (sorted.every(p => p.id === p.currentPos)) {
            setIsWon(true);
            const earned = level === 1 ? 3 : level === 2 ? 5 : 8;
            addStar(earned);

            if (soundEnabled) {
                playCorrect();
                speakCelebration(`Luar biasa! Kamu berhasil menyusun gambar ${selectedAnimal.name}!`);
            }

            confetti({
                particleCount: 150,
                spread: 80,
                origin: { y: 0.5 },
                colors: ['#74B9FF', '#0984E3', '#00CEC9', '#81ECEC']
            });

            setTimeout(() => setShowCelebration(true), 1000);
        }
    };

    const nextAnimal = () => {
        const nextIdx = (animals.indexOf(selectedAnimal) + 1) % animals.length;
        initPuzzle(level, animals[nextIdx]);
    };

    if (!mounted) {
        return (
            <main className="min-h-screen bg-gradient-to-b from-sky-100 via-blue-50 to-indigo-100 flex items-center justify-center">
                <div className="text-center">
                    <span className="text-6xl animate-spin block mb-4">🧩</span>
                    <p className="text-xl font-bold text-blue-600">Menyiapkan Puzzle...</p>
                </div>
            </main>
        );
    }

    const rowCount = level === 1 ? 2 : level === 2 ? 3 : 4;

    return (
        <main className="h-screen bg-gradient-to-b from-sky-100 via-blue-50 to-indigo-100 pt-24 pb-6 overflow-auto flex flex-col no-select">
            <Navigation title="🧩 Puzzle Rimba" />

            <div className="max-w-3xl mx-auto px-4 flex-1 flex flex-col w-full">

                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-4"
                >
                    <div className="flex items-center justify-center gap-3 mb-2">
                        <h2 className="text-xl md:text-3xl font-black text-blue-800">
                            Susun Gambar {selectedAnimal.name}!
                        </h2>
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => {
                                if (soundEnabled) {
                                    speakText(`Susun gambar ${selectedAnimal.name}!`);
                                }
                            }}
                            className="bg-blue-100 p-2 rounded-full hover:bg-blue-200"
                        >
                            <Volume2 className="w-5 h-5 text-blue-600" />
                        </motion.button>
                    </div>

                    <div className="flex flex-col md:flex-row justify-center items-center gap-3 mb-3">
                        <LevelSelector
                            currentLevel={level}
                            onLevelChange={(lvl) => {
                                setLevel(lvl);
                                initPuzzle(lvl, selectedAnimal);
                            }}
                            colorTheme="blue"
                        />

                        <div className="bg-white/60 backdrop-blur px-4 py-2 rounded-xl border-4 border-white shadow-lg">
                            <span className="font-bold text-blue-600">🎯 Gerakan: {moveCount}</span>
                        </div>
                    </div>

                    <div className="flex items-center justify-center gap-2 text-blue-600 font-medium text-sm">
                        <Lightbulb className="w-4 h-4" />
                        <span>Ketuk dua kotak untuk menukar posisinya!</span>
                    </div>
                </motion.div>

                {/* Puzzle Grid */}
                <div className="flex justify-center mb-4 flex-1">
                    <div
                        className="grid gap-2 bg-white p-4 rounded-2xl shadow-xl border-4 border-blue-200 relative"
                        style={{ gridTemplateColumns: `repeat(2, 1fr)` }}
                    >
                        {pieces.map((piece, idx) => {
                            const rowIdx = Math.floor(piece.id / 2);
                            const colIdx = piece.id % 2;
                            const pieceSize = level === 1 ? 'w-24 h-24 md:w-32 md:h-32' : level === 2 ? 'w-20 h-20 md:w-24 md:h-24' : 'w-16 h-16 md:w-20 md:h-20';
                            const fontSize = level === 1 ? '8rem' : level === 2 ? '6rem' : '5rem';

                            const xOffset = ((1 - (2 * colIdx)) / 4) * 100;
                            const yOffset = ((rowCount - 1 - (2 * rowIdx)) / (2 * rowCount)) * 100;

                            return (
                                <motion.button
                                    key={piece.id}
                                    layout
                                    whileHover={!isWon ? { scale: 1.05 } : {}}
                                    whileTap={!isWon ? { scale: 0.95 } : {}}
                                    onClick={() => {
                                        if (isWon) return;
                                        if (firstSelected === null) {
                                            setFirstSelected(idx);
                                            if (soundEnabled) playClick();
                                        } else {
                                            swapPieces(firstSelected, idx);
                                            setFirstSelected(null);
                                        }
                                    }}
                                    className={`
                                        ${pieceSize} rounded-xl overflow-hidden border-4 
                                        relative bg-gradient-to-br from-blue-50 to-sky-50 flex items-center justify-center
                                        ${firstSelected === idx ? "border-yellow-400 ring-4 ring-yellow-200" : "border-white"}
                                        ${isWon ? "border-green-400" : "hover:border-blue-400"}
                                    `}
                                >
                                    <span
                                        className="absolute select-none pointer-events-none"
                                        style={{
                                            fontSize: fontSize,
                                            transform: `translate(${xOffset}%, ${yOffset}%)`
                                        }}
                                    >
                                        {selectedAnimal.emoji}
                                    </span>

                                    <div className="absolute top-1 left-1 bg-white/70 px-2 py-0.5 rounded-full text-xs font-bold text-blue-600">
                                        {isWon ? "✅" : piece.id + 1}
                                    </div>

                                    {firstSelected === idx && (
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            className="absolute inset-0 bg-yellow-400/20 rounded-xl flex items-center justify-center"
                                        >
                                            <span className="text-xl">👆</span>
                                        </motion.div>
                                    )}
                                </motion.button>
                            );
                        })}
                    </div>
                </div>

                {/* Controls */}
                <div className="flex flex-col items-center gap-3">
                    {isWon ? (
                        <motion.button
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={nextAnimal}
                            className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-full text-lg font-bold shadow-xl flex items-center gap-2"
                        >
                            Hewan Selanjutnya! <ArrowRight className="w-5 h-5" />
                        </motion.button>
                    ) : (
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => initPuzzle()}
                            className="flex items-center gap-2 bg-white text-blue-600 px-5 py-2 rounded-full font-bold shadow-lg border-4 border-blue-200"
                        >
                            <RefreshCw className="w-4 h-4" /> Acak Ulang
                        </motion.button>
                    )}

                    {/* Animal selector */}
                    <div className="flex flex-wrap justify-center gap-2">
                        {animals.slice(0, 8).map((animal) => (
                            <motion.button
                                key={animal.id}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => {
                                    if (!isWon) {
                                        initPuzzle(level, animal);
                                    }
                                }}
                                className={`text-2xl p-2 rounded-xl transition-all
                                    ${selectedAnimal.id === animal.id
                                        ? 'bg-blue-200 ring-4 ring-blue-400'
                                        : 'bg-white/50 hover:bg-white'}`}
                            >
                                {animal.emoji}
                            </motion.button>
                        ))}
                    </div>
                </div>
            </div>

            <CelebrationModal
                show={showCelebration}
                score={1}
                totalQuestions={1} // Puzzle is a single task
                starsEarned={level === 1 ? 3 : level === 2 ? 5 : 8}
                onPlayAgain={() => {
                    setShowCelebration(false);
                    initPuzzle();
                }}
                onClose={() => setShowCelebration(false)}
                title="PUZZLE SELESAI!"
                message={`Hebat! Kamu menyusun gambar ${selectedAnimal.name}!`}
            />
        </main >
    );
}
