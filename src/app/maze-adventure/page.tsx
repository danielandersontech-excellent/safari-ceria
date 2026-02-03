// src/app/maze-adventure/page.tsx
// LABIRIN PETUALANGAN - Dengan Animasi Seperti Video
"use client";

import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
    ArrowUp,
    ArrowDown,
    ArrowLeft,
    ArrowRight,
    RotateCcw,
} from "lucide-react";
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
            { text: "Di suatu pagi yang cerah...", emoji: "🌅", duration: 3500 },
            {
                text: "Buni si Kelinci pergi mencari wortel.",
                emoji: "🥕",
                duration: 3500,
            },
            { text: "Tapi dia tersesat di hutan!", emoji: "😰", duration: 3500 },
            {
                text: "Bantu Buni menemukan jalan pulang!",
                emoji: "🏠",
                duration: 3500,
            },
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
            { text: "HORE! Buni sampai di rumah!", emoji: "🎉", duration: 3500 },
            { text: "Terima kasih sudah membantu!", emoji: "🐰", duration: 3500 },
            {
                text: "Buni memberikanmu hadiah istimewa!",
                emoji: "🎁",
                duration: 3500,
            },
        ],
    },
    {
        id: 2,
        title: "Petualangan Beruang",
        character: "🐻",
        characterName: "Bruno",
        bgGradient: "from-amber-200 via-yellow-100 to-orange-200",
        intro: [
            {
                text: "Bruno si Beruang sangat lapar...",
                emoji: "🐻",
                duration: 3500,
            },
            {
                text: "Dia mencium bau madu yang lezat!",
                emoji: "🍯",
                duration: 3500,
            },
            {
                text: "Tapi jalannya penuh rintangan!",
                emoji: "🪨",
                duration: 3500,
            },
            { text: "Bantu Bruno menemukan madu!", emoji: "✨", duration: 3500 },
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
            { text: "YAY! Bruno menemukan madunya!", emoji: "🍯", duration: 3500 },
            {
                text: "Mmmm... Madu yang sangat lezat!",
                emoji: "😋",
                duration: 3500,
            },
            {
                text: "Bruno memberikan sebagian untukmu!",
                emoji: "🎁",
                duration: 3500,
            },
        ],
    },
    {
        id: 3,
        title: "Penyu Menuju Laut",
        character: "🐢",
        characterName: "Tito",
        bgGradient: "from-blue-200 via-cyan-100 to-sky-200",
        intro: [
            {
                text: "Tito si Penyu baru saja menetas!",
                emoji: "🥚",
                duration: 3500,
            },
            {
                text: "Dia harus sampai ke laut dengan selamat!",
                emoji: "🌊",
                duration: 3500,
            },
            { text: "Hati-hati dengan kepiting!", emoji: "🦀", duration: 3500 },
            { text: "Bantu Tito menuju laut!", emoji: "🐢", duration: 3500 },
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
            {
                text: "SPLASH! Tito berhasil sampai ke laut!",
                emoji: "🌊",
                duration: 3500,
            },
            {
                text: "Tito berenang dengan gembira!",
                emoji: "🐢",
                duration: 3500,
            },
            { text: "Terima kasih, pahlawanku!", emoji: "🦸", duration: 3500 },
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

// ============ KOMPONEN STORY CUTSCENE (FIXED) ============
function StoryCutscene({
    slides,
    onComplete,
    character,
    bgGradient,
}: {
    slides: { text: string; emoji: string; duration: number }[];
    onComplete: () => void;
    character: string;
    bgGradient: string;
}) {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [waitingAfterSpeech, setWaitingAfterSpeech] = useState(false);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const speechDoneRef = useRef(false);
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakText } = useGameAudio();

    // Clear any running timer on unmount
    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    // Handle slide progression: speak first, THEN wait extra time, THEN advance
    useEffect(() => {
        if (currentSlide >= slides.length) {
            // All slides done - wait a moment then complete
            timerRef.current = setTimeout(onComplete, 800);
            return;
        }

        speechDoneRef.current = false;
        setWaitingAfterSpeech(false);

        if (soundEnabled) {
            setIsSpeaking(true);

            // Use speechSynthesis directly for better control over onend
            if (typeof window !== "undefined" && window.speechSynthesis) {
                window.speechSynthesis.cancel(); // cancel any ongoing speech

                const utterance = new SpeechSynthesisUtterance(
                    slides[currentSlide].text
                );
                utterance.lang = "id-ID";
                utterance.rate = 0.85;
                utterance.pitch = 1.1;

                utterance.onend = () => {
                    speechDoneRef.current = true;
                    setIsSpeaking(false);
                    setWaitingAfterSpeech(true);

                    // After speech ends, wait extra 1.5s so user can read, then advance
                    timerRef.current = setTimeout(() => {
                        setWaitingAfterSpeech(false);
                        setCurrentSlide((prev) => prev + 1);
                    }, 1500);
                };

                utterance.onerror = () => {
                    // If speech fails, fall back to timer-based advance
                    speechDoneRef.current = true;
                    setIsSpeaking(false);
                    setWaitingAfterSpeech(true);
                    timerRef.current = setTimeout(() => {
                        setWaitingAfterSpeech(false);
                        setCurrentSlide((prev) => prev + 1);
                    }, 1500);
                };

                // Small delay before speaking to let the visual appear first
                timerRef.current = setTimeout(() => {
                    window.speechSynthesis.speak(utterance);
                }, 400);
            } else {
                // No speechSynthesis available - use slide duration
                setIsSpeaking(false);
                timerRef.current = setTimeout(() => {
                    setCurrentSlide((prev) => prev + 1);
                }, slides[currentSlide].duration);
            }
        } else {
            // Sound disabled - just use slide duration (already increased to 3500ms)
            timerRef.current = setTimeout(() => {
                setCurrentSlide((prev) => prev + 1);
            }, slides[currentSlide].duration);
        }

        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentSlide, soundEnabled]);

    // Manual advance to next slide (tap/click on text area)
    const handleManualNext = () => {
        if (timerRef.current) clearTimeout(timerRef.current);

        // Cancel any ongoing speech
        if (typeof window !== "undefined" && window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }

        setIsSpeaking(false);
        setWaitingAfterSpeech(false);

        if (currentSlide < slides.length - 1) {
            setCurrentSlide((prev) => prev + 1);
        } else {
            onComplete();
        }
    };

    // Skip entire cutscene
    const handleSkipAll = () => {
        if (timerRef.current) clearTimeout(timerRef.current);
        if (typeof window !== "undefined" && window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
        onComplete();
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-50 bg-gradient-to-br ${bgGradient} flex items-center justify-center`}
        >
            <div className="max-w-2xl mx-4 text-center w-full">
                {/* Animated Background Elements */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    {[...Array(10)].map((_, i) => (
                        <motion.span
                            key={i}
                            className="absolute text-4xl opacity-20"
                            style={{
                                left: `${10 + ((i * 37) % 80)}%`,
                                top: `${5 + ((i * 23) % 85)}%`,
                            }}
                            animate={{
                                y: [0, -30, 0],
                                rotate: [0, 10, -10, 0],
                                scale: [1, 1.2, 1],
                            }}
                            transition={{
                                duration: 3 + (i % 3),
                                repeat: Infinity,
                                delay: (i * 0.4) % 2,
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
                            {/* Main Emoji Animation */}
                            <motion.div
                                animate={{
                                    x: [-20, 20, -20],
                                    y: [0, -10, 0],
                                }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="text-8xl sm:text-9xl mb-6"
                            >
                                {slides[currentSlide].emoji}
                            </motion.div>

                            {/* Story Text - click to advance */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                onClick={handleManualNext}
                                className="bg-white/80 backdrop-blur-sm rounded-3xl px-6 sm:px-8 py-5 sm:py-6 shadow-2xl border-4 border-white cursor-pointer active:scale-[0.98] transition-transform"
                            >
                                <p className="text-xl sm:text-2xl md:text-4xl font-black text-gray-800 leading-relaxed">
                                    {slides[currentSlide].text}
                                </p>

                                {/* Tap hint */}
                                <motion.p
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 0.5 }}
                                    transition={{ delay: 1.5 }}
                                    className="text-xs sm:text-sm text-gray-400 mt-3"
                                >
                                    Tap untuk lanjut →
                                </motion.p>
                            </motion.div>

                            {/* Progress dots */}
                            <div className="flex items-center justify-center gap-2 mt-5">
                                {slides.map((_, idx) => (
                                    <motion.div
                                        key={idx}
                                        className={`h-2.5 rounded-full transition-all duration-300 ${idx === currentSlide
                                                ? "bg-white w-8"
                                                : idx < currentSlide
                                                    ? "bg-white/70 w-2.5"
                                                    : "bg-white/30 w-2.5"
                                            }`}
                                    />
                                ))}
                            </div>

                            {/* Speaking indicator */}
                            {isSpeaking && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex items-center justify-center gap-1.5 mt-4"
                                >
                                    {[0, 1, 2].map((i) => (
                                        <motion.div
                                            key={i}
                                            animate={{ scaleY: [1, 1.8, 1] }}
                                            transition={{
                                                duration: 0.5,
                                                repeat: Infinity,
                                                delay: i * 0.15,
                                            }}
                                            className="w-1.5 h-4 bg-white/60 rounded-full"
                                        />
                                    ))}
                                    <span className="text-white/60 text-xs ml-2">
                                        Sedang bercerita...
                                    </span>
                                </motion.div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Character thumbnail */}
                <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="fixed bottom-6 left-4 sm:bottom-8 sm:left-8 bg-white rounded-full p-3 sm:p-4 shadow-xl"
                >
                    <span className="text-4xl sm:text-5xl">{character}</span>
                </motion.div>

                {/* Slide counter */}
                <div className="fixed top-6 left-1/2 -translate-x-1/2 bg-black/20 backdrop-blur text-white px-4 py-1.5 rounded-full text-sm font-bold">
                    {currentSlide + 1} / {slides.length}
                </div>

                {/* Skip all button */}
                <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 2 }}
                    onClick={handleSkipAll}
                    className="fixed bottom-6 right-4 sm:bottom-8 sm:right-8 px-5 py-2.5 sm:px-6 sm:py-3 bg-white/80 backdrop-blur text-gray-700 rounded-full font-bold hover:bg-white transition-colors shadow-lg text-sm sm:text-base"
                >
                    Lewati Semua →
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
    direction,
    gapSize,
}: {
    emoji: string;
    position: { x: number; y: number };
    cellSize: number;
    isMoving: boolean;
    direction: string;
    gapSize: number;
}) {
    const controls = useAnimation();

    useEffect(() => {
        if (isMoving) {
            controls.start({
                y: [0, -5, 0],
                transition: { duration: 0.2 },
            });
        }
    }, [position, isMoving, controls]);

    return (
        <motion.div
            initial={{ scale: 0 }}
            animate={{
                scale: 1,
                left: position.x * (cellSize + gapSize),
                top: position.y * (cellSize + gapSize),
            }}
            transition={{
                type: "spring",
                stiffness: 500,
                damping: 30,
                mass: 0.5,
            }}
            className="absolute z-20 flex items-center justify-center"
            style={{
                width: cellSize,
                height: cellSize,
            }}
        >
            <motion.div animate={controls} className="relative">
                {/* Shadow */}
                <motion.div
                    animate={{ scale: isMoving ? [1, 0.8, 1] : 1 }}
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-1.5 bg-black/20 rounded-full blur-sm"
                />

                {/* Character */}
                <motion.span
                    animate={{
                        rotate: isMoving ? [0, -10, 10, 0] : 0,
                        scale: isMoving ? [1, 1.1, 1] : 1,
                    }}
                    transition={{ duration: 0.3 }}
                    className="drop-shadow-lg relative z-10"
                    style={{ fontSize: Math.max(cellSize * 0.7, 16) }}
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
                        <span style={{ fontSize: Math.max(cellSize * 0.4, 12) }}>💨</span>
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
    x,
    y,
}: {
    type: number;
    cellSize: number;
    chapter: (typeof STORY_CHAPTERS)[0];
    isCollected: boolean;
    isGoal: boolean;
    x: number;
    y: number;
}) {
    let content = null;
    let bgClass = "bg-green-100";

    const emojiSize = Math.max(cellSize * 0.55, 14);
    const largeEmojiSize = Math.max(cellSize * 0.7, 16);

    switch (type) {
        case CELL.WALL:
            bgClass = "bg-green-800";
            content = (
                <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: (x + y) * 0.02 }}
                    style={{ fontSize: emojiSize }}
                >
                    {chapter.obstacles.emoji}
                </motion.span>
            );
            break;
        case CELL.START:
            bgClass = "bg-blue-200";
            content = <span style={{ fontSize: emojiSize }}>🚩</span>;
            break;
        case CELL.END:
            bgClass = "bg-yellow-200";
            content = (
                <motion.span
                    animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, -5, 5, 0],
                    }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    style={{ fontSize: largeEmojiSize }}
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
                            y: [0, -3, 0],
                            rotate: [0, 10, -10, 0],
                        }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        style={{ fontSize: emojiSize }}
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
            className={`${bgClass} border border-green-300/50 flex items-center justify-center rounded-md sm:rounded-lg`}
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
    const [gamePhase, setGamePhase] = useState<
        "intro" | "playing" | "outro" | "complete"
    >("intro");
    const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 });
    const [collectedItems, setCollectedItems] = useState<string[]>([]);
    const [moves, setMoves] = useState(0);
    const [isMoving, setIsMoving] = useState(false);
    const [moveDirection, setMoveDirection] = useState("down");
    const [windowSize, setWindowSize] = useState({ w: 400, h: 700 });

    const mazeContainerRef = useRef<HTMLDivElement>(null);

    const addStar = useGameStore((state) => state.addStar);
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakText, playClick, playCorrect, playWrong } = useGameAudio();

    const chapter = STORY_CHAPTERS[currentChapterIndex];
    const maze = chapter.maze;

    // Track window size for responsive cell sizing
    useEffect(() => {
        setMounted(true);

        const updateSize = () => {
            setWindowSize({ w: window.innerWidth, h: window.innerHeight });
        };
        updateSize();
        window.addEventListener("resize", updateSize);
        return () => window.removeEventListener("resize", updateSize);
    }, []);

    // Compute cell size so maze fits within available space
    const { cellSize, gapSize } = useMemo(() => {
        const cols = maze[0].length;
        const rows = maze.length;

        // Available area: account for page padding, header, controls, hint bar
        // Navigation ~64px, header ~56px, controls ~120px, hint ~48px, padding ~48px
        const headerAndControls = 64 + 56 + 120 + 48 + 48;
        const availableH = windowSize.h - headerAndControls;
        const availableW = windowSize.w - 48; // 24px padding each side

        const gap = windowSize.w < 400 ? 2 : 4;
        const padding = 24; // maze container inner padding

        const maxCellFromW = Math.floor(
            (availableW - padding - (cols - 1) * gap) / cols
        );
        const maxCellFromH = Math.floor(
            (availableH - padding - (rows - 1) * gap) / rows
        );

        const cell = Math.max(24, Math.min(48, maxCellFromW, maxCellFromH));

        return { cellSize: cell, gapSize: gap };
    }, [maze, windowSize]);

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
        if (mounted && gamePhase === "playing") {
            const start = findStart();
            setPlayerPos(start);
            setCollectedItems([]);
            setMoves(0);
        }
    }, [mounted, gamePhase, findStart]);

    // Stable movePlayer wrapped in useCallback
    const movePlayer = useCallback(
        (dx: number, dy: number, direction: string) => {
            if (isMoving) return;

            const newX = playerPos.x + dx;
            const newY = playerPos.y + dy;

            // Check boundaries
            if (
                newY < 0 ||
                newY >= maze.length ||
                newX < 0 ||
                newX >= maze[0].length
            ) {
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
            setMoves((prev) => prev + 1);

            // Check collectible
            if (maze[newY][newX] === CELL.COLLECTIBLE) {
                const itemKey = `${newX}-${newY}`;
                setCollectedItems((prev) => {
                    if (prev.includes(itemKey)) return prev;
                    if (soundEnabled) {
                        playCorrect();
                        speakText(`Dapat ${chapter.collectibleName}!`);
                    }
                    return [...prev, itemKey];
                });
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
        },
        [
            isMoving,
            playerPos,
            maze,
            soundEnabled,
            playWrong,
            playClick,
            playCorrect,
            speakText,
            chapter.collectibleName,
            collectedItems.length,
            addStar,
        ]
    );

    // Keyboard controls
    useEffect(() => {
        if (gamePhase !== "playing") return;

        const handleKeyDown = (e: KeyboardEvent) => {
            switch (e.key) {
                case "ArrowUp":
                case "w":
                case "W":
                    e.preventDefault();
                    movePlayer(0, -1, "up");
                    break;
                case "ArrowDown":
                case "s":
                case "S":
                    e.preventDefault();
                    movePlayer(0, 1, "down");
                    break;
                case "ArrowLeft":
                case "a":
                case "A":
                    e.preventDefault();
                    movePlayer(-1, 0, "left");
                    break;
                case "ArrowRight":
                case "d":
                case "D":
                    e.preventDefault();
                    movePlayer(1, 0, "right");
                    break;
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [gamePhase, movePlayer]);

    const handleNextChapter = () => {
        if (currentChapterIndex < STORY_CHAPTERS.length - 1) {
            setCurrentChapterIndex((prev) => prev + 1);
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
            <main className="h-dvh bg-gradient-to-br from-yellow-200 via-amber-100 to-orange-200 flex items-center justify-center overflow-hidden">
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-center p-6"
                >
                    <motion.div
                        animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="text-8xl sm:text-9xl mb-6"
                    >
                        🏆
                    </motion.div>
                    <h1 className="text-3xl sm:text-4xl md:text-6xl font-black text-amber-800 mb-4">
                        PETUALANG SEJATI!
                    </h1>
                    <p className="text-lg sm:text-xl text-amber-700 mb-8">
                        Kamu telah menyelesaikan semua cerita!
                    </p>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                            setCurrentChapterIndex(0);
                            setGamePhase("intro");
                        }}
                        className="bg-amber-500 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-full font-black text-lg sm:text-xl shadow-xl"
                    >
                        Main Lagi dari Awal! 🔄
                    </motion.button>
                </motion.div>
            </main>
        );
    }

    return (
        <main
            className={`h-dvh bg-gradient-to-br ${chapter.bgGradient} flex flex-col overflow-hidden no-select`}
        >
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
                <div className="flex-1 flex flex-col min-h-0 px-4 pt-16 sm:pt-20 pb-2">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-between gap-3 mb-2 flex-shrink-0"
                    >
                        {/* Character & Story */}
                        <div className="flex items-center gap-2">
                            <motion.span
                                animate={{ y: [0, -5, 0] }}
                                transition={{ repeat: Infinity, duration: 1.5 }}
                                className="text-3xl sm:text-4xl"
                            >
                                {chapter.character}
                            </motion.span>
                            <div>
                                <h2 className="text-base sm:text-lg font-black text-gray-800 leading-tight">
                                    {chapter.characterName}
                                </h2>
                                <p className="text-xs sm:text-sm text-gray-600">
                                    Menuju {chapter.goalName}
                                </p>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="flex items-center gap-2">
                            <div className="bg-white/80 px-3 py-1.5 rounded-full font-bold shadow-lg flex items-center gap-1.5 text-sm sm:text-base">
                                <span>{chapter.collectibles}</span>
                                <span>{collectedItems.length}</span>
                            </div>
                            <div className="bg-white/80 px-3 py-1.5 rounded-full font-bold shadow-lg text-sm sm:text-base">
                                👣 {moves}
                            </div>
                        </div>
                    </motion.div>

                    {/* Maze - takes remaining space */}
                    <div
                        ref={mazeContainerRef}
                        className="flex-1 flex items-center justify-center min-h-0"
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="relative bg-gradient-to-br from-green-200 to-emerald-200 p-2 sm:p-3 rounded-xl sm:rounded-2xl shadow-xl border-2 sm:border-4 border-white"
                        >
                            {/* Maze Grid */}
                            <div
                                className="relative"
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: `repeat(${maze[0].length}, ${cellSize}px)`,
                                    gap: `${gapSize}px`,
                                }}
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
                                    cellSize={cellSize}
                                    gapSize={gapSize}
                                    isMoving={isMoving}
                                    direction={moveDirection}
                                />
                            </div>
                        </motion.div>
                    </div>

                    {/* Controls - fixed height at bottom */}
                    <div className="flex-shrink-0 flex flex-col items-center gap-2 mt-2">
                        {/* D-Pad */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="grid grid-cols-3 gap-1.5 sm:gap-2"
                        >
                            <div />
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => movePlayer(0, -1, "up")}
                                className="bg-white shadow-lg p-2.5 sm:p-3 rounded-xl border-2 sm:border-4 border-green-200 active:bg-green-50"
                            >
                                <ArrowUp className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
                            </motion.button>
                            <div />

                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => movePlayer(-1, 0, "left")}
                                className="bg-white shadow-lg p-2.5 sm:p-3 rounded-xl border-2 sm:border-4 border-green-200 active:bg-green-50"
                            >
                                <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={handleReplay}
                                className="bg-orange-500 shadow-lg p-2.5 sm:p-3 rounded-xl border-2 sm:border-4 border-orange-300 active:bg-orange-600"
                            >
                                <RotateCcw className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => movePlayer(1, 0, "right")}
                                className="bg-white shadow-lg p-2.5 sm:p-3 rounded-xl border-2 sm:border-4 border-green-200 active:bg-green-50"
                            >
                                <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
                            </motion.button>

                            <div />
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => movePlayer(0, 1, "down")}
                                className="bg-white shadow-lg p-2.5 sm:p-3 rounded-xl border-2 sm:border-4 border-green-200 active:bg-green-50"
                            >
                                <ArrowDown className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
                            </motion.button>
                            <div />
                        </motion.div>

                        {/* Story Hint */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            <div className="inline-flex items-center gap-1.5 bg-white/80 backdrop-blur px-3 py-1.5 rounded-full shadow-lg text-sm">
                                <span>{chapter.character}</span>
                                <span className="text-gray-700 font-medium">
                                    Bantu aku ke {chapter.goalName}!
                                </span>
                                <span>{chapter.goal}</span>
                            </div>
                        </motion.div>
                    </div>
                </div>
            )}
        </main>
    );
}