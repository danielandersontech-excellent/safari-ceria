// src/app/maze/page.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useCallback, useRef } from "react";
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RotateCcw, Trophy, Volume2, Home } from "lucide-react";
import Navigation from "@/components/Navigation";
import Mascot from "@/components/Mascot";
import CelebrationModal from "@/components/CelebrationModal";
import LevelSelector from "@/components/LevelSelector";
import { useGameStore } from "@/store/useGameStore";
import { useGameAudio } from "@/hooks/useAudio";
import confetti from "canvas-confetti";

// Maze cell types
const CELL = {
    EMPTY: 0,
    WALL: 1,
    START: 2,
    END: 3,
    OBSTACLE: 4, // Rocks, thorns
    COLLECTIBLE: 5, // Stars to collect
    DANGER: 6, // Moving danger
};

// Level configurations
const LEVELS = {
    1: {
        name: "Mudah",
        grid: [
            [2, 0, 0, 1, 0],
            [1, 1, 0, 1, 0],
            [0, 0, 0, 0, 5],
            [0, 1, 1, 1, 0],
            [5, 0, 0, 0, 3],
        ],
        stars: 3,
        timeLimit: 60,
    },
    2: {
        name: "Sedang",
        grid: [
            [2, 0, 1, 0, 5, 0, 0],
            [1, 0, 1, 0, 1, 1, 0],
            [0, 0, 0, 0, 0, 0, 0],
            [0, 1, 1, 4, 1, 0, 1],
            [0, 0, 0, 0, 1, 0, 5],
            [1, 1, 0, 1, 1, 0, 0],
            [5, 0, 0, 0, 0, 0, 3],
        ],
        stars: 5,
        timeLimit: 90,
    },
    3: {
        name: "Sulit",
        grid: [
            [2, 0, 1, 0, 5, 0, 1, 0, 0],
            [1, 0, 1, 0, 1, 0, 1, 1, 0],
            [0, 0, 0, 0, 1, 0, 0, 0, 0],
            [0, 1, 1, 4, 1, 1, 4, 0, 1],
            [0, 5, 0, 0, 0, 0, 0, 0, 0],
            [1, 1, 0, 1, 1, 1, 1, 0, 1],
            [0, 0, 0, 0, 6, 0, 0, 0, 5],
            [0, 1, 1, 1, 1, 1, 0, 1, 0],
            [5, 0, 0, 0, 0, 0, 0, 0, 3],
        ],
        stars: 8,
        timeLimit: 120,
    }
};

// Animal characters for the maze
const ANIMALS = [
    { id: "lion", emoji: "🦁", name: "Singa" },
    { id: "rabbit", emoji: "🐰", name: "Kelinci" },
    { id: "tiger", emoji: "🐯", name: "Harimau" },
    { id: "panda", emoji: "🐼", name: "Panda" },
];

