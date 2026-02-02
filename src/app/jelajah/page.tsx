// src/app/jelajah/page.tsx
// JELAJAH RIMBA - Dengan Animasi Seperti Video
"use client";

import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { useState, useEffect, useCallback } from "react";
import { Volume2, Star, Eye, MapPin, Sparkles, ChevronRight, X, Info, Target } from "lucide-react";
import Navigation from "@/components/Navigation";
import { useGameStore } from "@/store/useGameStore";
import { useGameAudio } from "@/hooks/useAudio";
import confetti from "canvas-confetti";

// ============ DATA HEWAN & LOKASI ============
const SAFARI_LOCATIONS = [
    {
        id: "savanna",
        name: "Padang Savana",
        emoji: "🌾",
        bgGradient: "from-amber-200 via-yellow-100 to-orange-200",
        description: "Padang rumput yang luas dengan pohon akasia",
        animals: [
            { id: "lion", emoji: "🦁", name: "Singa", hidden: false, x: 30, y: 40, fact: "Singa adalah raja hutan! Aumannya terdengar hingga 8 km!", size: "large" },
            { id: "zebra", emoji: "🦓", name: "Zebra", hidden: true, x: 70, y: 50, fact: "Setiap zebra punya pola garis yang unik seperti sidik jari!", size: "medium", hideSpot: "grass" },
            { id: "elephant", emoji: "🐘", name: "Gajah", hidden: false, x: 50, y: 60, fact: "Gajah bisa mengingat teman-temannya selama puluhan tahun!", size: "large" },
            { id: "giraffe", emoji: "🦒", name: "Jerapah", hidden: true, x: 85, y: 35, fact: "Lidah jerapah berwarna biru dan panjangnya 50 cm!", size: "large", hideSpot: "tree" },
        ],
        obstacles: [
            { id: "tree1", emoji: "🌳", x: 80, y: 30, type: "tree" },
            { id: "tree2", emoji: "🌴", x: 20, y: 70, type: "tree" },
            { id: "grass1", emoji: "🌾", x: 65, y: 55, type: "grass" },
            { id: "rock1", emoji: "🪨", x: 40, y: 75, type: "rock" },
        ],
        mission: "Temukan 2 hewan yang bersembunyi di padang savana!",
    },
    {
        id: "jungle",
        name: "Hutan Tropis",
        emoji: "🌴",
        bgGradient: "from-green-300 via-emerald-200 to-teal-200",
        description: "Hutan lebat dengan pepohonan tinggi",
        animals: [
            { id: "monkey", emoji: "🐵", name: "Monyet", hidden: false, x: 25, y: 30, fact: "Monyet sangat cerdas dan bisa menggunakan alat!", size: "medium" },
            { id: "tiger", emoji: "🐯", name: "Harimau", hidden: true, x: 60, y: 45, fact: "Tidak ada dua harimau dengan pola belang yang sama!", size: "large", hideSpot: "bush" },
            { id: "parrot", emoji: "🦜", name: "Burung Kakaktua", hidden: false, x: 80, y: 25, fact: "Kakaktua bisa meniru suara manusia!", size: "small" },
            { id: "snake", emoji: "🐍", name: "Ular", hidden: true, x: 45, y: 70, fact: "Ular tidak punya kelopak mata, jadi tidur dengan mata terbuka!", size: "medium", hideSpot: "log" },
        ],
        obstacles: [
            { id: "bush1", emoji: "🌿", x: 55, y: 40, type: "bush" },
            { id: "tree3", emoji: "🌳", x: 70, y: 55, type: "tree" },
            { id: "log1", emoji: "🪵", x: 40, y: 65, type: "log" },
            { id: "flower1", emoji: "🌺", x: 15, y: 50, type: "flower" },
        ],
        mission: "Cari Harimau dan Ular yang bersembunyi di hutan!",
    },
    {
        id: "pond",
        name: "Kolam Ajaib",
        emoji: "💧",
        bgGradient: "from-blue-200 via-cyan-100 to-sky-200",
        description: "Kolam jernih dengan air yang tenang",
        animals: [
            { id: "frog", emoji: "🐸", name: "Katak", hidden: false, x: 35, y: 55, fact: "Katak bisa melompat 20 kali panjang tubuhnya!", size: "small" },
            { id: "duck", emoji: "🦆", name: "Bebek", hidden: false, x: 60, y: 40, fact: "Bebek punya bulu tahan air!", size: "medium" },
            { id: "fish", emoji: "🐠", name: "Ikan", hidden: true, x: 50, y: 70, fact: "Ikan mas bisa mengenali wajah manusia!", size: "small", hideSpot: "water" },
            { id: "turtle", emoji: "🐢", name: "Kura-kura", hidden: true, x: 25, y: 65, fact: "Kura-kura bisa hidup lebih dari 100 tahun!", size: "medium", hideSpot: "lily" },
        ],
        obstacles: [
            { id: "lily1", emoji: "🪷", x: 20, y: 60, type: "lily" },
            { id: "lily2", emoji: "🪷", x: 45, y: 50, type: "lily" },
            { id: "water1", emoji: "💧", x: 55, y: 65, type: "water" },
            { id: "reed1", emoji: "🌿", x: 75, y: 55, type: "reed" },
        ],
        mission: "Ikan dan Kura-kura bersembunyi di kolam. Temukan mereka!",
    },
];

