// src/app/jejak/page.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useCallback } from "react";
import { Volume2, RefreshCw, ArrowRight, Check, X, Footprints, Eye } from "lucide-react";
import Navigation from "@/components/Navigation";
import Mascot from "@/components/Mascot";
import CelebrationModal from "@/components/CelebrationModal";
import LevelSelector from "@/components/LevelSelector";
import { useGameStore } from "@/store/useGameStore";
import { useGameAudio } from "@/hooks/useAudio";
import confetti from "canvas-confetti";

// Trail types
const TRAIL_ITEMS = [
    { id: "paw", emoji: "🐾", name: "Jejak Kaki" },
    { id: "bone", emoji: "🦴", name: "Tulang" },
    { id: "leaf", emoji: "🍃", name: "Daun" },
    { id: "flower", emoji: "🌸", name: "Bunga" },
    { id: "mushroom", emoji: "🍄", name: "Jamur" },
    { id: "rock", emoji: "🪨", name: "Batu" },
];

// Animals and their trails
const ANIMAL_TRAILS = [
    { 
        animal: { id: "lion", emoji: "🦁", name: "Singa" },
        trailPattern: ["🐾", "🐾", "🦴", "🐾"],
        habitat: "Padang Rumput",
        food: "Daging",
        color: "from-amber-400 to-orange-500"
    },
    { 
        animal: { id: "rabbit", emoji: "🐰", name: "Kelinci" },
        trailPattern: ["🐾", "🥕", "🐾", "🌸"],
        habitat: "Padang Rumput",
        food: "Wortel",
        color: "from-pink-400 to-rose-500"
    },
    { 
        animal: { id: "elephant", emoji: "🐘", name: "Gajah" },
        trailPattern: ["🐾", "🍃", "🐾", "💧"],
        habitat: "Hutan",
        food: "Rumput dan Daun",
        color: "from-gray-400 to-slate-500"
    },
    { 
        animal: { id: "panda", emoji: "🐼", name: "Panda" },
        trailPattern: ["🐾", "🎋", "🐾", "🎋"],
        habitat: "Hutan Bambu",
        food: "Bambu",
        color: "from-emerald-400 to-green-500"
    },
    { 
        animal: { id: "monkey", emoji: "🐵", name: "Monyet" },
        trailPattern: ["🐾", "🍌", "🐾", "🌴"],
        habitat: "Hutan Tropis",
        food: "Pisang",
        color: "from-orange-400 to-amber-500"
    },
];

// Obstacles
const OBSTACLES = [
    { emoji: "🪨", name: "Batu Besar", effect: "Jalan buntu!" },
    { emoji: "💧", name: "Sungai", effect: "Tidak bisa menyeberang!" },
    { emoji: "🌵", name: "Kaktus", effect: "Hati-hati berduri!" },
    { emoji: "🕳️", name: "Lubang", effect: "Jangan jatuh!" },
];

interface TrailStep {
    id: number;
    emoji: string;
    isObstacle: boolean;
    isRevealed: boolean;
    isCorrectPath: boolean;
}

interface GameRound {
    targetAnimal: typeof ANIMAL_TRAILS[0];
    trails: TrailStep[][];
    correctPath: number[];
}