export default function MazePage() {
    const [mounted, setMounted] = useState(false);
    const [level, setLevel] = useState<1 | 2 | 3>(1);
    const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 });
    const [collectedStars, setCollectedStars] = useState<string[]>([]);
    const [moves, setMoves] = useState(0);
    const [isWon, setIsWon] = useState(false);
    const [isLost, setIsLost] = useState(false);
    const [selectedAnimal, setSelectedAnimal] = useState(ANIMALS[0]);
    const [showCelebration, setShowCelebration] = useState(false);
    const [timeLeft, setTimeLeft] = useState(60);
    const [dangerPos, setDangerPos] = useState<{x: number, y: number} | null>(null);
    const [mascotMessage, setMascotMessage] = useState("Bantu aku menemukan jalan keluar! 🏃‍♂️");
    const [mascotEmotion, setMascotEmotion] = useState<"happy" | "excited" | "thinking" | "proud">("happy");
    const gameRef = useRef<HTMLDivElement>(null);

    const addStar = useGameStore((state) => state.addStar);
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakText, speakCelebration, playClick, playCorrect, playWrong } = useGameAudio();

    const currentLevel = LEVELS[level];
    const grid = currentLevel.grid;

    // Find start position
    const findStart = useCallback(() => {
        for (let y = 0; y < grid.length; y++) {
            for (let x = 0; x < grid[y].length; x++) {
                if (grid[y][x] === CELL.START) {
                    return { x, y };
                }
            }
        }
        return { x: 0, y: 0 };
    }, [grid]);

    // Find danger position
    const findDanger = useCallback(() => {
        for (let y = 0; y < grid.length; y++) {
            for (let x = 0; x < grid[y].length; x++) {
                if (grid[y][x] === CELL.DANGER) {
                    return { x, y };
                }
            }
        }
        return null;
    }, [grid]);

    // Initialize game
    const initGame = useCallback(() => {
        const start = findStart();
        setPlayerPos(start);
        setCollectedStars([]);
        setMoves(0);
        setIsWon(false);
        setIsLost(false);
        setTimeLeft(currentLevel.timeLimit);
        setDangerPos(findDanger());
        setMascotMessage("Bantu aku menemukan jalan keluar! Hindari rintangan! 🏃‍♂️");
        setMascotEmotion("happy");

        if (soundEnabled) {
            speakText(`Level ${level}. ${currentLevel.name}. Bantu ${selectedAnimal.name} menemukan jalan keluar!`);
        }
    }, [findStart, findDanger, currentLevel, level, selectedAnimal, soundEnabled, speakText]);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (mounted) {
            initGame();
        }
    }, [mounted, level, initGame]);

    // Timer countdown
    useEffect(() => {
        if (!mounted || isWon || isLost) return;

        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    setIsLost(true);
                    if (soundEnabled) {
                        playWrong();
                        speakText("Waktu habis! Coba lagi ya!");
                    }
                    setMascotMessage("Waktu habis! 😢 Ayo coba lagi!");
                    setMascotEmotion("thinking");
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [mounted, isWon, isLost, soundEnabled, playWrong, speakText]);

    // Move danger randomly (for level 3)
    useEffect(() => {
        if (!dangerPos || isWon || isLost) return;

        const moveInterval = setInterval(() => {
            const directions = [
                { dx: 0, dy: -1 },
                { dx: 0, dy: 1 },
                { dx: -1, dy: 0 },
                { dx: 1, dy: 0 },
            ];

            const randomDir = directions[Math.floor(Math.random() * directions.length)];
            const newX = dangerPos.x + randomDir.dx;
            const newY = dangerPos.y + randomDir.dy;

            if (
                newY >= 0 && newY < grid.length &&
                newX >= 0 && newX < grid[0].length &&
                grid[newY][newX] !== CELL.WALL &&
                grid[newY][newX] !== CELL.OBSTACLE
            ) {
                setDangerPos({ x: newX, y: newY });

                // Check collision with player
                if (newX === playerPos.x && newY === playerPos.y) {
                    setIsLost(true);
                    if (soundEnabled) {
                        playWrong();
                        speakText("Kamu tertangkap! Coba lagi!");
                    }
                    setMascotMessage("Aduh! Kamu tertangkap! 😰");
                    setMascotEmotion("thinking");
                }
            }
        }, 1000);

        return () => clearInterval(moveInterval);
    }, [dangerPos, playerPos, grid, isWon, isLost, soundEnabled, playWrong, speakText]);

    // Keyboard controls
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (isWon || isLost) return;

            switch (e.key) {
                case "ArrowUp":
                case "w":
                case "W":
                    movePlayer(0, -1);
                    break;
                case "ArrowDown":
                case "s":
                case "S":
                    movePlayer(0, 1);
                    break;
                case "ArrowLeft":
                case "a":
                case "A":
                    movePlayer(-1, 0);
                    break;
                case "ArrowRight":
                case "d":
                case "D":
                    movePlayer(1, 0);
                    break;
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isWon, isLost, playerPos]);

    const movePlayer = (dx: number, dy: number) => {
        if (isWon || isLost) return;

        const newX = playerPos.x + dx;
        const newY = playerPos.y + dy;

        // Check boundaries
        if (newY < 0 || newY >= grid.length || newX < 0 || newX >= grid[0].length) {
            return;
        }

        const targetCell = grid[newY][newX];

        // Check wall
        if (targetCell === CELL.WALL) {
            if (soundEnabled) playWrong();
            setMascotMessage("Itu tembok! Cari jalan lain! 🧱");
            return;
        }

        // Check obstacle
        if (targetCell === CELL.OBSTACLE) {
            if (soundEnabled) playWrong();
            setMascotMessage("Hati-hati ada rintangan! 🪨");
            return;
        }

        // Check danger collision
        if (dangerPos && newX === dangerPos.x && newY === dangerPos.y) {
            setIsLost(true);
            if (soundEnabled) {
                playWrong();
                speakText("Kamu tertangkap monster! Coba lagi!");
            }
            setMascotMessage("Aduh! Kamu tertangkap! 😰");
            setMascotEmotion("thinking");
            return;
        }

        // Valid move
        if (soundEnabled) playClick();
        setPlayerPos({ x: newX, y: newY });
        setMoves(prev => prev + 1);

        // Check collectible
        if (targetCell === CELL.COLLECTIBLE) {
            const starKey = `${newX}-${newY}`;
            if (!collectedStars.includes(starKey)) {
                setCollectedStars(prev => [...prev, starKey]);
                if (soundEnabled) {
                    playCorrect();
                }
                setMascotMessage("Bagus! Kamu dapat bintang! ⭐");
                setMascotEmotion("excited");
            }
        }

        // Check win
        if (targetCell === CELL.END) {
            setIsWon(true);
            const earnedStars = currentLevel.stars + collectedStars.length;
            addStar(earnedStars);
            setShowCelebration(true);

            if (soundEnabled) {
                playCorrect();
                speakCelebration(`Hore! ${selectedAnimal.name} berhasil keluar! Kamu dapat ${earnedStars} bintang!`);
            }

            confetti({
                particleCount: 150,
                spread: 100,
                origin: { y: 0.6 },
            });
        }
    };

    const handleMoveButton = (dx: number, dy: number) => {
        movePlayer(dx, dy);
    };

    const renderCell = (cell: number, x: number, y: number) => {
        const isPlayer = playerPos.x === x && playerPos.y === y;
        const isDanger = dangerPos && dangerPos.x === x && dangerPos.y === y;
        const starKey = `${x}-${y}`;
        const isCollected = collectedStars.includes(starKey);

        let content = null;
        let bgColor = "bg-green-100";

        switch (cell) {
            case CELL.WALL:
                bgColor = "bg-gradient-to-br from-gray-600 to-gray-800";
                content = <span className="text-xl">🧱</span>;
                break;
            case CELL.START:
                bgColor = "bg-gradient-to-br from-blue-200 to-blue-300";
                content = <span className="text-sm">🚩</span>;
                break;
            case CELL.END:
                bgColor = "bg-gradient-to-br from-yellow-200 to-amber-300";
                content = <motion.span animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="text-xl">🏠</motion.span>;
                break;
            case CELL.OBSTACLE:
                bgColor = "bg-gradient-to-br from-stone-300 to-stone-500";
                content = <span className="text-xl">🪨</span>;
                break;
            case CELL.COLLECTIBLE:
                if (!isCollected) {
                    content = <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} className="text-xl">⭐</motion.span>;
                }
                break;
            case CELL.DANGER:
                bgColor = "bg-red-100";
                break;
        }

        // Danger overlay
        if (isDanger && !isPlayer) {
            content = (
                <motion.span
                    animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 0.5 }}
                    className="text-2xl"
                >
                    👹
                </motion.span>
            );
            bgColor = "bg-red-200";
        }

        // Player overlay
        if (isPlayer) {
            content = (
                <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-2xl"
                >
                    {selectedAnimal.emoji}
                </motion.span>
            );
        }

        return (
            <motion.div
                key={`${x}-${y}`}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: (x + y) * 0.02 }}
                className={`
                    w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12
                    ${bgColor}
                    border border-green-300
                    flex items-center justify-center
                    rounded-lg
                    ${isPlayer ? 'ring-2 ring-blue-400 z-10' : ''}
                `}
            >
                {content}
            </motion.div>
        );
    };

    if (!mounted) {
        return (
            <main className="min-h-screen bg-gradient-to-br from-emerald-100 via-green-50 to-teal-100 flex items-center justify-center">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="text-8xl"
                >
                    🌀
                </motion.div>
            </main>
        );
    }

    return (
        <main className="h-screen bg-gradient-to-br from-emerald-100 via-green-50 to-teal-100 pt-24 pb-6 overflow-auto flex flex-col no-select">
            <Navigation title="🌿 Labirin Rimba" />

            <div className="max-w-4xl mx-auto px-4 flex-1 flex flex-col w-full" ref={gameRef}>
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-4"
                >
                    <h2 className="text-2xl md:text-3xl font-black text-green-800 mb-2">
                        Bantu {selectedAnimal.name} Pulang! 🏠
                    </h2>
                    <p className="text-green-600 font-medium">Temukan jalan keluar dan kumpulkan bintang!</p>
                </motion.div>

                {/* Controls Row */}
                <div className="flex flex-wrap justify-center items-center gap-3 mb-4">
                    <LevelSelector
                        currentLevel={level}
                        onLevelChange={(lvl) => setLevel(lvl)}
                        colorTheme="green"
                    />

                    {/* Timer */}
                    <div className={`px-4 py-2 rounded-full font-bold shadow-lg border-4 border-white
                        ${timeLeft <= 10 ? 'bg-red-500 text-white animate-pulse' : 'bg-white text-gray-700'}`}>
                        ⏱️ {timeLeft}s
                    </div>

                    {/* Moves */}
                    <div className="bg-white px-4 py-2 rounded-full font-bold shadow-lg border-4 border-white">
                        👣 {moves}
                    </div>

                    {/* Stars collected */}
                    <div className="bg-yellow-100 px-4 py-2 rounded-full font-bold shadow-lg border-4 border-yellow-200">
                        ⭐ {collectedStars.length}
                    </div>
                </div>

                {/* Animal Selector */}
                <div className="flex justify-center gap-2 mb-4">
                    {ANIMALS.map((animal) => (
                        <motion.button
                            key={animal.id}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => {
                                setSelectedAnimal(animal);
                                if (soundEnabled) speakText(`Kamu memilih ${animal.name}!`);
                            }}
                            className={`text-3xl p-2 rounded-xl transition-all
                                ${selectedAnimal.id === animal.id 
                                    ? 'bg-green-200 ring-4 ring-green-400' 
                                    : 'bg-white/50 hover:bg-white'}`}
                        >
                            {animal.emoji}
                        </motion.button>
                    ))}
                </div>

                {/* Maze Grid */}
                <div className="flex justify-center mb-4">
                    <div 
                        className="bg-gradient-to-br from-green-200 to-emerald-300 p-3 md:p-4 rounded-2xl shadow-xl border-4 border-green-400"
                        style={{ 
                            display: 'grid', 
                            gridTemplateColumns: `repeat(${grid[0].length}, 1fr)`,
                            gap: '2px'
                        }}
                    >
                        {grid.map((row, y) =>
                            row.map((cell, x) => renderCell(cell, x, y))
                        )}
                    </div>
                </div>

                {/* Mobile Controls */}
                <div className="flex justify-center mb-4">
                    <div className="grid grid-cols-3 gap-2">
                        <div />
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleMoveButton(0, -1)}
                            className="bg-gradient-to-t from-green-500 to-emerald-400 text-white p-3 rounded-xl shadow-lg"
                        >
                            <ArrowUp className="w-6 h-6" />
                        </motion.button>
                        <div />
                        
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleMoveButton(-1, 0)}
                            className="bg-gradient-to-l from-green-500 to-emerald-400 text-white p-3 rounded-xl shadow-lg"
                        >
                            <ArrowLeft className="w-6 h-6" />
                        </motion.button>
                        
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={initGame}
                            className="bg-gradient-to-br from-orange-400 to-red-500 text-white p-3 rounded-xl shadow-lg"
                        >
                            <RotateCcw className="w-6 h-6" />
                        </motion.button>
                        
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleMoveButton(1, 0)}
                            className="bg-gradient-to-r from-green-500 to-emerald-400 text-white p-3 rounded-xl shadow-lg"
                        >
                            <ArrowRight className="w-6 h-6" />
                        </motion.button>
                        
                        <div />
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleMoveButton(0, 1)}
                            className="bg-gradient-to-b from-green-500 to-emerald-400 text-white p-3 rounded-xl shadow-lg"
                        >
                            <ArrowDown className="w-6 h-6" />
                        </motion.button>
                        <div />
                    </div>
                </div>

                {/* Instructions */}
                <div className="text-center text-green-600 text-sm font-medium">
                    💡 Gunakan tombol panah atau keyboard (WASD) untuk bergerak
                </div>

                {/* Lost Overlay */}
                <AnimatePresence>
                    {isLost && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
                        >
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="bg-white rounded-3xl p-8 text-center max-w-sm mx-4"
                            >
                                <span className="text-6xl block mb-4">😢</span>
                                <h3 className="text-2xl font-black text-gray-800 mb-2">Coba Lagi!</h3>
                                <p className="text-gray-600 mb-4">Jangan menyerah, kamu pasti bisa!</p>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={initGame}
                                    className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-full font-bold"
                                >
                                    Main Lagi! 🔄
                                </motion.button>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Mascot */}
            <Mascot
                message={mascotMessage}
                emotion={mascotEmotion}
                position="right"
                size="small"
                autoSpeak={false}
            />

            {/* Celebration Modal */}
            <CelebrationModal
                show={showCelebration}
                score={collectedStars.length + 1}
                totalQuestions={1}
                starsEarned={currentLevel.stars + collectedStars.length}
                title="BERHASIL!"
                message={`${selectedAnimal.name} berhasil pulang dengan ${moves} langkah!`}
                onPlayAgain={() => {
                    setShowCelebration(false);
                    initGame();
                }}
                onContinue={() => {
                    setShowCelebration(false);
                    if (level < 3) setLevel((level + 1) as 1 | 2 | 3);
                }}
                onClose={() => setShowCelebration(false)}
            />
        </main>
    );
}
