// src/app/cocok/page.tsx
"use client";

import { motion, AnimatePresence, Reorder, useDragControls } from "framer-motion";
import { useState, useEffect, useCallback } from "react";
import { Volume2, RefreshCw, ArrowRight, Check, X, Shuffle, HelpCircle, Lightbulb } from "lucide-react";
import Navigation from "@/components/Navigation";
import Mascot from "@/components/Mascot";
import CelebrationModal from "@/components/CelebrationModal";
import LevelSelector from "@/components/LevelSelector";
import { useGameStore } from "@/store/useGameStore";
import { useGameAudio } from "@/hooks/useAudio";
import confetti from "canvas-confetti";

// Game modes
type GameMode = "animal-shadow" | "animal-food" | "animal-habitat" | "animal-baby" | "color-match";

// Data untuk matching
const MATCHING_DATA = {
    "animal-shadow": {
        title: "Cocokkan Hewan dengan Bayangannya",
        instruction: "Tarik hewan ke bayangan yang cocok!",
        pairs: [
            { id: "lion", item: "🦁", match: "🔳", name: "Singa", matchName: "Bayangan Singa" },
            { id: "elephant", item: "🐘", match: "🔲", name: "Gajah", matchName: "Bayangan Gajah" },
            { id: "giraffe", item: "🦒", match: "⬛", name: "Jerapah", matchName: "Bayangan Jerapah" },
            { id: "rabbit", item: "🐰", match: "◼️", name: "Kelinci", matchName: "Bayangan Kelinci" },
            { id: "panda", item: "🐼", match: "⬜", name: "Panda", matchName: "Bayangan Panda" },
            { id: "monkey", item: "🐵", match: "🔘", name: "Monyet", matchName: "Bayangan Monyet" },
        ]
    },
    "animal-food": {
        title: "Cocokkan Hewan dengan Makanannya",
        instruction: "Tarik hewan ke makanan kesukaannya!",
        pairs: [
            { id: "lion", item: "🦁", match: "🥩", name: "Singa", matchName: "Daging" },
            { id: "rabbit", item: "🐰", match: "🥕", name: "Kelinci", matchName: "Wortel" },
            { id: "monkey", item: "🐵", match: "🍌", name: "Monyet", matchName: "Pisang" },
            { id: "panda", item: "🐼", match: "🎋", name: "Panda", matchName: "Bambu" },
            { id: "elephant", item: "🐘", match: "🥬", name: "Gajah", matchName: "Sayuran" },
            { id: "cat", item: "🐱", match: "🐟", name: "Kucing", matchName: "Ikan" },
            { id: "dog", item: "🐶", match: "🦴", name: "Anjing", matchName: "Tulang" },
            { id: "koala", item: "🐨", match: "🌿", name: "Koala", matchName: "Daun Eucalyptus" },
        ]
    },
    "animal-habitat": {
        title: "Cocokkan Hewan dengan Habitatnya",
        instruction: "Tarik hewan ke tempat tinggalnya!",
        pairs: [
            { id: "fish", item: "🐠", match: "🌊", name: "Ikan", matchName: "Laut" },
            { id: "bird", item: "🐦", match: "🌳", name: "Burung", matchName: "Pohon" },
            { id: "camel", item: "🐪", match: "🏜️", name: "Unta", matchName: "Gurun" },
            { id: "penguin", item: "🐧", match: "🧊", name: "Penguin", matchName: "Es/Kutub" },
            { id: "monkey", item: "🐵", match: "🌴", name: "Monyet", matchName: "Hutan Tropis" },
            { id: "cow", item: "🐄", match: "🏡", name: "Sapi", matchName: "Peternakan" },
        ]
    },
    "animal-baby": {
        title: "Cocokkan Hewan dengan Anaknya",
        instruction: "Tarik hewan dewasa ke anaknya!",
        pairs: [
            { id: "chicken", item: "🐔", match: "🐤", name: "Ayam", matchName: "Anak Ayam" },
            { id: "dog", item: "🐕", match: "🐶", name: "Anjing", matchName: "Anak Anjing" },
            { id: "cat", item: "🐈", match: "🐱", name: "Kucing", matchName: "Anak Kucing" },
            { id: "duck", item: "🦆", match: "🐥", name: "Bebek", matchName: "Anak Bebek" },
            { id: "pig", item: "🐷", match: "🐽", name: "Babi", matchName: "Anak Babi" },
            { id: "horse", item: "🐴", match: "🐎", name: "Kuda", matchName: "Anak Kuda" },
        ]
    },
    "color-match": {
        title: "Cocokkan Benda dengan Warnanya",
        instruction: "Tarik benda ke warna yang sama!",
        pairs: [
            { id: "red", item: "🍎", match: "🔴", name: "Apel", matchName: "Merah" },
            { id: "yellow", item: "🍌", match: "🟡", name: "Pisang", matchName: "Kuning" },
            { id: "orange", item: "🍊", match: "🟠", name: "Jeruk", matchName: "Oranye" },
            { id: "green", item: "🥒", match: "🟢", name: "Timun", matchName: "Hijau" },
            { id: "purple", item: "🍇", match: "🟣", name: "Anggur", matchName: "Ungu" },
            { id: "blue", item: "🫐", match: "🔵", name: "Blueberry", matchName: "Biru" },
        ]
    }
};

