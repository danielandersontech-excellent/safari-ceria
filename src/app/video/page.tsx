// src/app/video/page.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { Play, Pause, Volume2, ArrowRight, ArrowLeft, BookOpen, Star, CheckCircle, SkipForward, Home } from "lucide-react";
import Navigation from "@/components/Navigation";
import { useGameStore } from "@/store/useGameStore";
import { useGameAudio } from "@/hooks/useAudio";
import confetti from "canvas-confetti";

// Video lessons data dengan subtitle untuk literasi
const videoLessons = [
    {
        id: "hewan-darat",
        title: "Mengenal Hewan Darat",
        emoji: "🦁",
        color: "from-amber-400 to-orange-500",
        starsReward: 5,
        slides: [
            {
                emoji: "🌍",
                title: "Hewan Darat",
                text: "Hewan darat adalah hewan yang hidup di daratan. Mereka punya kaki untuk berjalan dan berlari!",
                bgColor: "bg-gradient-to-br from-green-200 to-emerald-300",
                funFact: "Ada lebih dari 6 juta jenis hewan darat di bumi!"
            },
            {
                emoji: "🦁",
                title: "Singa - Raja Hutan",
                text: "Singa adalah raja hutan! Singa jantan punya rambut lebat di lehernya yang disebut surai.",
                bgColor: "bg-gradient-to-br from-amber-200 to-yellow-300",
                funFact: "Auman singa bisa terdengar dari jarak 8 kilometer!"
            },
            {
                emoji: "🐘",
                title: "Gajah - Raksasa Lembut",
                text: "Gajah adalah hewan darat terbesar! Belalainya bisa mengambil makanan dan menyemprotkan air.",
                bgColor: "bg-gradient-to-br from-gray-200 to-slate-300",
                funFact: "Gajah bisa mengingat teman-temannya selama bertahun-tahun!"
            },
            {
                emoji: "🦒",
                title: "Jerapah - Si Tinggi",
                text: "Jerapah adalah hewan tertinggi di dunia! Lehernya sangat panjang untuk mencapai daun di pohon tinggi.",
                bgColor: "bg-gradient-to-br from-yellow-200 to-amber-300",
                funFact: "Lidah jerapah berwarna biru dan panjangnya 50 cm!"
            },
            {
                emoji: "🐯",
                title: "Harimau - Kucing Besar",
                text: "Harimau adalah kucing terbesar di dunia! Belangnya unik seperti sidik jari manusia.",
                bgColor: "bg-gradient-to-br from-orange-200 to-red-300",
                funFact: "Tidak ada dua harimau dengan pola belang yang sama!"
            }
        ]
    },
    {
        id: "hewan-air",
        title: "Mengenal Hewan Air",
        emoji: "🐬",
        color: "from-blue-400 to-cyan-500",
        starsReward: 5,
        slides: [
            {
                emoji: "🌊",
                title: "Hewan Air",
                text: "Hewan air hidup di dalam air seperti laut, sungai, dan danau. Mereka punya sirip untuk berenang!",
                bgColor: "bg-gradient-to-br from-blue-200 to-cyan-300",
                funFact: "Laut menutupi 70% permukaan bumi!"
            },
            {
                emoji: "🐬",
                title: "Lumba-lumba - Si Pintar",
                text: "Lumba-lumba sangat cerdas dan ramah! Mereka suka bermain dan bisa melompat tinggi dari air.",
                bgColor: "bg-gradient-to-br from-cyan-200 to-blue-300",
                funFact: "Lumba-lumba tidur dengan satu mata terbuka!"
            },
            {
                emoji: "🐙",
                title: "Gurita - Delapan Lengan",
                text: "Gurita punya 8 lengan dan bisa berubah warna! Mereka sangat pintar dan bisa membuka toples.",
                bgColor: "bg-gradient-to-br from-purple-200 to-pink-300",
                funFact: "Gurita punya 3 jantung dan darah biru!"
            },
            {
                emoji: "🐠",
                title: "Ikan - Penghuni Laut",
                text: "Ada ribuan jenis ikan di laut! Mereka bernapas dengan insang dan punya sisik yang berkilau.",
                bgColor: "bg-gradient-to-br from-orange-200 to-yellow-300",
                funFact: "Ikan badut bisa berubah jenis kelamin!"
            },
            {
                emoji: "🐢",
                title: "Penyu - Pelancong Laut",
                text: "Penyu bisa berenang ribuan kilometer! Mereka kembali ke pantai tempat mereka lahir untuk bertelur.",
                bgColor: "bg-gradient-to-br from-green-200 to-teal-300",
                funFact: "Penyu bisa hidup lebih dari 100 tahun!"
            }
        ]
    },
    {
        id: "angka-1-5",
        title: "Belajar Angka 1-5",
        emoji: "🔢",
        color: "from-green-400 to-emerald-500",
        starsReward: 5,
        slides: [
            {
                emoji: "🔢",
                title: "Ayo Belajar Angka!",
                text: "Angka membantu kita menghitung banyak benda. Ayo belajar angka 1 sampai 5!",
                bgColor: "bg-gradient-to-br from-green-200 to-emerald-300",
                funFact: "Manusia sudah menggunakan angka sejak 5000 tahun lalu!"
            },
            {
                emoji: "1️⃣",
                title: "Angka SATU",
                text: "SATU! Seperti satu matahari di langit, satu hidung di wajah kita, atau satu hati untuk menyayangi!",
                bgColor: "bg-gradient-to-br from-red-200 to-pink-300",
                funFact: "Angka 1 adalah angka pertama yang dipelajari manusia!"
            },
            {
                emoji: "2️⃣",
                title: "Angka DUA",
                text: "DUA! Seperti dua mata kita untuk melihat, dua telinga untuk mendengar, atau dua tangan untuk memeluk!",
                bgColor: "bg-gradient-to-br from-orange-200 to-amber-300",
                funFact: "Bebek selalu berjalan berpasangan!"
            },
            {
                emoji: "3️⃣",
                title: "Angka TIGA",
                text: "TIGA! Seperti tiga warna lampu lalu lintas - merah, kuning, hijau! Atau tiga roda becak!",
                bgColor: "bg-gradient-to-br from-yellow-200 to-lime-300",
                funFact: "Segitiga punya 3 sisi dan 3 sudut!"
            },
            {
                emoji: "4️⃣",
                title: "Angka EMPAT",
                text: "EMPAT! Seperti empat kaki meja, empat roda mobil, atau empat arah mata angin!",
                bgColor: "bg-gradient-to-br from-blue-200 to-cyan-300",
                funFact: "Kupu-kupu punya 4 sayap yang indah!"
            },
            {
                emoji: "5️⃣",
                title: "Angka LIMA",
                text: "LIMA! Seperti lima jari tangan kita - bisa untuk menghitung, menulis, dan makan!",
                bgColor: "bg-gradient-to-br from-purple-200 to-violet-300",
                funFact: "Bintang laut punya 5 lengan!"
            }
        ]
    },
    {
        id: "warna",
        title: "Mengenal Warna",
        emoji: "🌈",
        color: "from-pink-400 to-purple-500",
        starsReward: 5,
        slides: [
            {
                emoji: "🌈",
                title: "Dunia Penuh Warna!",
                text: "Dunia kita penuh dengan warna-warna indah! Ayo kenali warna-warna dasar bersama!",
                bgColor: "bg-gradient-to-br from-pink-200 to-purple-300",
                funFact: "Pelangi punya 7 warna yang indah!"
            },
            {
                emoji: "🔴",
                title: "Warna MERAH",
                text: "MERAH seperti apel, tomat, dan hati! Merah adalah warna yang hangat, berani, dan penuh semangat!",
                bgColor: "bg-gradient-to-br from-red-300 to-rose-400",
                funFact: "Warna merah bisa membuat jantung berdetak lebih cepat!"
            },
            {
                emoji: "🟡",
                title: "Warna KUNING",
                text: "KUNING seperti matahari, pisang, dan bunga matahari! Kuning adalah warna yang ceria dan bahagia!",
                bgColor: "bg-gradient-to-br from-yellow-300 to-amber-400",
                funFact: "Lebah sangat menyukai warna kuning!"
            },
            {
                emoji: "🔵",
                title: "Warna BIRU",
                text: "BIRU seperti langit cerah dan laut yang luas! Biru adalah warna yang tenang dan menyejukkan!",
                bgColor: "bg-gradient-to-br from-blue-300 to-cyan-400",
                funFact: "Warna biru adalah warna favorit kebanyakan orang!"
            },
            {
                emoji: "🟢",
                title: "Warna HIJAU",
                text: "HIJAU seperti daun, rumput, dan pohon! Hijau adalah warna alam yang segar dan menyehatkan mata!",
                bgColor: "bg-gradient-to-br from-green-300 to-emerald-400",
                funFact: "Warna hijau melambangkan kehidupan dan harapan!"
            }
        ]
    }
];

