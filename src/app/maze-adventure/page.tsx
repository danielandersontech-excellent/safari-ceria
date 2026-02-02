// src/app/maze-adventure/page.tsx
// LABIRIN PETUALANGAN - Dengan Animasi Seperti Video
"use client";

import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { useState, useEffect, useCallback, useRef } from "react";
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RotateCcw, Volume2, Star, Zap } from "lucide-react";
import Navigation from "@/components/Navigation";
import { useGameStore } from "@/store/useGameStore";
import { useGameAudio } from "@/hooks/useAudio";
import confetti from "canvas-confetti";

// ============ STORY DATA ============
const STORY_CHAPTERS = [
    {
        id: 1,
        title: "Kelinci Tersesat",
        character: "🐰",
        characterName: "Buni",
        bgGradient: "from-green-200 via-emerald-100 to-teal-200",
        intro: [
            { text: "Di suatu pagi yang cerah...", emoji: "🌅", duration: 2500 },
            { text: "Buni si Kelinci pergi mencari wortel.", emoji: "🥕", duration: 2500 },
            { text: "Tapi dia tersesat di hutan!", emoji: "😰", duration: 2500 },
            { text: "Bantu Buni menemukan jalan pulang!", emoji: "🏠", duration: 2500 },
        ],
        maze: [
            [2, 0, 0, 1, 5, 0, 0],
            [1, 1, 0, 1, 1, 1, 0],
            [0, 0, 0, 0, 0, 0, 0],
            [0, 1, 1, 1, 1, 0, 1],
            [0, 0, 5, 0, 0, 0, 0],
            [1, 0, 1, 1, 1, 1, 0],
            [5, 0, 0, 0, 0, 0, 3],
        ],
        goal: "🏠",
        goalName: "Rumah Buni",
        collectibles: "🥕",
        collectibleName: "wortel",
        obstacles: { emoji: "🌳", name: "Pohon" },
        outro: [
            { text: "HORE! Buni sampai di rumah!", emoji: "🎉", duration: 2500 },
            { text: "Terima kasih sudah membantu!", emoji: "🐰", duration: 2500 },
            { text: "Buni memberikanmu hadiah istimewa!", emoji: "🎁", duration: 2500 },
        ],
    },
    {
        id: 2,
        title: "Petualangan Beruang",
        character: "🐻",
        characterName: "Bruno",
        bgGradient: "from-amber-200 via-yellow-100 to-orange-200",
        intro: [
            { text: "Bruno si Beruang sangat lapar...", emoji: "🐻", duration: 2500 },
            { text: "Dia mencium bau madu yang lezat!", emoji: "🍯", duration: 2500 },
            { text: "Tapi jalannya penuh rintangan!", emoji: "🪨", duration: 2500 },
            { text: "Bantu Bruno menemukan madu!", emoji: "✨", duration: 2500 },
        ],
        maze: [
            [2, 0, 1, 0, 0, 5, 0, 0],
            [0, 0, 1, 0, 1, 1, 1, 0],
            [0, 1, 0, 0, 0, 0, 0, 0],
            [0, 1, 0, 1, 1, 1, 0, 1],
            [0, 0, 0, 0, 5, 0, 0, 0],
            [1, 1, 1, 0, 1, 1, 0, 1],
            [0, 0, 0, 0, 0, 0, 0, 5],
            [0, 1, 1, 1, 1, 0, 1, 3],
        ],
        goal: "🍯",
        goalName: "Pot Madu",
        collectibles: "🫐",
        collectibleName: "blueberry",
        obstacles: { emoji: "🪨", name: "Batu" },
        outro: [
            { text: "YAY! Bruno menemukan madunya!", emoji: "🍯", duration: 2500 },
            { text: "Mmmm... Madu yang sangat lezat!", emoji: "😋", duration: 2500 },
            { text: "Bruno memberikan sebagian untukmu!", emoji: "🎁", duration: 2500 },
        ],
    },
    {
        id: 3,
        title: "Penyu Menuju Laut",
        character: "🐢",
        characterName: "Tito",
        bgGradient: "from-blue-200 via-cyan-100 to-sky-200",
        intro: [
            { text: "Tito si Penyu baru saja menetas!", emoji: "🥚", duration: 2500 },
            { text: "Dia harus sampai ke laut dengan selamat!", emoji: "🌊", duration: 2500 },
            { text: "Hati-hati dengan kepiting!", emoji: "🦀", duration: 2500 },
            { text: "Bantu Tito menuju laut!", emoji: "🐢", duration: 2500 },
        ],
        maze: [
            [2, 0, 0, 0, 1, 0, 0, 0, 0],
            [1, 1, 1, 0, 1, 0, 1, 1, 0],
            [0, 5, 0, 0, 0, 0, 0, 0, 0],
            [0, 1, 1, 1, 1, 1, 1, 0, 1],
            [0, 0, 0, 0, 5, 0, 0, 0, 0],
            [1, 0, 1, 0, 1, 0, 1, 1, 0],
            [0, 0, 1, 0, 0, 0, 0, 5, 0],
            [0, 1, 1, 1, 0, 1, 0, 1, 0],
            [0, 0, 0, 0, 0, 1, 0, 0, 3],
        ],
        goal: "🌊",
        goalName: "Laut",
        collectibles: "🐚",
        collectibleName: "kerang",
        obstacles: { emoji: "🏝️", name: "Pasir" },
        outro: [
            { text: "SPLASH! Tito berhasil sampai ke laut!", emoji: "🌊", duration: 2500 },
            { text: "Tito berenang dengan gembira!", emoji: "🐢", duration: 2500 },
            { text: "Terima kasih, pahlawanku!", emoji: "🦸", duration: 2500 },
        ],
    },
];