interface DragItem {
    id: string;
    emoji: string;
    name: string;
    isMatched: boolean;
}

interface DropZone {
    id: string;
    emoji: string;
    name: string;
    matchedItem: DragItem | null;
    isCorrect: boolean | null;
}

export default function CocokPage() {
    const [mounted, setMounted] = useState(false);
    const [level, setLevel] = useState<1 | 2 | 3>(1);
    const [gameMode, setGameMode] = useState<GameMode>("animal-food");
    const [dragItems, setDragItems] = useState<DragItem[]>([]);
    const [dropZones, setDropZones] = useState<DropZone[]>([]);
    const [score, setScore] = useState(0);
    const [attempts, setAttempts] = useState(0);
    const [isComplete, setIsComplete] = useState(false);
    const [showCelebration, setShowCelebration] = useState(false);
    const [draggedItem, setDraggedItem] = useState<DragItem | null>(null);
    const [hoveredZone, setHoveredZone] = useState<string | null>(null);
    const [showHint, setShowHint] = useState(false);
    const [mascotMessage, setMascotMessage] = useState("Tarik dan letakkan gambar ke tempat yang cocok! 🎯");
    const [mascotEmotion, setMascotEmotion] = useState<"happy" | "excited" | "thinking" | "proud">("happy");

    const addStar = useGameStore((state) => state.addStar);
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakText, speakCelebration, playClick, playCorrect, playWrong } = useGameAudio();

    const currentModeData = MATCHING_DATA[gameMode];
    const pairsCount = level === 1 ? 4 : level === 2 ? 5 : 6;

    // Initialize game
    const initGame = useCallback(() => {
        const shuffledPairs = [...currentModeData.pairs]
            .sort(() => Math.random() - 0.5)
            .slice(0, pairsCount);

        // Create drag items (shuffled)
        const items: DragItem[] = shuffledPairs
            .map(pair => ({
                id: pair.id,
                emoji: pair.item,
                name: pair.name,
                isMatched: false
            }))
            .sort(() => Math.random() - 0.5);

        // Create drop zones (shuffled differently)
        const zones: DropZone[] = shuffledPairs
            .map(pair => ({
                id: pair.id,
                emoji: pair.match,
                name: pair.matchName,
                matchedItem: null,
                isCorrect: null
            }))
            .sort(() => Math.random() - 0.5);

        setDragItems(items);
        setDropZones(zones);
        setScore(0);
        setAttempts(0);
        setIsComplete(false);
        setShowHint(false);
        setDraggedItem(null);

        setMascotMessage(currentModeData.instruction);
        setMascotEmotion("happy");

        if (soundEnabled) {
            speakText(`${currentModeData.title}. ${currentModeData.instruction}`);
        }
    }, [currentModeData, pairsCount, soundEnabled, speakText]);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (mounted) {
            initGame();
        }
    }, [mounted, level, gameMode, initGame]);

    // Handle drag start
    const handleDragStart = (item: DragItem) => {
        if (item.isMatched) return;
        setDraggedItem(item);
        if (soundEnabled) playClick();
    };

    // Handle drag end
    const handleDragEnd = () => {
        setDraggedItem(null);
        setHoveredZone(null);
    };

    // Handle drop
    const handleDrop = (zone: DropZone) => {
        if (!draggedItem || zone.matchedItem) return;

        setAttempts(prev => prev + 1);
        const isCorrect = draggedItem.id === zone.id;

        if (isCorrect) {
            // Correct match!
            const newScore = score + 1;
            setScore(newScore);

            // Update drag items
            setDragItems(prev => prev.map(item =>
                item.id === draggedItem.id ? { ...item, isMatched: true } : item
            ));

            // Update drop zones
            setDropZones(prev => prev.map(z =>
                z.id === zone.id ? { ...z, matchedItem: draggedItem, isCorrect: true } : z
            ));

            if (soundEnabled) {
                playCorrect();
                speakText(`Benar! ${draggedItem.name} cocok dengan ${zone.name}!`);
            }

            setMascotMessage(`Hebat! ${draggedItem.name} memang cocok dengan ${zone.name}! 🌟`);
            setMascotEmotion("excited");

            // Check if all matched
            if (newScore === pairsCount) {
                setIsComplete(true);
                const starsEarned = Math.max(1, level * 2 - Math.floor(attempts / pairsCount));
                addStar(starsEarned);

                if (soundEnabled) {
                    speakCelebration("Luar biasa! Semua gambar sudah cocok!");
                }

                confetti({
                    particleCount: 150,
                    spread: 100,
                    origin: { y: 0.6 },
                    colors: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4']
                });

                setTimeout(() => setShowCelebration(true), 1000);
            }
        } else {
            // Wrong match
            if (soundEnabled) {
                playWrong();
                speakText(`Hmm, ${draggedItem.name} tidak cocok di sini. Coba lagi!`);
            }

            setMascotMessage(`Ups! ${draggedItem.name} tidak cocok di sana. Coba yang lain! 🤔`);
            setMascotEmotion("thinking");

            // Show wrong indicator briefly
            setDropZones(prev => prev.map(z =>
                z.id === zone.id ? { ...z, isCorrect: false } : z
            ));

            setTimeout(() => {
                setDropZones(prev => prev.map(z =>
                    z.id === zone.id ? { ...z, isCorrect: null } : z
                ));
            }, 500);
        }

        setDraggedItem(null);
        setHoveredZone(null);
    };

    // Touch handlers for mobile
    const handleTouchStart = (item: DragItem, e: React.TouchEvent) => {
        if (item.isMatched) return;
        e.preventDefault();
        setDraggedItem(item);
        if (soundEnabled) playClick();
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (!draggedItem) return;
        e.preventDefault();

        const touch = e.touches[0];
        const element = document.elementFromPoint(touch.clientX, touch.clientY);
        const zoneId = element?.getAttribute('data-zone-id');
        setHoveredZone(zoneId || null);
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (!draggedItem || !hoveredZone) {
            setDraggedItem(null);
            setHoveredZone(null);
            return;
        }

        const zone = dropZones.find(z => z.id === hoveredZone);
        if (zone && !zone.matchedItem) {
            handleDrop(zone);
        } else {
            setDraggedItem(null);
            setHoveredZone(null);
        }
    };

    const gameModes: { id: GameMode; emoji: string; name: string }[] = [
        { id: "animal-food", emoji: "🍽️", name: "Makanan" },
        { id: "animal-habitat", emoji: "🏠", name: "Habitat" },
        { id: "animal-baby", emoji: "👶", name: "Anak Hewan" },
        { id: "color-match", emoji: "🎨", name: "Warna" },
    ];

    if (!mounted) {
        return (
            <main className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-rose-100 flex items-center justify-center">
                <motion.div
                    animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-8xl"
                >
                    🧩
                </motion.div>
            </main>
        );
    }

    return (
        <main className="h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-rose-100 pt-24 pb-6 overflow-auto flex flex-col no-select">
            <Navigation title="🧩 Cocokkan Gambar" />

            <div className="max-w-5xl mx-auto px-4 flex-1 flex flex-col w-full">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-4"
                >
                    <h2 className="text-xl md:text-3xl font-black text-purple-800 mb-2">
                        {currentModeData.title}
                    </h2>
                    <p className="text-purple-600 font-medium">{currentModeData.instruction}</p>
                </motion.div>

                {/* Game Mode Selector */}
                <div className="flex flex-wrap justify-center gap-2 mb-4">
                    {gameModes.map((mode) => (
                        <motion.button
                            key={mode.id}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                                setGameMode(mode.id);
                                if (soundEnabled) speakText(`Mode ${mode.name}`);
                            }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all
                                ${gameMode === mode.id
                                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                                    : 'bg-white text-gray-600 hover:bg-purple-100'}`}
                        >
                            <span>{mode.emoji}</span>
                            <span>{mode.name}</span>
                        </motion.button>
                    ))}
                </div>

                {/* Controls Row */}
                <div className="flex flex-wrap justify-center items-center gap-3 mb-4">
                    <LevelSelector
                        currentLevel={level}
                        onLevelChange={(lvl) => setLevel(lvl)}
                        colorTheme="blue"
                    />

                    <div className="bg-white px-4 py-2 rounded-full font-bold shadow-lg border-4 border-white">
                        ✅ {score}/{pairsCount}
                    </div>

                    <div className="bg-white px-4 py-2 rounded-full font-bold shadow-lg border-4 border-white">
                        🎯 {attempts} kali coba
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                            setShowHint(!showHint);
                            if (!showHint && soundEnabled) {
                                speakText("Petunjuk: Lihat garis penghubung!");
                            }
                        }}
                        className={`px-4 py-2 rounded-full font-bold shadow-lg border-4 transition-all
                            ${showHint ? 'bg-yellow-400 border-yellow-200 text-white' : 'bg-white border-white text-gray-700'}`}
                    >
                        💡
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.05, rotate: 180 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={initGame}
                        className="p-3 rounded-full bg-white shadow-lg border-4 border-white text-purple-600"
                    >
                        <RefreshCw className="w-5 h-5" />
                    </motion.button>
                </div>

                {/* Game Area */}
                <div className="flex-1 flex flex-col md:flex-row gap-4 md:gap-8 justify-center items-center">
                    {/* Drag Items (Left/Top) */}
                    <div className="flex flex-row md:flex-col gap-3 flex-wrap justify-center">
                        <div className="text-center mb-2 w-full">
                            <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                                📦 Tarik dari sini
                            </span>
                        </div>
                        {dragItems.map((item, index) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, x: -50 }}
                                animate={{ 
                                    opacity: item.isMatched ? 0.3 : 1, 
                                    x: 0,
                                    scale: draggedItem?.id === item.id ? 1.1 : 1
                                }}
                                transition={{ delay: index * 0.1 }}
                                draggable={!item.isMatched}
                                onDragStart={() => handleDragStart(item)}
                                onDragEnd={handleDragEnd}
                                onTouchStart={(e) => handleTouchStart(item, e)}
                                onTouchMove={handleTouchMove}
                                onTouchEnd={handleTouchEnd}
                                whileHover={!item.isMatched ? { scale: 1.1, rotate: [-5, 5, 0] } : {}}
                                className={`
                                    w-16 h-16 md:w-20 md:h-20
                                    bg-white rounded-2xl shadow-lg
                                    flex flex-col items-center justify-center
                                    border-4 transition-all
                                    ${item.isMatched 
                                        ? 'border-gray-200 cursor-not-allowed' 
                                        : 'border-blue-300 cursor-grab active:cursor-grabbing hover:border-blue-500 hover:shadow-xl'}
                                    ${draggedItem?.id === item.id ? 'ring-4 ring-blue-400 z-50' : ''}
                                `}
                            >
                                <span className="text-3xl md:text-4xl">{item.emoji}</span>
                                <span className="text-[10px] md:text-xs font-bold text-gray-600 mt-1">{item.name}</span>
                                {item.isMatched && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="absolute -top-2 -right-2 bg-green-500 p-1 rounded-full"
                                    >
                                        <Check className="w-3 h-3 text-white" />
                                    </motion.div>
                                )}
                            </motion.div>
                        ))}
                    </div>

                    {/* Connection Lines (Hint) */}
                    {showHint && (
                        <div className="hidden md:flex items-center justify-center">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-4xl"
                            >
                                ↔️
                            </motion.div>
                        </div>
                    )}

                    {/* Drop Zones (Right/Bottom) */}
                    <div className="flex flex-row md:flex-col gap-3 flex-wrap justify-center">
                        <div className="text-center mb-2 w-full">
                            <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                                🎯 Letakkan di sini
                            </span>
                        </div>
                        {dropZones.map((zone, index) => (
                            <motion.div
                                key={zone.id}
                                data-zone-id={zone.id}
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                                onDragOver={(e) => {
                                    e.preventDefault();
                                    if (!zone.matchedItem) setHoveredZone(zone.id);
                                }}
                                onDragLeave={() => setHoveredZone(null)}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    handleDrop(zone);
                                }}
                                className={`
                                    w-16 h-16 md:w-20 md:h-20
                                    rounded-2xl shadow-lg
                                    flex flex-col items-center justify-center
                                    border-4 border-dashed transition-all relative
                                    ${zone.matchedItem 
                                        ? 'bg-green-100 border-green-400' 
                                        : 'bg-gray-50 border-gray-300'}
                                    ${hoveredZone === zone.id && !zone.matchedItem 
                                        ? 'bg-green-50 border-green-400 scale-110' 
                                        : ''}
                                    ${zone.isCorrect === false ? 'bg-red-100 border-red-400 animate-shake' : ''}
                                `}
                            >
                                {zone.matchedItem ? (
                                    <>
                                        <span className="text-3xl md:text-4xl">{zone.matchedItem.emoji}</span>
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            className="absolute -top-2 -right-2 bg-green-500 p-1 rounded-full"
                                        >
                                            <Check className="w-4 h-4 text-white" />
                                        </motion.div>
                                    </>
                                ) : (
                                    <>
                                        <span className="text-3xl md:text-4xl opacity-60">{zone.emoji}</span>
                                        <span className="text-[10px] md:text-xs font-bold text-gray-400 mt-1">{zone.name}</span>
                                    </>
                                )}

                                {zone.isCorrect === false && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        exit={{ scale: 0 }}
                                        className="absolute -top-2 -right-2 bg-red-500 p-1 rounded-full"
                                    >
                                        <X className="w-4 h-4 text-white" />
                                    </motion.div>
                                )}
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Instructions */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center mt-4"
                >
                    <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur px-4 py-2 rounded-full shadow-lg text-sm">
                        <span>💡</span>
                        <span className="text-gray-600 font-medium">
                            {draggedItem 
                                ? `Menyeret ${draggedItem.name}... Lepaskan di tempat yang cocok!`
                                : "Tarik gambar dari kiri ke tempat yang cocok di kanan"}
                        </span>
                    </div>
                </motion.div>

                {/* Dragged Item Overlay (for visual feedback) */}
                <AnimatePresence>
                    {draggedItem && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-blue-500 text-white px-4 py-2 rounded-full font-bold shadow-xl z-50"
                        >
                            Menyeret: {draggedItem.emoji} {draggedItem.name}
                        </motion.div>
                    )}
                </AnimatePresence>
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
                totalQuestions={pairsCount}
                starsEarned={Math.max(1, level * 2 - Math.floor(attempts / pairsCount))}
                title="COCOK SEMUA!"
                message={`Kamu mencocokkan ${score} pasang dalam ${attempts} percobaan!`}
                onPlayAgain={() => {
                    setShowCelebration(false);
                    initGame();
                }}
                onContinue={() => {
                    setShowCelebration(false);
                    // Switch to next game mode
                    const currentIndex = gameModes.findIndex(m => m.id === gameMode);
                    const nextMode = gameModes[(currentIndex + 1) % gameModes.length];
                    setGameMode(nextMode.id);
                }}
                onClose={() => setShowCelebration(false)}
            />
        </main>
    );
}