// ============ KOMPONEN INTRO CINEMATIC ============
function IntroCinematic({ location, onComplete }: { location: typeof SAFARI_LOCATIONS[0], onComplete: () => void }) {
    const [step, setStep] = useState(0);
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakText } = useGameAudio();

    const introSteps = [
        { text: `Selamat datang di ${location.name}! 🌟`, emoji: location.emoji, duration: 2500 },
        { text: location.description, emoji: "✨", duration: 2500 },
        { text: `MISI: ${location.mission}`, emoji: "🎯", duration: 3000 },
        { text: "Ketuk tempat persembunyian untuk menemukan hewan!", emoji: "👆", duration: 2500 },
    ];

    useEffect(() => {
        if (soundEnabled && step < introSteps.length) {
            speakText(introSteps[step].text);
        }

        if (step < introSteps.length) {
            const timer = setTimeout(() => {
                setStep(prev => prev + 1);
            }, introSteps[step].duration);
            return () => clearTimeout(timer);
        } else {
            onComplete();
        }
    }, [step]);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center"
        >
            <div className="max-w-lg mx-4 text-center">
                <AnimatePresence mode="wait">
                    {step < introSteps.length && (
                        <motion.div
                            key={step}
                            initial={{ opacity: 0, y: 50, scale: 0.8 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -50, scale: 0.8 }}
                            transition={{ type: "spring", stiffness: 300, damping: 25 }}
                            className="space-y-6"
                        >
                            {/* Animated Emoji */}
                            <motion.div
                                animate={{ 
                                    scale: [1, 1.2, 1],
                                    rotate: [0, -10, 10, 0],
                                }}
                                transition={{ duration: 1, repeat: Infinity }}
                                className="text-8xl md:text-9xl"
                            >
                                {introSteps[step].emoji}
                            </motion.div>

                            {/* Text */}
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.3 }}
                                className="text-2xl md:text-4xl font-black text-white leading-relaxed"
                            >
                                {introSteps[step].text}
                            </motion.p>

                            {/* Progress dots */}
                            <div className="flex justify-center gap-2 pt-4">
                                {introSteps.map((_, i) => (
                                    <motion.div
                                        key={i}
                                        className={`w-3 h-3 rounded-full ${i === step ? 'bg-yellow-400' : 'bg-white/30'}`}
                                        animate={i === step ? { scale: [1, 1.3, 1] } : {}}
                                        transition={{ repeat: Infinity, duration: 0.5 }}
                                    />
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Skip button */}
                <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    onClick={onComplete}
                    className="mt-8 px-6 py-2 bg-white/20 text-white rounded-full font-bold hover:bg-white/30 transition-colors"
                >
                    Lewati →
                </motion.button>
            </div>
        </motion.div>
    );
}