// Cell types
const CELL = {
    EMPTY: 0,
    WALL: 1,
    START: 2,
    END: 3,
    COLLECTIBLE: 5,
};

// ============ KOMPONEN STORY CUTSCENE ============
function StoryCutscene({ 
    slides, 
    onComplete,
    character,
    bgGradient
}: { 
    slides: { text: string; emoji: string; duration: number }[],
    onComplete: () => void,
    character: string,
    bgGradient: string
}) {
    const [currentSlide, setCurrentSlide] = useState(0);
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakText } = useGameAudio();

    useEffect(() => {
        if (soundEnabled && currentSlide < slides.length) {
            speakText(slides[currentSlide].text);
        }

        if (currentSlide < slides.length) {
            const timer = setTimeout(() => {
                setCurrentSlide(prev => prev + 1);
            }, slides[currentSlide].duration);
            return () => clearTimeout(timer);
        } else {
            setTimeout(onComplete, 500);
        }
    }, [currentSlide, slides, onComplete, soundEnabled, speakText]);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-50 bg-gradient-to-br ${bgGradient} flex items-center justify-center`}
        >
            <div className="max-w-2xl mx-4 text-center">
                {/* Animated Background Elements */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    {[...Array(10)].map((_, i) => (
                        <motion.span
                            key={i}
                            className="absolute text-4xl opacity-20"
                            style={{ 
                                left: `${Math.random() * 100}%`, 
                                top: `${Math.random() * 100}%` 
                            }}
                            animate={{ 
                                y: [0, -30, 0],
                                rotate: [0, 10, -10, 0],
                                scale: [1, 1.2, 1]
                            }}
                            transition={{ 
                                duration: 3 + Math.random() * 2, 
                                repeat: Infinity,
                                delay: Math.random() * 2
                            }}
                        >
                            ✨
                        </motion.span>
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    {currentSlide < slides.length && (
                        <motion.div
                            key={currentSlide}
                            initial={{ opacity: 0, scale: 0.8, y: 50 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 1.2, y: -50 }}
                            transition={{ type: "spring", stiffness: 300, damping: 25 }}
                            className="relative z-10"
                        >
                            {/* Main Character Walking Animation */}
                            <motion.div
                                animate={{ 
                                    x: [-20, 20, -20],
                                    y: [0, -10, 0],
                                }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="text-9xl mb-6"
                            >
                                {slides[currentSlide].emoji}
                            </motion.div>

                            {/* Story Text with Typing Effect */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="bg-white/80 backdrop-blur-sm rounded-3xl px-8 py-6 shadow-2xl border-4 border-white"
                            >
                                <p className="text-2xl md:text-4xl font-black text-gray-800 leading-relaxed">
                                    {slides[currentSlide].text}
                                </p>
                            </motion.div>

                            {/* Progress bar */}
                            <motion.div 
                                className="mt-6 h-2 bg-white/30 rounded-full overflow-hidden max-w-xs mx-auto"
                            >
                                <motion.div
                                    initial={{ width: "0%" }}
                                    animate={{ width: "100%" }}
                                    transition={{ duration: slides[currentSlide].duration / 1000, ease: "linear" }}
                                    className="h-full bg-white rounded-full"
                                />
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Character thumbnail */}
                <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="fixed bottom-8 left-8 bg-white rounded-full p-4 shadow-xl"
                >
                    <span className="text-5xl">{character}</span>
                </motion.div>

                {/* Skip button */}
                <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    onClick={onComplete}
                    className="fixed bottom-8 right-8 px-6 py-3 bg-white/80 backdrop-blur text-gray-700 rounded-full font-bold hover:bg-white transition-colors shadow-lg"
                >
                    Lewati →
                </motion.button>
            </div>
        </motion.div>
    );
}

// ============ KOMPONEN ANIMATED CHARACTER ============
function AnimatedCharacter({ 
    emoji, 
    position, 
    cellSize,
    isMoving,
    direction
}: { 
    emoji: string,
    position: { x: number, y: number },
    cellSize: number,
    isMoving: boolean,
    direction: string
}) {
    const controls = useAnimation();

    useEffect(() => {
        if (isMoving) {
            // Bounce animation while moving
            controls.start({
                y: [0, -5, 0],
                transition: { duration: 0.2 }
            });
        }
    }, [position, isMoving, controls]);

    // Rotation based on direction
    const rotations: Record<string, number> = {
        up: 0,
        down: 180,
        left: -90,
        right: 90,
    };

    return (
        <motion.div
            initial={{ scale: 0 }}
            animate={{ 
                scale: 1,
                left: position.x * cellSize,
                top: position.y * cellSize,
            }}
            transition={{ 
                type: "spring", 
                stiffness: 500, 
                damping: 30,
                mass: 0.5
            }}
            className="absolute z-20 flex items-center justify-center"
            style={{ 
                width: cellSize, 
                height: cellSize,
            }}
        >
            <motion.div
                animate={controls}
                className="relative"
            >
                {/* Shadow */}
                <motion.div
                    animate={{ scale: isMoving ? [1, 0.8, 1] : 1 }}
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-2 bg-black/20 rounded-full blur-sm"
                />
                
                {/* Character */}
                <motion.span 
                    animate={{ 
                        rotate: isMoving ? [0, -10, 10, 0] : 0,
                        scale: isMoving ? [1, 1.1, 1] : 1
                    }}
                    transition={{ duration: 0.3 }}
                    className="text-3xl md:text-4xl drop-shadow-lg relative z-10"
                >
                    {emoji}
                </motion.span>

                {/* Movement particles */}
                {isMoving && (
                    <motion.div
                        initial={{ opacity: 1, scale: 1 }}
                        animate={{ opacity: 0, scale: 2 }}
                        transition={{ duration: 0.3 }}
                        className="absolute inset-0 flex items-center justify-center"
                    >
                        <span className="text-xl">💨</span>
                    </motion.div>
                )}
            </motion.div>
        </motion.div>
    );
}

// ============ KOMPONEN MAZE CELL ============
function MazeCell({ 
    type, 
    cellSize, 
    chapter,
    isCollected,
    isGoal,
    x,
    y
}: { 
    type: number,
    cellSize: number,
    chapter: typeof STORY_CHAPTERS[0],
    isCollected: boolean,
    isGoal: boolean,
    x: number,
    y: number
}) {
    let content = null;
    let bgClass = "bg-green-100";

    switch (type) {
        case CELL.WALL:
            bgClass = "bg-green-800";
            content = (
                <motion.span 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: (x + y) * 0.02 }}
                    className="text-xl md:text-2xl"
                >
                    {chapter.obstacles.emoji}
                </motion.span>
            );
            break;
        case CELL.START:
            bgClass = "bg-blue-200";
            content = <span className="text-lg">🚩</span>;
            break;
        case CELL.END:
            bgClass = "bg-yellow-200";
            content = (
                <motion.span 
                    animate={{ 
                        scale: [1, 1.2, 1],
                        rotate: [0, -5, 5, 0]
                    }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="text-2xl md:text-3xl"
                >
                    {chapter.goal}
                </motion.span>
            );
            break;
        case CELL.COLLECTIBLE:
            if (!isCollected) {
                content = (
                    <motion.span 
                        animate={{ 
                            y: [0, -5, 0],
                            rotate: [0, 10, -10, 0]
                        }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="text-xl md:text-2xl"
                    >
                        {chapter.collectibles}
                    </motion.span>
                );
            }
            break;
    }

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: (x + y) * 0.02 }}
            className={`${bgClass} border border-green-300/50 flex items-center justify-center rounded-lg`}
            style={{ width: cellSize, height: cellSize }}
        >
            {content}
        </motion.div>
    );
}

// ============ MAIN COMPONENT ============
export default function MazeAdventurePage() {
    const [mounted, setMounted] = useState(false);
    const [currentChapterIndex, setCurrentChapterIndex] = useState(0);
    const [gamePhase, setGamePhase] = useState<"intro" | "playing" | "outro" | "complete">("intro");
    const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 });
    const [collectedItems, setCollectedItems] = useState<string[]>([]);
    const [moves, setMoves] = useState(0);
    const [isMoving, setIsMoving] = useState(false);
    const [moveDirection, setMoveDirection] = useState("down");
    const [showControls, setShowControls] = useState(true);

    const addStar = useGameStore((state) => state.addStar);
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakText, playClick, playCorrect, playWrong } = useGameAudio();

    const chapter = STORY_CHAPTERS[currentChapterIndex];
    const maze = chapter.maze;
    const gridSize = maze.length;
    const cellSize = Math.min(45, Math.floor((window?.innerWidth || 400) / (gridSize + 2)));

    // Find start position
    const findStart = useCallback(() => {
        for (let y = 0; y < maze.length; y++) {
            for (let x = 0; x < maze[y].length; x++) {
                if (maze[y][x] === CELL.START) {
                    return { x, y };
                }
            }
        }
        return { x: 0, y: 0 };
    }, [maze]);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (mounted && gamePhase === "playing") {
            const start = findStart();
            setPlayerPos(start);
            setCollectedItems([]);
            setMoves(0);
        }
    }, [mounted, gamePhase, findStart]);

    // Keyboard controls
    useEffect(() => {
        if (gamePhase !== "playing") return;

        const handleKeyDown = (e: KeyboardEvent) => {
            switch (e.key) {
                case "ArrowUp":
                case "w":
                case "W":
                    movePlayer(0, -1, "up");
                    break;
                case "ArrowDown":
                case "s":
                case "S":
                    movePlayer(0, 1, "down");
                    break;
                case "ArrowLeft":
                case "a":
                case "A":
                    movePlayer(-1, 0, "left");
                    break;
                case "ArrowRight":
                case "d":
                case "D":
                    movePlayer(1, 0, "right");
                    break;
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [gamePhase, playerPos, maze]);

    const movePlayer = (dx: number, dy: number, direction: string) => {
        if (isMoving) return;

        const newX = playerPos.x + dx;
        const newY = playerPos.y + dy;

        // Check boundaries
        if (newY < 0 || newY >= maze.length || newX < 0 || newX >= maze[0].length) {
            return;
        }

        // Check wall
        if (maze[newY][newX] === CELL.WALL) {
            if (soundEnabled) playWrong();
            return;
        }

        // Valid move
        setIsMoving(true);
        setMoveDirection(direction);
        if (soundEnabled) playClick();

        setPlayerPos({ x: newX, y: newY });
        setMoves(prev => prev + 1);

        // Check collectible
        if (maze[newY][newX] === CELL.COLLECTIBLE) {
            const itemKey = `${newX}-${newY}`;
            if (!collectedItems.includes(itemKey)) {
                setCollectedItems(prev => [...prev, itemKey]);
                if (soundEnabled) {
                    playCorrect();
                    speakText(`Dapat ${chapter.collectibleName}!`);
                }
            }
        }

        // Check goal
        if (maze[newY][newX] === CELL.END) {
            setTimeout(() => {
                setGamePhase("outro");
                const starsEarned = 3 + collectedItems.length;
                addStar(starsEarned);
                
                confetti({
                    particleCount: 150,
                    spread: 100,
                    origin: { y: 0.6 },
                });
            }, 500);
        }

        setTimeout(() => setIsMoving(false), 200);
    };

    const handleNextChapter = () => {
        if (currentChapterIndex < STORY_CHAPTERS.length - 1) {
            setCurrentChapterIndex(prev => prev + 1);
            setGamePhase("intro");
        } else {
            setGamePhase("complete");
        }
    };

    const handleReplay = () => {
        setGamePhase("intro");
        setCollectedItems([]);
        setMoves(0);
    };

    if (!mounted) {
        return (
            <main className="min-h-screen bg-gradient-to-b from-green-100 to-emerald-100 flex items-center justify-center">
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

    // ALL CHAPTERS COMPLETE
    if (gamePhase === "complete") {
        return (
            <main className="h-screen bg-gradient-to-br from-yellow-200 via-amber-100 to-orange-200 flex items-center justify-center">
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-center p-8"
                >
                    <motion.div
                        animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="text-9xl mb-6"
                    >
                        🏆
                    </motion.div>
                    <h1 className="text-4xl md:text-6xl font-black text-amber-800 mb-4">
                        PETUALANG SEJATI!
                    </h1>
                    <p className="text-xl text-amber-700 mb-8">
                        Kamu telah menyelesaikan semua cerita!
                    </p>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                            setCurrentChapterIndex(0);
                            setGamePhase("intro");
                        }}
                        className="bg-amber-500 text-white px-8 py-4 rounded-full font-black text-xl shadow-xl"
                    >
                        Main Lagi dari Awal! 🔄
                    </motion.button>
                </motion.div>
            </main>
        );
    }

    return (
        <main className={`h-screen bg-gradient-to-br ${chapter.bgGradient} pt-24 pb-6 overflow-hidden flex flex-col no-select`}>
            <Navigation title={`📖 ${chapter.title}`} />

            {/* INTRO CUTSCENE */}
            <AnimatePresence>
                {gamePhase === "intro" && (
                    <StoryCutscene
                        slides={chapter.intro}
                        character={chapter.character}
                        bgGradient={chapter.bgGradient}
                        onComplete={() => setGamePhase("playing")}
                    />
                )}
            </AnimatePresence>

            {/* OUTRO CUTSCENE */}
            <AnimatePresence>
                {gamePhase === "outro" && (
                    <StoryCutscene
                        slides={chapter.outro}
                        character={chapter.character}
                        bgGradient={chapter.bgGradient}
                        onComplete={handleNextChapter}
                    />
                )}
            </AnimatePresence>

            {/* GAMEPLAY */}
            {gamePhase === "playing" && (
                <div className="max-w-4xl mx-auto px-4 flex-1 flex flex-col w-full">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-wrap items-center justify-between gap-4 mb-4"
                    >
                        {/* Character & Story */}
                        <div className="flex items-center gap-3">
                            <motion.span
                                animate={{ y: [0, -5, 0] }}
                                transition={{ repeat: Infinity, duration: 1.5 }}
                                className="text-5xl"
                            >
                                {chapter.character}
                            </motion.span>
                            <div>
                                <h2 className="text-xl font-black text-gray-800">{chapter.characterName}</h2>
                                <p className="text-sm text-gray-600">Menuju {chapter.goalName}</p>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="flex items-center gap-3">
                            <div className="bg-white/80 px-4 py-2 rounded-full font-bold shadow-lg flex items-center gap-2">
                                <span className="text-xl">{chapter.collectibles}</span>
                                <span>{collectedItems.length}</span>
                            </div>
                            <div className="bg-white/80 px-4 py-2 rounded-full font-bold shadow-lg">
                                👣 {moves}
                            </div>
                        </div>
                    </motion.div>

                    {/* Maze */}
                    <div className="flex-1 flex items-center justify-center">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="relative bg-gradient-to-br from-green-200 to-emerald-200 p-3 rounded-2xl shadow-xl border-4 border-white"
                        >
                            {/* Maze Grid */}
                            <div 
                                className="grid gap-1 relative"
                                style={{ gridTemplateColumns: `repeat(${maze[0].length}, ${cellSize}px)` }}
                            >
                                {maze.map((row, y) =>
                                    row.map((cell, x) => (
                                        <MazeCell
                                            key={`${x}-${y}`}
                                            type={cell}
                                            cellSize={cellSize}
                                            chapter={chapter}
                                            isCollected={collectedItems.includes(`${x}-${y}`)}
                                            isGoal={cell === CELL.END}
                                            x={x}
                                            y={y}
                                        />
                                    ))
                                )}

                                {/* Player Character */}
                                <AnimatedCharacter
                                    emoji={chapter.character}
                                    position={playerPos}
                                    cellSize={cellSize + 4} // +4 for gap
                                    isMoving={isMoving}
                                    direction={moveDirection}
                                />
                            </div>
                        </motion.div>
                    </div>

                    {/* Controls */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex justify-center gap-4 mt-4"
                    >
                        {/* D-Pad */}
                        <div className="grid grid-cols-3 gap-2">
                            <div />
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => movePlayer(0, -1, "up")}
                                className="bg-white shadow-lg p-3 rounded-xl border-4 border-green-200"
                            >
                                <ArrowUp className="w-6 h-6 text-green-600" />
                            </motion.button>
                            <div />
                            
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => movePlayer(-1, 0, "left")}
                                className="bg-white shadow-lg p-3 rounded-xl border-4 border-green-200"
                            >
                                <ArrowLeft className="w-6 h-6 text-green-600" />
                            </motion.button>
                            
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={handleReplay}
                                className="bg-orange-500 shadow-lg p-3 rounded-xl border-4 border-orange-300"
                            >
                                <RotateCcw className="w-6 h-6 text-white" />
                            </motion.button>
                            
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => movePlayer(1, 0, "right")}
                                className="bg-white shadow-lg p-3 rounded-xl border-4 border-green-200"
                            >
                                <ArrowRight className="w-6 h-6 text-green-600" />
                            </motion.button>
                            
                            <div />
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => movePlayer(0, 1, "down")}
                                className="bg-white shadow-lg p-3 rounded-xl border-4 border-green-200"
                            >
                                <ArrowDown className="w-6 h-6 text-green-600" />
                            </motion.button>
                            <div />
                        </div>
                    </motion.div>

                    {/* Story Hint */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center mt-4"
                    >
                        <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur px-4 py-2 rounded-full shadow-lg">
                            <span className="text-xl">{chapter.character}</span>
                            <span className="text-gray-700 font-medium">
                                Bantu aku menemukan {chapter.goalName}!
                            </span>
                            <span className="text-xl">{chapter.goal}</span>
                        </div>
                    </motion.div>
                </div>
            )}
        </main>
    );
}