export default function VideoPage() {
    const [mounted, setMounted] = useState(false);
    const [selectedLesson, setSelectedLesson] = useState<typeof videoLessons[0] | null>(null);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isCompleted, setIsCompleted] = useState(false);
    const [showSubtitle, setShowSubtitle] = useState(true);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const addStar = useGameStore((state) => state.addStar);
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const completedLessons = useGameStore((state) => state.completedLessons);
    const completeLesson = useGameStore((state) => state.completeLesson);
    const { speakText, speakCelebration, playClick, playCorrect } = useGameAudio();

    useEffect(() => {
        setMounted(true);
    }, []);

    // Welcome speech
    useEffect(() => {
        if (mounted && soundEnabled && !selectedLesson) {
            setTimeout(() => {
                speakText("Selamat datang di Video Pembelajaran! Pilih video untuk mulai belajar!");
            }, 500);
        }
    }, [mounted, soundEnabled, selectedLesson, speakText]);

    // Auto-play slides with voice narration
    useEffect(() => {
        if (isPlaying && selectedLesson) {
            timerRef.current = setInterval(() => {
                setCurrentSlide(prev => {
                    if (prev < selectedLesson.slides.length - 1) {
                        const nextSlide = prev + 1;
                        // Speak the next slide content
                        if (soundEnabled) {
                            const slide = selectedLesson.slides[nextSlide];
                            speakText(`${slide.title}. ${slide.text}. Tahukah kamu? ${slide.funFact}`);
                        }
                        return nextSlide;
                    } else {
                        // Lesson complete
                        setIsPlaying(false);
                        handleLessonComplete();
                        return prev;
                    }
                });
            }, 10000); // 10 seconds per slide for better comprehension
        }

        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, [isPlaying, selectedLesson, soundEnabled, speakText]);

    const handleLessonComplete = () => {
        if (!selectedLesson || isCompleted) return;
        
        setIsCompleted(true);
        
        // Only give reward if not completed before
        if (!completedLessons.includes(selectedLesson.id)) {
            completeLesson(selectedLesson.id);
            addStar(selectedLesson.starsReward);
        }

        if (soundEnabled) {
            playCorrect();
            setTimeout(() => {
                speakCelebration(`Luar biasa! Kamu sudah selesai menonton ${selectedLesson.title}! Kamu mendapat ${selectedLesson.starsReward} bintang!`);
            }, 500);
        }

        confetti({
            particleCount: 150,
            spread: 100,
            origin: { y: 0.6 },
            colors: ['#FF6B6B', '#4ECDC4', '#FFE66D', '#FF9FF3', '#74B9FF', '#A29BFE']
        });
    };

    const startLesson = (lesson: typeof videoLessons[0]) => {
        if (soundEnabled) playClick();
        setSelectedLesson(lesson);
        setCurrentSlide(0);
        setIsPlaying(false);
        setIsCompleted(false);

        // Speak lesson introduction
        setTimeout(() => {
            if (soundEnabled) {
                speakText(`${lesson.title}. Tekan tombol play untuk mulai menonton!`);
            }
        }, 300);
    };

    const togglePlay = () => {
        if (soundEnabled) playClick();
        
        if (!isPlaying && selectedLesson) {
            // Starting playback - speak current slide
            const slide = selectedLesson.slides[currentSlide];
            if (soundEnabled) {
                speakText(`${slide.title}. ${slide.text}. Tahukah kamu? ${slide.funFact}`);
            }
        }
        
        setIsPlaying(!isPlaying);
    };

    const goToSlide = (index: number) => {
        if (soundEnabled) playClick();
        setCurrentSlide(index);
        setIsPlaying(false);
        
        if (selectedLesson && soundEnabled) {
            const slide = selectedLesson.slides[index];
            speakText(`${slide.title}. ${slide.text}. Tahukah kamu? ${slide.funFact}`);
        }
    };

    const nextSlide = () => {
        if (selectedLesson && currentSlide < selectedLesson.slides.length - 1) {
            goToSlide(currentSlide + 1);
        } else if (selectedLesson && currentSlide === selectedLesson.slides.length - 1) {
            handleLessonComplete();
        }
    };

    const prevSlide = () => {
        if (currentSlide > 0) {
            goToSlide(currentSlide - 1);
        }
    };

    const backToMenu = () => {
        if (soundEnabled) playClick();
        setSelectedLesson(null);
        setCurrentSlide(0);
        setIsPlaying(false);
        setIsCompleted(false);
    };

    if (!mounted) {
        return (
            <main className="min-h-screen bg-gradient-to-br from-rose-100 via-pink-50 to-purple-100 flex items-center justify-center">
                <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="text-center"
                >
                    <span className="text-8xl block mb-4">🎬</span>
                    <p className="text-2xl font-bold text-pink-600">Menyiapkan Video...</p>
                </motion.div>
            </main>
        );
    }

    // ============ VIDEO PLAYER VIEW ============
    if (selectedLesson) {
        const slide = selectedLesson.slides[currentSlide];
        
        return (
            <main className="h-screen bg-gradient-to-br from-rose-100 via-pink-50 to-purple-100 pt-24 pb-6 overflow-auto flex flex-col no-select">
                <Navigation title="🎬 Video Belajar" />

                <div className="max-w-4xl mx-auto px-4 flex-1 flex flex-col w-full">
                    {/* Back Button */}
                    <motion.button
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={backToMenu}
                        className="self-start mb-4 flex items-center gap-2 bg-white/80 backdrop-blur px-4 py-2 rounded-full shadow-lg font-bold text-gray-600 hover:bg-white transition-colors"
                    >
                        <Home className="w-5 h-5" />
                        Kembali ke Menu
                    </motion.button>

                    {/* Video Player Area */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`${slide.bgColor} rounded-[2rem] p-6 md:p-8 shadow-2xl border-6 border-white flex-1 flex flex-col relative overflow-hidden`}
                    >
                        {/* Lesson Title */}
                        <h2 className="text-lg md:text-2xl font-black text-gray-800 text-center mb-4 bg-white/50 backdrop-blur rounded-full px-6 py-2 w-fit mx-auto">
                            📚 {selectedLesson.title}
                        </h2>

                        {/* Main Content Area */}
                        <div className="flex-1 flex flex-col items-center justify-center">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentSlide}
                                    initial={{ opacity: 0, x: 100 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -100 }}
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                    className="text-center w-full"
                                >
                                    {/* Big Emoji Animation */}
                                    <motion.div
                                        animate={{ 
                                            y: [0, -20, 0],
                                            rotate: [0, -5, 5, 0],
                                            scale: [1, 1.1, 1]
                                        }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                        className="text-7xl md:text-9xl mb-4 drop-shadow-xl"
                                    >
                                        {slide.emoji}
                                    </motion.div>

                                    {/* Slide Title */}
                                    <motion.h3
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.2 }}
                                        className="text-2xl md:text-4xl font-black text-gray-800 mb-4"
                                    >
                                        {slide.title}
                                    </motion.h3>

                                    {/* ============ SUBTITLE / LITERASI SECTION ============ */}
                                    {showSubtitle && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.3 }}
                                            className="space-y-3"
                                        >
                                            {/* Main Text - LITERASI */}
                                            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 md:p-6 max-w-2xl mx-auto shadow-lg border-4 border-white">
                                                <p className="text-lg md:text-2xl font-bold text-gray-700 leading-relaxed">
                                                    {slide.text}
                                                </p>
                                            </div>

                                            {/* Fun Fact Box - LITERASI TAMBAHAN */}
                                            <div className="bg-yellow-100/90 backdrop-blur-sm rounded-2xl p-3 md:p-4 max-w-xl mx-auto shadow-md border-4 border-yellow-200">
                                                <div className="flex items-start gap-2">
                                                    <span className="text-2xl">💡</span>
                                                    <div>
                                                        <p className="text-sm font-black text-yellow-800 mb-1">Tahukah Kamu?</p>
                                                        <p className="text-base md:text-lg font-bold text-yellow-900">
                                                            {slide.funFact}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        {/* Progress Indicator */}
                        <div className="flex justify-center gap-2 my-4">
                            {selectedLesson.slides.map((_, index) => (
                                <motion.button
                                    key={index}
                                    whileHover={{ scale: 1.3 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => goToSlide(index)}
                                    className={`w-3 h-3 md:w-4 md:h-4 rounded-full transition-all shadow-md ${
                                        index === currentSlide 
                                            ? 'bg-white scale-125 ring-2 ring-white ring-offset-2' 
                                            : index < currentSlide 
                                                ? 'bg-white/80' 
                                                : 'bg-white/40'
                                    }`}
                                />
                            ))}
                        </div>

                        {/* Slide Counter */}
                        <div className="text-center mb-3">
                            <span className="bg-white/60 backdrop-blur px-4 py-1 rounded-full text-sm font-bold text-gray-700">
                                Slide {currentSlide + 1} dari {selectedLesson.slides.length}
                            </span>
                        </div>

                        {/* Control Buttons */}
                        <div className="flex justify-center items-center gap-3 md:gap-4">
                            {/* Previous Button */}
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={prevSlide}
                                disabled={currentSlide === 0}
                                className={`p-3 rounded-full shadow-lg transition-all ${
                                    currentSlide === 0 
                                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                                        : 'bg-white text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                                <ArrowLeft className="w-6 h-6" />
                            </motion.button>

                            {/* Play/Pause Button */}
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={togglePlay}
                                className={`p-4 md:p-5 rounded-full shadow-xl text-white transition-all ${
                                    isPlaying 
                                        ? 'bg-gradient-to-r from-red-500 to-pink-500' 
                                        : 'bg-gradient-to-r from-green-500 to-emerald-500'
                                }`}
                            >
                                {isPlaying ? (
                                    <Pause className="w-8 h-8" />
                                ) : (
                                    <Play className="w-8 h-8" />
                                )}
                            </motion.button>

                            {/* Speak Button */}
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => {
                                    if (selectedLesson && soundEnabled) {
                                        speakText(`${slide.title}. ${slide.text}. Tahukah kamu? ${slide.funFact}`);
                                    }
                                }}
                                className="p-3 rounded-full shadow-lg bg-white text-blue-600 hover:bg-blue-50 transition-colors"
                            >
                                <Volume2 className="w-6 h-6" />
                            </motion.button>

                            {/* Next Button */}
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={nextSlide}
                                className="p-3 rounded-full shadow-lg bg-white text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                                {currentSlide === selectedLesson.slides.length - 1 ? (
                                    <CheckCircle className="w-6 h-6 text-green-500" />
                                ) : (
                                    <ArrowRight className="w-6 h-6" />
                                )}
                            </motion.button>
                        </div>

                        {/* Completion Badge */}
                        <AnimatePresence>
                            {isCompleted && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0, y: -20 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    className="absolute top-4 right-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 rounded-full font-bold flex items-center gap-2 shadow-lg"
                                >
                                    <CheckCircle className="w-5 h-5" />
                                    Selesai! +{selectedLesson.starsReward} ⭐
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </div>
            </main>
        );
    }

    // ============ LESSON SELECTION MENU ============
    return (
        <main className="h-screen bg-gradient-to-br from-rose-100 via-pink-50 to-purple-100 pt-24 pb-6 overflow-auto flex flex-col no-select">
            <Navigation title="🎬 Video Belajar" />

            <div className="max-w-5xl mx-auto px-4 flex-1 flex flex-col w-full">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-8"
                >
                    <h2 className="text-3xl md:text-5xl font-black text-pink-800 mb-3">
                        Video Pembelajaran 📚
                    </h2>
                    <p className="text-lg md:text-xl text-pink-600 font-medium">
                        Pilih video untuk mulai belajar dengan suara dan teks!
                    </p>
                </motion.div>

                {/* Video Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 flex-1">
                    {videoLessons.map((lesson, index) => {
                        const isLessonCompleted = completedLessons.includes(lesson.id);
                        
                        return (
                            <motion.div
                                key={lesson.id}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                whileHover={{ scale: 1.03, y: -5 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => startLesson(lesson)}
                                className={`bg-gradient-to-br ${lesson.color} rounded-[2rem] p-6 cursor-pointer 
                                          border-6 border-white shadow-xl hover:shadow-2xl transition-all relative overflow-hidden`}
                            >
                                {/* Completion Badge */}
                                {isLessonCompleted && (
                                    <motion.div 
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="absolute top-3 right-3 bg-green-500 text-white p-2 rounded-full shadow-lg"
                                    >
                                        <CheckCircle className="w-5 h-5" />
                                    </motion.div>
                                )}

                                <div className="flex items-center gap-4">
                                    {/* Emoji */}
                                    <motion.span
                                        animate={{ rotate: [0, -5, 5, 0] }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                        className="text-6xl md:text-7xl"
                                    >
                                        {lesson.emoji}
                                    </motion.span>

                                    {/* Info */}
                                    <div className="flex-1">
                                        <h3 className="text-xl md:text-2xl font-black text-white mb-2">
                                            {lesson.title}
                                        </h3>
                                        <div className="flex flex-wrap items-center gap-2 text-white/90">
                                            <span className="flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full text-sm font-bold">
                                                <BookOpen className="w-4 h-4" />
                                                {lesson.slides.length} Slide
                                            </span>
                                            <span className="flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full text-sm font-bold">
                                                <Star className="w-4 h-4" />
                                                +{lesson.starsReward} Bintang
                                            </span>
                                        </div>
                                    </div>

                                    {/* Play Icon */}
                                    <div className="bg-white/30 p-3 rounded-full">
                                        <Play className="w-6 h-6 text-white fill-white" />
                                    </div>
                                </div>

                                {/* Shine effect */}
                                <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 
                                              translate-x-[-100%] hover:translate-x-[100%] transition-transform duration-1000 pointer-events-none" />
                            </motion.div>
                        );
                    })}
                </div>

                {/* Info Box */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="mt-6 text-center"
                >
                    <div className="inline-flex items-center gap-3 bg-white/80 backdrop-blur px-6 py-3 rounded-full shadow-lg">
                        <Volume2 className="w-5 h-5 text-pink-500" />
                        <span className="text-gray-600 font-medium">
                            Video dilengkapi <strong>suara narasi</strong> dan <strong>teks subtitle</strong> untuk membantu belajar membaca!
                        </span>
                    </div>
                </motion.div>
            </div>
        </main>
    );
}