// ============ KOMPONEN HEWAN ANIMATED ============
function AnimatedAnimal({ 
    animal, 
    isFound, 
    isHidden,
    onClick,
    showHint 
}: { 
    animal: typeof SAFARI_LOCATIONS[0]["animals"][0],
    isFound: boolean,
    isHidden: boolean,
    onClick: () => void,
    showHint: boolean
}) {
    const controls = useAnimation();
    
    // Random idle animation
    useEffect(() => {
        if (!isHidden || isFound) {
            const randomAnimation = async () => {
                while (true) {
                    await controls.start({
                        y: [0, -10, 0],
                        rotate: [0, -5, 5, 0],
                        transition: { duration: 2 + Math.random() * 2 }
                    });
                    await new Promise(resolve => setTimeout(resolve, Math.random() * 2000));
                }
            };
            randomAnimation();
        }
    }, [isHidden, isFound, controls]);

    const sizeClasses = {
        small: "text-4xl md:text-5xl",
        medium: "text-5xl md:text-6xl",
        large: "text-6xl md:text-7xl",
    };

    if (isHidden && !isFound) {
        return null; // Tersembunyi, tidak ditampilkan
    }

    return (
        <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="absolute cursor-pointer"
            style={{ left: `${animal.x}%`, top: `${animal.y}%`, transform: 'translate(-50%, -50%)' }}
            onClick={onClick}
        >
            <motion.div
                animate={controls}
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
                className="relative"
            >
                {/* Glow effect when found */}
                {isFound && (
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="absolute inset-0 bg-yellow-400 rounded-full blur-xl"
                    />
                )}
                
                <span className={`${sizeClasses[animal.size as keyof typeof sizeClasses]} drop-shadow-lg relative z-10`}>
                    {animal.emoji}
                </span>

                {/* Name tag */}
                {isFound && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-white px-2 py-1 rounded-full text-xs font-bold text-gray-700 whitespace-nowrap shadow-lg"
                    >
                        {animal.name}
                    </motion.div>
                )}
            </motion.div>
        </motion.div>
    );
}