export default function JejakPage() {
    const [mounted, setMounted] = useState(false);
    const [level, setLevel] = useState<1 | 2 | 3>(1);
    const [currentRound, setCurrentRound] = useState<GameRound | null>(null);
    const [selectedPath, setSelectedPath] = useState<number[]>([]);
    const [isComplete, setIsComplete] = useState(false);
    const [isWrong, setIsWrong] = useState(false);
    const [score, setScore] = useState(0);
    const [roundsPlayed, setRoundsPlayed] = useState(0);
    const [showCelebration, setShowCelebration] = useState(false);
    const [showHint, setShowHint] = useState(false);
    const [mascotMessage, setMascotMessage] = useState("Ikuti jejak untuk menemukan hewan! 🔍");
    const [mascotEmotion, setMascotEmotion] = useState<"happy" | "excited" | "thinking" | "proud">("happy");

    const addStar = useGameStore((state) => state.addStar);
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakText, speakCelebration, playClick, playCorrect, playWrong } = useGameAudio();

    const TOTAL_ROUNDS = 5;
    const gridSize = level === 1 ? 3 : level === 2 ? 4 : 5;

    // Generate a new round
    const generateRound = useCallback(() => {
        const targetAnimal = ANIMAL_TRAILS[Math.floor(Math.random() * ANIMAL_TRAILS.length)];
        
        // Create grid
        const trails: TrailStep[][] = [];
        const correctPath: number[] = [];
        
        // Generate correct path first
        let currentCol = Math.floor(Math.random() * gridSize);
        correctPath.push(currentCol);
        
        for (let row = 1; row < gridSize; row++) {
            // Move left, right, or stay
            const move = Math.floor(Math.random() * 3) - 1;
            currentCol = Math.max(0, Math.min(gridSize - 1, currentCol + move));
            correctPath.push(currentCol);
        }
        
        // Fill grid
        for (let row = 0; row < gridSize; row++) {
            trails[row] = [];
            for (let col = 0; col < gridSize; col++) {
                const isCorrectPath = correctPath[row] === col;
                const isObstacle = !isCorrectPath && Math.random() < (level * 0.15);
                
                let emoji = "🐾"; // Default trail
                
                if (isCorrectPath) {
                    // Use animal's trail pattern
                    emoji = targetAnimal.trailPattern[row % targetAnimal.trailPattern.length];
                } else if (isObstacle) {
                    emoji = OBSTACLES[Math.floor(Math.random() * OBSTACLES.length)].emoji;
                } else {
                    // Random wrong trail
                    const wrongTrails = ["❓", "🌿", "🍂", "🪹", "🌾"];
                    emoji = wrongTrails[Math.floor(Math.random() * wrongTrails.length)];
                }
                
                trails[row][col] = {
                    id: row * gridSize + col,
                    emoji,
                    isObstacle,
                    isRevealed: row === 0, // First row always revealed
                    isCorrectPath
                };
            }
        }
        
        setCurrentRound({ targetAnimal, trails, correctPath });
        setSelectedPath([]);
        setIsComplete(false);
        setIsWrong(false);
        setShowHint(false);
        
        if (soundEnabled) {
            speakText(`Temukan jejak ${targetAnimal.animal.name}! ${targetAnimal.animal.name} suka makan ${targetAnimal.food}.`);
        }
        
        setMascotMessage(`Ikuti jejak ${targetAnimal.animal.name}! 🔍 Petunjuk: ${targetAnimal.animal.name} suka ${targetAnimal.food}!`);
        setMascotEmotion("thinking");
        
    }, [gridSize, level, soundEnabled, speakText]);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (mounted) {
            generateRound();
            if (soundEnabled) {
                speakText("Selamat datang di Mencari Jejak! Temukan hewan dengan mengikuti jejaknya!");
            }
        }
    }, [mounted, level]);

    const handleCellClick = (row: number, col: number) => {
        if (!currentRound || isComplete || isWrong) return;
        
        // Can only click on the next row
        if (row !== selectedPath.length) {
            if (soundEnabled) playWrong();
            setMascotMessage("Klik baris selanjutnya! ➡️");
            return;
        }
        
        const cell = currentRound.trails[row][col];
        
        // Check if it's an obstacle
        if (cell.isObstacle) {
            if (soundEnabled) {
                playWrong();
                speakText("Aduh! Ada rintangan!");
            }
            setMascotMessage("Itu rintangan! Pilih jalan lain! 🚧");
            setMascotEmotion("thinking");
            return;
        }
        
        if (soundEnabled) playClick();
        
        // Add to path
        const newPath = [...selectedPath, col];
        setSelectedPath(newPath);
        
        // Reveal next row
        if (row < gridSize - 1) {
            const newTrails = [...currentRound.trails];
            newTrails[row + 1] = newTrails[row + 1].map(cell => ({
                ...cell,
                isRevealed: true
            }));
            setCurrentRound({ ...currentRound, trails: newTrails });
        }
        
        // Check if path is correct so far
        if (col !== currentRound.correctPath[row]) {
            setIsWrong(true);
            if (soundEnabled) {
                playWrong();
                speakText("Ups! Jejak yang salah! Coba lagi!");
            }
            setMascotMessage("Jejak salah! 😅 Coba lagi ya!");
            setMascotEmotion("thinking");
            return;
        }
        
        // Check if complete
        if (newPath.length === gridSize) {
            setIsComplete(true);
            const newScore = score + 1;
            setScore(newScore);
            setRoundsPlayed(prev => prev + 1);
            
            const starsEarned = level;
            addStar(starsEarned);
            
            if (soundEnabled) {
                playCorrect();
                speakCelebration(`Hebat! Kamu menemukan ${currentRound.targetAnimal.animal.name}!`);
            }
            
            setMascotMessage(`Hore! Kamu menemukan ${currentRound.targetAnimal.animal.name}! 🎉`);
            setMascotEmotion("excited");
            
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
            });
            
            // Check if all rounds complete
            if (roundsPlayed + 1 >= TOTAL_ROUNDS) {
                setTimeout(() => {
                    setShowCelebration(true);
                }, 1500);
            }
        } else {
            setMascotMessage("Bagus! Lanjutkan! 👍");
            setMascotEmotion("happy");
        }
    };

    const handleNextRound = () => {
        if (roundsPlayed >= TOTAL_ROUNDS) {
            setShowCelebration(true);
        } else {
            generateRound();
        }
    };

    const handleRetry = () => {
        setSelectedPath([]);
        setIsWrong(false);
        
        // Reset revealed cells
        if (currentRound) {
            const newTrails = currentRound.trails.map((row, rowIndex) => 
                row.map(cell => ({
                    ...cell,
                    isRevealed: rowIndex === 0
                }))
            );
            setCurrentRound({ ...currentRound, trails: newTrails });
        }
        
        setMascotMessage("Coba lagi! Kamu pasti bisa! 💪");
        setMascotEmotion("happy");
    };

    const toggleHint = () => {
        setShowHint(!showHint);
        if (!showHint && soundEnabled) {
            speakText(`Petunjuk: ${currentRound?.targetAnimal.animal.name} tinggal di ${currentRound?.targetAnimal.habitat} dan suka makan ${currentRound?.targetAnimal.food}.`);
        }
    };

    if (!mounted || !currentRound) {
        return (
            <main className="min-h-screen bg-gradient-to-br from-amber-100 via-yellow-50 to-orange-100 flex items-center justify-center">
                <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="text-8xl"
                >
                    🐾
                </motion.div>
            </main>
        );
    }

    return (
        <main className="h-screen bg-gradient-to-br from-amber-100 via-yellow-50 to-orange-100 pt-24 pb-6 overflow-auto flex flex-col no-select">
            <Navigation title="🐾 Mencari Jejak" />

            <div className="max-w-4xl mx-auto px-4 flex-1 flex flex-col w-full">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-4"
                >
                    <h2 className="text-2xl md:text-3xl font-black text-amber-800 mb-2">
                        Ikuti Jejak Hewan! 🔍
                    </h2>
                    <p className="text-amber-600 font-medium">Temukan hewan dengan mengikuti jejak yang benar!</p>
                </motion.div>

                {/* Controls */}
                <div className="flex flex-wrap justify-center items-center gap-3 mb-4">
                    <LevelSelector
                        currentLevel={level}
                        onLevelChange={(lvl) => {
                            setLevel(lvl);
                            setScore(0);
                            setRoundsPlayed(0);
                        }}
                        colorTheme="orange"
                    />

                    <div className="bg-white px-4 py-2 rounded-full font-bold shadow-lg border-4 border-white">
                        🎯 {score}/{TOTAL_ROUNDS}
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={toggleHint}
                        className={`px-4 py-2 rounded-full font-bold shadow-lg border-4 transition-all
                            ${showHint ? 'bg-yellow-400 border-yellow-200 text-white' : 'bg-white border-white text-gray-700'}`}
                    >
                        💡 Petunjuk
                    </motion.button>
                </div>

                {/* Target Animal */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`bg-gradient-to-r ${currentRound.targetAnimal.color} rounded-2xl p-4 mb-4 text-white text-center shadow-xl`}
                >
                    <div className="flex items-center justify-center gap-4">
                        <motion.span
                            animate={{ rotate: [0, -10, 10, 0] }}
                            transition={{ duration: 1, repeat: Infinity }}
                            className="text-5xl"
                        >
                            {currentRound.targetAnimal.animal.emoji}
                        </motion.span>
                        <div className="text-left">
                            <h3 className="text-xl font-black">Cari: {currentRound.targetAnimal.animal.name}</h3>
                            {showHint && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    className="text-sm mt-1 bg-white/20 rounded-lg p-2"
                                >
                                    <p>🏠 Habitat: {currentRound.targetAnimal.habitat}</p>
                                    <p>🍽️ Makanan: {currentRound.targetAnimal.food}</p>
                                </motion.div>
                            )}
                        </div>
                        <button
                            onClick={() => soundEnabled && speakText(`Temukan jejak ${currentRound.targetAnimal.animal.name}!`)}
                            className="bg-white/20 p-2 rounded-full hover:bg-white/30"
                        >
                            <Volume2 className="w-5 h-5" />
                        </button>
                    </div>
                </motion.div>

                {/* Trail Grid */}
                <div className="flex justify-center mb-4">
                    <div className="bg-gradient-to-br from-green-200 to-emerald-300 p-4 rounded-2xl shadow-xl border-4 border-green-400">
                        {/* Start indicator */}
                        <div className="text-center mb-2">
                            <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                                🚩 Mulai dari sini
                            </span>
                        </div>

                        {/* Grid */}
                        <div 
                            className="grid gap-2"
                            style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
                        >
                            {currentRound.trails.map((row, rowIndex) =>
                                row.map((cell, colIndex) => {
                                    const isSelected = selectedPath[rowIndex] === colIndex;
                                    const isNextRow = rowIndex === selectedPath.length;
                                    const isPastRow = rowIndex < selectedPath.length;
                                    
                                    return (
                                        <motion.button
                                            key={cell.id}
                                            initial={{ opacity: 0, scale: 0 }}
                                            animate={{ 
                                                opacity: cell.isRevealed ? 1 : 0.3,
                                                scale: 1
                                            }}
                                            transition={{ delay: (rowIndex + colIndex) * 0.05 }}
                                            whileHover={isNextRow && cell.isRevealed ? { scale: 1.1 } : {}}
                                            whileTap={isNextRow && cell.isRevealed ? { scale: 0.95 } : {}}
                                            onClick={() => handleCellClick(rowIndex, colIndex)}
                                            disabled={!isNextRow || !cell.isRevealed || isComplete || isWrong}
                                            className={`
                                                w-12 h-12 md:w-14 md:h-14 lg:w-16 lg:h-16
                                                rounded-xl text-2xl md:text-3xl
                                                flex items-center justify-center
                                                transition-all duration-200
                                                ${cell.isRevealed ? 'bg-white shadow-md' : 'bg-gray-300'}
                                                ${isSelected && cell.isCorrectPath ? 'ring-4 ring-green-500 bg-green-100' : ''}
                                                ${isSelected && !cell.isCorrectPath ? 'ring-4 ring-red-500 bg-red-100' : ''}
                                                ${isNextRow && cell.isRevealed && !isComplete && !isWrong ? 'hover:ring-4 hover:ring-amber-400 cursor-pointer' : ''}
                                                ${isPastRow && !isSelected ? 'opacity-50' : ''}
                                                ${cell.isObstacle && cell.isRevealed ? 'bg-red-50' : ''}
                                            `}
                                        >
                                            {cell.isRevealed ? (
                                                <motion.span
                                                    animate={isSelected ? { scale: [1, 1.2, 1] } : {}}
                                                >
                                                    {cell.emoji}
                                                </motion.span>
                                            ) : (
                                                <span className="text-gray-400">❓</span>
                                            )}
                                        </motion.button>
                                    );
                                })
                            )}
                        </div>

                        {/* End indicator */}
                        <div className="text-center mt-2">
                            <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                                🏁 Temukan hewannya!
                            </span>
                        </div>
                    </div>
                </div>

                {/* Result / Actions */}
                <div className="text-center">
                    <AnimatePresence mode="wait">
                        {isComplete && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="space-y-3"
                            >
                                <div className="bg-green-100 rounded-2xl p-4 inline-block">
                                    <motion.span
                                        animate={{ scale: [1, 1.3, 1] }}
                                        transition={{ repeat: Infinity, duration: 0.5 }}
                                        className="text-6xl block mb-2"
                                    >
                                        {currentRound.targetAnimal.animal.emoji}
                                    </motion.span>
                                    <p className="text-green-800 font-black text-xl">
                                        🎉 Ketemu! {currentRound.targetAnimal.animal.name}!
                                    </p>
                                </div>
                                
                                {roundsPlayed < TOTAL_ROUNDS && (
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={handleNextRound}
                                        className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 rounded-full font-bold shadow-lg flex items-center gap-2 mx-auto"
                                    >
                                        Hewan Selanjutnya <ArrowRight className="w-5 h-5" />
                                    </motion.button>
                                )}
                            </motion.div>
                        )}

                        {isWrong && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="space-y-3"
                            >
                                <div className="bg-red-100 rounded-2xl p-4 inline-block">
                                    <span className="text-5xl block mb-2">😅</span>
                                    <p className="text-red-800 font-black text-xl">
                                        Ups! Jejak yang salah!
                                    </p>
                                </div>
                                
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={handleRetry}
                                    className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-6 py-3 rounded-full font-bold shadow-lg flex items-center gap-2 mx-auto"
                                >
                                    <RefreshCw className="w-5 h-5" /> Coba Lagi
                                </motion.button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Legend */}
                <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm">
                    <span className="bg-white/80 px-3 py-1 rounded-full">🐾 Jejak</span>
                    <span className="bg-white/80 px-3 py-1 rounded-full">🪨 Rintangan</span>
                    <span className="bg-white/80 px-3 py-1 rounded-full">❓ Belum terungkap</span>
                </div>
            </div>

            {/* Mascot */}
            <Mascot
                message={mascotMessage}
                emotion={mascotEmotion}
                position="left"
                size="small"
                autoSpeak={false}
            />

            {/* Celebration Modal */}
            <CelebrationModal
                show={showCelebration}
                score={score}
                totalQuestions={TOTAL_ROUNDS}
                starsEarned={score * level}
                title="PELACAK HEBAT!"
                onPlayAgain={() => {
                    setShowCelebration(false);
                    setScore(0);
                    setRoundsPlayed(0);
                    generateRound();
                }}
                onClose={() => setShowCelebration(false)}
            />
        </main>
    );
}