// ============ KOMPONEN TEMPAT PERSEMBUNYIAN ============
function HidingSpot({ 
    obstacle, 
    hasAnimal,
    isRevealed,
    onClick,
    showHint
}: { 
    obstacle: typeof SAFARI_LOCATIONS[0]["obstacles"][0],
    hasAnimal: boolean,
    isRevealed: boolean,
    onClick: () => void,
    showHint: boolean
}) {
    const [isShaking, setIsShaking] = useState(false);

    // Hint animation - obstacle shakes slightly
    useEffect(() => {
        if (showHint && hasAnimal && !isRevealed) {
            const interval = setInterval(() => {
                setIsShaking(true);
                setTimeout(() => setIsShaking(false), 500);
            }, 3000);
            return () => clearInterval(interval);
        }
    }, [showHint, hasAnimal, isRevealed]);

    return (
        <motion.div
            initial={{ scale: 0 }}
            animate={{ 
                scale: 1,
                x: isShaking ? [0, -5, 5, -5, 5, 0] : 0
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClick}
            className="absolute cursor-pointer"
            style={{ left: `${obstacle.x}%`, top: `${obstacle.y}%`, transform: 'translate(-50%, -50%)' }}
        >
            <span className="text-4xl md:text-5xl drop-shadow-lg">
                {obstacle.emoji}
            </span>
            
            {/* Sparkle hint */}
            {showHint && hasAnimal && !isRevealed && (
                <motion.div
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                    className="absolute -top-2 -right-2"
                >
                    <Sparkles className="w-4 h-4 text-yellow-400" />
                </motion.div>
            )}
        </motion.div>
    );
}

// ============ KOMPONEN ANIMAL INFO MODAL ============
function AnimalInfoModal({ animal, onClose }: { animal: typeof SAFARI_LOCATIONS[0]["animals"][0] | null, onClose: () => void }) {
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakText } = useGameAudio();

    useEffect(() => {
        if (animal && soundEnabled) {
            speakText(`${animal.name}! ${animal.fact}`);
        }
    }, [animal, soundEnabled, speakText]);

    if (!animal) return null;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 10 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-3xl p-6 max-w-md w-full shadow-2xl border-4 border-white"
                onClick={e => e.stopPropagation()}
            >
                {/* Close button */}
                <button onClick={onClose} className="absolute top-4 right-4 bg-white/80 p-2 rounded-full">
                    <X className="w-5 h-5 text-gray-600" />
                </button>

                {/* Animated emoji */}
                <motion.div
                    animate={{ y: [0, -15, 0], rotate: [0, -5, 5, 0] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="text-center mb-4"
                >
                    <span className="text-8xl">{animal.emoji}</span>
                </motion.div>

                {/* Name */}
                <h3 className="text-3xl font-black text-center text-gray-800 mb-2">{animal.name}</h3>

                {/* Badge */}
                <div className="flex justify-center mb-4">
                    <span className="bg-green-500 text-white px-4 py-1 rounded-full text-sm font-bold flex items-center gap-1">
                        <Eye className="w-4 h-4" /> Ditemukan!
                    </span>
                </div>

                {/* Fact */}
                <div className="bg-white/80 rounded-2xl p-4 mb-4">
                    <div className="flex items-start gap-2">
                        <Info className="w-5 h-5 text-amber-600 mt-1 flex-shrink-0" />
                        <div>
                            <p className="text-sm font-bold text-amber-800 mb-1">Tahukah Kamu?</p>
                            <p className="text-gray-700 font-medium">{animal.fact}</p>
                        </div>
                    </div>
                </div>

                {/* Sound button */}
                <button
                    onClick={() => soundEnabled && speakText(`${animal.name}! ${animal.fact}`)}
                    className="w-full bg-amber-500 text-white py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-amber-600 transition-colors"
                >
                    <Volume2 className="w-5 h-5" /> Dengarkan Lagi
                </button>
            </motion.div>
        </motion.div>
    );
}

// ============ KOMPONEN MISSION COMPLETE ============
function MissionComplete({ location, foundCount, totalHidden, starsEarned, onNext, onReplay }: {
    location: typeof SAFARI_LOCATIONS[0],
    foundCount: number,
    totalHidden: number,
    starsEarned: number,
    onNext: () => void,
    onReplay: () => void
}) {
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakCelebration, playCorrect } = useGameAudio();

    useEffect(() => {
        if (soundEnabled) {
            playCorrect();
            setTimeout(() => {
                speakCelebration(`Misi selesai! Kamu menemukan ${foundCount} hewan dan mendapat ${starsEarned} bintang!`);
            }, 500);
        }

        confetti({
            particleCount: 150,
            spread: 100,
            origin: { y: 0.6 },
        });
    }, []);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
        >
            <motion.div
                initial={{ scale: 0, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-3xl p-8 max-w-md w-full shadow-2xl border-4 border-white text-center"
            >
                {/* Trophy */}
                <motion.div
                    animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="text-8xl mb-4"
                >
                    🏆
                </motion.div>

                <h2 className="text-3xl font-black text-white mb-2">MISI SELESAI!</h2>
                <p className="text-white/90 font-bold mb-4">{location.name} berhasil dijelajahi!</p>

                {/* Stats */}
                <div className="bg-white/20 rounded-2xl p-4 mb-6">
                    <div className="flex justify-around">
                        <div className="text-center">
                            <p className="text-4xl font-black text-white">{foundCount}</p>
                            <p className="text-white/80 text-sm font-bold">Hewan Ditemukan</p>
                        </div>
                        <div className="text-center">
                            <p className="text-4xl font-black text-yellow-300">+{starsEarned}</p>
                            <p className="text-white/80 text-sm font-bold">Bintang</p>
                        </div>
                    </div>
                </div>

                {/* Stars */}
                <div className="flex justify-center gap-2 mb-6">
                    {[1, 2, 3, 4, 5].map((star, i) => (
                        <motion.span
                            key={i}
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className={`text-4xl ${i < starsEarned ? '' : 'opacity-30'}`}
                        >
                            ⭐
                        </motion.span>
                    ))}
                </div>

                {/* Buttons */}
                <div className="flex gap-3">
                    <button
                        onClick={onReplay}
                        className="flex-1 bg-white/30 text-white py-3 rounded-2xl font-bold hover:bg-white/40 transition-colors"
                    >
                        🔄 Ulangi
                    </button>
                    <button
                        onClick={onNext}
                        className="flex-1 bg-white text-green-600 py-3 rounded-2xl font-bold hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
                    >
                        Lanjut <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
}

// ============ MAIN COMPONENT ============
export default function JelajahPage() {
    const [mounted, setMounted] = useState(false);
    const [currentLocationIndex, setCurrentLocationIndex] = useState(0);
    const [showIntro, setShowIntro] = useState(true);
    const [foundAnimals, setFoundAnimals] = useState<string[]>([]);
    const [selectedAnimal, setSelectedAnimal] = useState<typeof SAFARI_LOCATIONS[0]["animals"][0] | null>(null);
    const [showMissionComplete, setShowMissionComplete] = useState(false);
    const [showHint, setShowHint] = useState(false);

    const addStar = useGameStore((state) => state.addStar);
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakText, playClick, playCorrect, playWrong } = useGameAudio();

    const currentLocation = SAFARI_LOCATIONS[currentLocationIndex];
    const hiddenAnimals = currentLocation.animals.filter(a => a.hidden);
    const foundHiddenCount = foundAnimals.filter(id => 
        hiddenAnimals.some(a => a.id === id)
    ).length;

    useEffect(() => {
        setMounted(true);
    }, []);

    // Check mission complete
    useEffect(() => {
        if (foundHiddenCount === hiddenAnimals.length && hiddenAnimals.length > 0 && !showMissionComplete && !showIntro) {
            setTimeout(() => {
                setShowMissionComplete(true);
            }, 1000);
        }
    }, [foundHiddenCount, hiddenAnimals.length, showMissionComplete, showIntro]);

    const handleObstacleClick = (obstacle: typeof SAFARI_LOCATIONS[0]["obstacles"][0]) => {
        if (soundEnabled) playClick();

        // Check if any hidden animal is at this spot
        const hiddenAnimal = currentLocation.animals.find(
            a => a.hidden && a.hideSpot === obstacle.type && !foundAnimals.includes(a.id)
        );

        if (hiddenAnimal) {
            // Found hidden animal!
            setFoundAnimals(prev => [...prev, hiddenAnimal.id]);
            setSelectedAnimal(hiddenAnimal);
            addStar(3);
            
            if (soundEnabled) {
                playCorrect();
            }

            confetti({
                particleCount: 50,
                spread: 60,
                origin: { x: obstacle.x / 100, y: obstacle.y / 100 },
            });
        } else {
            // Nothing here
            if (soundEnabled) {
                speakText("Tidak ada hewan di sini. Coba tempat lain!");
            }
        }
    };

    const handleAnimalClick = (animal: typeof SAFARI_LOCATIONS[0]["animals"][0]) => {
        if (soundEnabled) playClick();
        
        if (!animal.hidden || foundAnimals.includes(animal.id)) {
            setSelectedAnimal(animal);
            if (!foundAnimals.includes(animal.id)) {
                setFoundAnimals(prev => [...prev, animal.id]);
                addStar(1);
            }
        }
    };

    const handleNextLocation = () => {
        const nextIndex = (currentLocationIndex + 1) % SAFARI_LOCATIONS.length;
        setCurrentLocationIndex(nextIndex);
        setFoundAnimals([]);
        setShowMissionComplete(false);
        setShowIntro(true);
        setShowHint(false);
    };

    const handleReplay = () => {
        setFoundAnimals([]);
        setShowMissionComplete(false);
        setShowIntro(true);
        setShowHint(false);
    };

    if (!mounted) {
        return (
            <main className="min-h-screen bg-gradient-to-b from-amber-100 to-orange-100 flex items-center justify-center">
                <motion.div
                    animate={{ scale: [1, 1.2, 1], rotate: [0, 360] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-8xl"
                >
                    🌍
                </motion.div>
            </main>
        );
    }

    return (
        <main className={`h-screen bg-gradient-to-br ${currentLocation.bgGradient} pt-24 pb-6 overflow-hidden flex flex-col no-select`}>
            <Navigation title="🌍 Jelajah Rimba" />

            {/* Intro Cinematic */}
            <AnimatePresence>
                {showIntro && (
                    <IntroCinematic 
                        location={currentLocation} 
                        onComplete={() => setShowIntro(false)} 
                    />
                )}
            </AnimatePresence>

            <div className="max-w-6xl mx-auto px-4 flex-1 flex flex-col w-full">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-wrap items-center justify-between gap-4 mb-4"
                >
                    {/* Location Info */}
                    <div className="flex items-center gap-3">
                        <span className="text-4xl">{currentLocation.emoji}</span>
                        <div>
                            <h2 className="text-2xl font-black text-gray-800">{currentLocation.name}</h2>
                            <p className="text-sm text-gray-600">{currentLocation.description}</p>
                        </div>
                    </div>

                    {/* Mission Progress */}
                    <div className="flex items-center gap-3">
                        <div className="bg-white/80 backdrop-blur px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
                            <Target className="w-5 h-5 text-amber-600" />
                            <span className="font-bold text-gray-700">
                                {foundHiddenCount}/{hiddenAnimals.length} tersembunyi
                            </span>
                        </div>

                        <button
                            onClick={() => setShowHint(!showHint)}
                            className={`px-4 py-2 rounded-full font-bold shadow-lg transition-all ${
                                showHint ? 'bg-yellow-400 text-white' : 'bg-white/80 text-gray-700'
                            }`}
                        >
                            💡 Petunjuk
                        </button>
                    </div>
                </motion.div>

                {/* Safari Area */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex-1 relative bg-gradient-to-b from-white/30 to-white/10 rounded-3xl border-4 border-white shadow-xl overflow-hidden"
                >
                    {/* Ground layer */}
                    <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-green-600/30 to-transparent" />

                    {/* Sky elements */}
                    <motion.div
                        animate={{ x: [0, 100, 0] }}
                        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                        className="absolute top-10 left-10 text-4xl opacity-50"
                    >
                        ☁️
                    </motion.div>
                    <motion.div
                        animate={{ x: [0, -80, 0] }}
                        transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
                        className="absolute top-20 right-20 text-3xl opacity-40"
                    >
                        ☁️
                    </motion.div>

                    {/* Obstacles (hiding spots) */}
                    {currentLocation.obstacles.map(obstacle => (
                        <HidingSpot
                            key={obstacle.id}
                            obstacle={obstacle}
                            hasAnimal={currentLocation.animals.some(
                                a => a.hidden && a.hideSpot === obstacle.type && !foundAnimals.includes(a.id)
                            )}
                            isRevealed={currentLocation.animals.some(
                                a => a.hideSpot === obstacle.type && foundAnimals.includes(a.id)
                            )}
                            onClick={() => handleObstacleClick(obstacle)}
                            showHint={showHint}
                        />
                    ))}

                    {/* Animals */}
                    <AnimatePresence>
                        {currentLocation.animals.map(animal => (
                            <AnimatedAnimal
                                key={animal.id}
                                animal={animal}
                                isFound={foundAnimals.includes(animal.id)}
                                isHidden={animal.hidden}
                                onClick={() => handleAnimalClick(animal)}
                                showHint={showHint}
                            />
                        ))}
                    </AnimatePresence>

                    {/* Mascot Guide */}
                    <motion.div
                        initial={{ x: -100, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="absolute bottom-4 left-4 bg-white/90 backdrop-blur rounded-2xl p-3 shadow-lg max-w-xs"
                    >
                        <div className="flex items-start gap-2">
                            <motion.span
                                animate={{ rotate: [0, -10, 10, 0] }}
                                transition={{ repeat: Infinity, duration: 2 }}
                                className="text-3xl"
                            >
                                🦁
                            </motion.span>
                            <div>
                                <p className="font-bold text-gray-800 text-sm">Simba:</p>
                                <p className="text-gray-600 text-sm">
                                    {foundHiddenCount === 0 
                                        ? currentLocation.mission 
                                        : foundHiddenCount < hiddenAnimals.length 
                                            ? `Bagus! Masih ada ${hiddenAnimals.length - foundHiddenCount} hewan lagi!`
                                            : "Semua hewan ditemukan! 🎉"}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>

                {/* Location Selector */}
                <div className="flex justify-center gap-3 mt-4">
                    {SAFARI_LOCATIONS.map((loc, index) => (
                        <motion.button
                            key={loc.id}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                                if (index !== currentLocationIndex) {
                                    setCurrentLocationIndex(index);
                                    setFoundAnimals([]);
                                    setShowIntro(true);
                                    setShowMissionComplete(false);
                                }
                            }}
                            className={`px-4 py-2 rounded-full font-bold flex items-center gap-2 transition-all ${
                                index === currentLocationIndex
                                    ? 'bg-white text-gray-800 shadow-lg scale-110'
                                    : 'bg-white/50 text-gray-600 hover:bg-white/70'
                            }`}
                        >
                            <span className="text-xl">{loc.emoji}</span>
                            <span className="hidden sm:inline">{loc.name}</span>
                        </motion.button>
                    ))}
                </div>
            </div>

            {/* Animal Info Modal */}
            <AnimatePresence>
                {selectedAnimal && !showMissionComplete && (
                    <AnimalInfoModal 
                        animal={selectedAnimal} 
                        onClose={() => setSelectedAnimal(null)} 
                    />
                )}
            </AnimatePresence>

            {/* Mission Complete */}
            <AnimatePresence>
                {showMissionComplete && (
                    <MissionComplete
                        location={currentLocation}
                        foundCount={foundAnimals.length}
                        totalHidden={hiddenAnimals.length}
                        starsEarned={Math.min(5, foundAnimals.length + hiddenAnimals.length)}
                        onNext={handleNextLocation}
                        onReplay={handleReplay}
                    />
                )}
            </AnimatePresence>
        </main>
    );
}