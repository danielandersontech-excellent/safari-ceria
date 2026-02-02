// src/app/page.tsx
"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Star, Sparkles, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation"; // 🔥 UPDATE: Import Router
import { useGameStore } from "@/store/useGameStore";
import { useGameAudio } from "@/hooks/useAudio";
import { usePlayerData } from "@/hooks/usePlayerData"; // 🔥 UPDATE: Import Hook Player

const modules = [
    {
        id: "hewan",
        title: "Petualangan Rimba",
        emoji: "🦁",
        description: "Temukan hewan-hewan lucu di dalam hutan!",
        href: "/hewan",
        bgGradient: "from-amber-400 to-orange-500",
        borderColor: "border-amber-300",
        shadowColor: "shadow-amber-300/50",
        speech: "Petualangan Rimba! Temukan hewan-hewan lucu!"
    },
    {
        id: "berhitung",
        title: "Taman Berhitung",
        emoji: "🔢",
        description: "Belajar tambah-tambahan bersama hewan!",
        href: "/berhitung",
        bgGradient: "from-green-400 to-emerald-500",
        borderColor: "border-green-300",
        shadowColor: "shadow-green-300/50",
        speech: "Taman Berhitung! Belajar angka bersama hewan!"
    },
    {
        id: "cocok",
        title: "Cocokkan Gambar",
        emoji: "🧩",
        description: "Tarik dan cocokkan gambar yang sesuai!",
        href: "/cocok",
        bgGradient: "from-purple-400 to-pink-500",
        borderColor: "border-purple-300",
        shadowColor: "shadow-purple-300/50",
        speech: "Cocokkan Gambar! Tarik dan cocokkan gambar yang sesuai!"
    },
    {
        id: "puzzle",
        title: "Puzzle Rimba",
        emoji: "🖼️",
        description: "Susun gambar hewan favoritmu!",
        href: "/puzzle",
        bgGradient: "from-sky-400 to-blue-500",
        borderColor: "border-sky-300",
        shadowColor: "shadow-sky-300/50",
        speech: "Puzzle Rimba! Susun gambar menjadi utuh!"
    },
    // {
    //     id: "maze",
    //     title: "Labirin Rimba",
    //     emoji: "🌿",
    //     description: "Bantu hewan menemukan jalan pulang!",
    //     href: "/maze",
    //     bgGradient: "from-emerald-400 to-teal-500",
    //     borderColor: "border-emerald-300",
    //     shadowColor: "shadow-emerald-300/50",
    //     speech: "Labirin Rimba! Bantu hewan menemukan jalan pulang!"
    // },
    {
        id: "jejak",
        title: "Mencari Jejak",
        emoji: "🐾",
        description: "Ikuti jejak untuk menemukan hewan!",
        href: "/jejak",
        bgGradient: "from-amber-400 to-yellow-500",
        borderColor: "border-amber-300",
        shadowColor: "shadow-amber-300/50",
        speech: "Mencari Jejak! Ikuti jejak untuk menemukan hewan!"
    },
    {
        id: "video",
        title: "Video Belajar",
        emoji: "🎬",
        description: "Tonton video pembelajaran seru!",
        href: "/video",
        bgGradient: "from-rose-400 to-pink-500",
        borderColor: "border-rose-300",
        shadowColor: "shadow-rose-300/50",
        speech: "Video Belajar! Tonton video pembelajaran seru!"
    },
    {
        id: "reward",
        title: "Toko Stiker",
        emoji: "🎁",
        description: "Tukar bintangmu dengan stiker lucu!",
        href: "/reward",
        bgGradient: "from-violet-400 to-indigo-500",
        borderColor: "border-violet-300",
        shadowColor: "shadow-violet-300/50",
        speech: "Toko Stiker! Belanja stiker dengan bintangmu!"
    },
    // {
    //     id: "jelajah",
    //     title: "Jelajah Rimba",
    //     emoji: "🌍",
    //     description: "Jelajahi hutan & temukan hewan sembunyi!",
    //     href: "/jelajah",
    //     bgGradient: "from-teal-400 to-cyan-500",
    //     borderColor: "border-teal-300",
    //     shadowColor: "shadow-teal-300/50",
    //     speech: "Jelajah Rimba! Temukan hewan yang bersembunyi!",
    //     isNew: true
    // },
    {
        id: "maze-adventure",
        title: "Petualangan Labirin",
        emoji: "📖",
        description: "Cerita interaktif dengan animasi seru!",
        href: "/maze-adventure",
        bgGradient: "from-orange-400 to-red-500",
        borderColor: "border-orange-300",
        shadowColor: "shadow-orange-300/50",
        speech: "Petualangan Labirin! Bantu hewan dalam cerita seru!",
        isNew: true
    },
    {
        id: "video-animasi",
        title: "Video Animasi",
        emoji: "📺",
        description: "Tonton cerita animasi seperti kartun!",
        href: "/video-animasi",
        bgGradient: "from-fuchsia-400 to-purple-500",
        borderColor: "border-fuchsia-300",
        shadowColor: "shadow-fuchsia-300/50",
        speech: "Video Animasi! Tonton cerita hewan yang seru!",
        isNew: true
    },
];

const floatingEmojis = ["🌟", "🎈", "🦋", "🌸", "☁️", "🌈", "✨", "🎀"];

export default function HomePage() {
    const [mounted, setMounted] = useState(false);
    
    // 🔥 UPDATE: Ambil data player dari hook
    const { player, avatarEmoji, hasProfile, loaded } = usePlayerData();
    const router = useRouter();

    const stars = useGameStore((state) => state.stars);
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const toggleSound = useGameStore((state) => state.toggleSound);
    const { speakText, playClick } = useGameAudio();

    useEffect(() => {
        setMounted(true);
    }, []);

    // 🔥 UPDATE: Redirect Logic (Cara agar dia tampil diawal atau ditendang)
    useEffect(() => {
        // Hanya jalankan jika hook sudah selesai loading (loaded = true)
        if (loaded) {
            // Jika tidak ada profil (hasProfile = false), pindah ke opening
            if (!hasProfile) {
                router.push("/opening");
            }
        }
    }, [loaded, hasProfile, router]);

    // Sambutan suara saat halaman dimuat
    useEffect(() => {
        // 🔥 UPDATE: Ubah sambutan jadi pakai nama player
        if (mounted && soundEnabled && hasProfile) {
            const timer = setTimeout(() => {
                speakText(`Halo ${player.name}! Mau main apa hari ini?`);
            }, 800);
            return () => clearTimeout(timer);
        }
    }, [mounted, soundEnabled, speakText, hasProfile, player.name]);

    const handleModuleClick = (module: typeof modules[0]) => {
        if (soundEnabled) {
            playClick();
            speakText(module.speech);
        }
    };

    // 🔥 UPDATE: Tampilkan Loading Screen kalau data belum siap
    // Biar gak kedip saat ngecek data player
    if (!mounted || !loaded) {
        return (
            <main className="min-h-screen bg-sky-100 flex items-center justify-center">
                <div className="text-center">
                    <span className="text-6xl animate-bounce-soft block mb-4">🎪</span>
                    <h1 className="text-2xl font-black text-sky-600">Memuat Petualangan...</h1>
                </div>
            </main>
        );
    }

    // Jika sudah loaded tapi tidak punya profile, jangan render konten (karena akan di redirect)
    if (!hasProfile) return null;

    return (
        <main className="min-h-screen bg-gradient-to-b from-sky-200 via-sky-100 to-green-100 relative flex flex-col no-select">

            {/* Background Animasi */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                {floatingEmojis.map((emoji, i) => (
                    <motion.span
                        key={i}
                        className="absolute text-4xl opacity-20"
                        style={{ left: `${10 + (i * 12)}%`, top: `${20 + (i % 3) * 25}%` }}
                        animate={{ y: [0, -30, 0], rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 4 + i, repeat: Infinity }}
                    >
                        {emoji}
                    </motion.span>
                ))}
            </div>

            {/* Header */}
            <motion.header
                initial={{ y: -100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="sticky top-0 z-50 p-4 md:p-6 bg-gradient-to-b from-sky-200 to-transparent"
            >
                <div className="max-w-7xl mx-auto bg-white/60 backdrop-blur-md p-4 rounded-3xl border-4 border-white shadow-xl grid grid-cols-3 items-center w-full">

                    {/* Sound Toggle */}
                    <div className="flex justify-start">
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={toggleSound}
                            className={`p-3 rounded-full shadow-lg border-4 border-white transition-all
                ${soundEnabled 
                    ? 'bg-gradient-to-r from-green-400 to-emerald-500' 
                    : 'bg-gradient-to-r from-gray-400 to-gray-500'}`}
                        >
                            {soundEnabled ? (
                                <Volume2 className="w-6 h-6 text-white" />
                            ) : (
                                <VolumeX className="w-6 h-6 text-white" />
                            )}
                        </motion.button>
                    </div>

                    {/* Logo */}
                    <div className="flex justify-center whitespace-nowrap">
                        <Link href="/">
                            <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-2 md:gap-4">
                                <div className="text-2xl md:text-3xl bg-white p-2 rounded-2xl shadow-lg border-2 border-pink-100 shrink-0">🎪</div>
                                <div className="flex flex-col items-center md:items-start leading-tight">
                                    <h1 className="text-xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600">
                                        Safari Ceria
                                    </h1>
                                    <p className="text-[10px] md:text-xs font-bold text-indigo-400 uppercase tracking-widest hidden md:block text-center w-full">Bermain & Belajar</p>
                                </div>
                            </motion.div>
                        </Link>
                    </div>

                    {/* Star Counter */}
                    <div className="flex justify-end">
                        <motion.div
                            whileHover={{ scale: 1.1 }}
                            className="flex items-center gap-2 md:gap-4 bg-gradient-to-r from-yellow-400 to-amber-500 px-4 md:px-6 py-2 rounded-2xl shadow-lg border-4 border-yellow-200 group"
                        >
                            <Star className="w-5 h-5 md:w-8 md:h-8 text-white fill-white group-hover:animate-sparkle" />
                            <div className="text-left leading-none">
                                <p className="text-[8px] md:text-[10px] text-white/80 font-black uppercase mb-1">Bintang</p>
                                <span className="text-lg md:text-2xl font-black text-white">{stars}</span>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </motion.header>

            {/* Konten Utama */}
            <div className="relative z-10 flex-1 px-4 md:px-6 pb-8">
                <div className="max-w-7xl mx-auto w-full">

                    {/* Judul & Sapaan Personal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center mb-8 md:mb-12"
                    >
                        {/* 🔥 UPDATE: Tampilkan Avatar & Nama Player disini */}
                        <div className="inline-flex items-center gap-3 bg-white/50 backdrop-blur-sm px-6 py-2 rounded-full mb-4 border-2 border-white shadow-sm">
                            <span className="text-3xl animate-bounce-soft">{avatarEmoji}</span>
                            <span className="text-xl font-bold text-gray-700">Hai, {player.name}!</span>
                        </div>

                        <h2 className="text-3xl md:text-6xl font-black text-gray-800 mb-3 drop-shadow-sm">
                            Peta Petualangan
                        </h2>
                        <p className="text-lg md:text-xl text-indigo-900/50 font-black tracking-wide">
                            Pilih satu tempat untuk mulai berpetualang! 🚀
                        </p>
                    </motion.div>

                    {/* Grid Menu */}
                    <div className="grid gap-4 md:gap-6 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {modules.map((module, index) => (
                            <Link key={module.id} href={module.href} className="group" onClick={() => handleModuleClick(module)}>
                                <motion.div
                                    initial={{ opacity: 0, y: 50 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05, type: "spring" }}
                                    whileHover={{ y: -10, scale: 1.03 }}
                                    whileTap={{ scale: 0.97 }}
                                    className={`
                                        relative bg-gradient-to-br ${module.bgGradient}
                                        rounded-3xl md:rounded-[2.5rem] p-4 md:p-6 cursor-pointer
                                        border-4 md:border-6 ${module.borderColor}
                                        shadow-xl hover:shadow-2xl
                                        flex flex-col items-center justify-center
                                        h-[180px] md:h-[240px] lg:h-[280px]
                                        transition-all duration-300
                                    `}
                                >
                                    {/* NEW Badge */}
                                    {module.isNew && (
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            className="absolute -top-2 -right-2 md:-top-3 md:-right-3 bg-red-500 text-white text-[10px] md:text-xs font-black px-2 py-1 rounded-full border-2 border-white shadow-lg z-10"
                                        >
                                            BARU!
                                        </motion.div>
                                    )}

                                    <div className="absolute top-3 right-3 opacity-30">
                                        <Sparkles className="w-5 h-5 md:w-7 md:h-7 text-white" />
                                    </div>

                                    <motion.div
                                        animate={{ y: [0, -8, 0] }}
                                        transition={{ repeat: Infinity, duration: 2, delay: index * 0.15 }}
                                        className="text-5xl md:text-7xl lg:text-8xl mb-3 drop-shadow-xl"
                                    >
                                        {module.emoji}
                                    </motion.div>

                                    <div className="text-center">
                                        <h3 className="text-base md:text-xl lg:text-2xl font-black text-white drop-shadow-lg mb-1 leading-tight">
                                            {module.title}
                                        </h3>
                                        <p className="text-[10px] md:text-sm text-white/80 font-bold leading-tight px-1 hidden md:block">
                                            {module.description}
                                        </p>
                                    </div>

                                    {/* Shine effect */}
                                    <div className="absolute inset-0 rounded-3xl md:rounded-[2.5rem] bg-gradient-to-tr from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 pointer-events-none overflow-hidden" />
                                </motion.div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="relative z-30 mt-auto">
                <div className="h-12 bg-gradient-to-t from-emerald-400/60 to-transparent" />
                <div className="bg-emerald-400 h-8 md:h-10 flex justify-around items-end pb-2">
                    {["🌱", "🌿", "🌸", "🌼", "🌻", "🌷", "🌱", "🌿", "🌸", "🌼", "🌻", "🌷"].map((plant, i) => (
                        <motion.span
                            key={i}
                            className="text-xl md:text-3xl"
                            animate={{ rotate: [0, 1, -1, 0], y: [0, -2, 0] }}
                            transition={{ repeat: Infinity, duration: 3, delay: i * 0.3 }}
                        >
                            {plant}
                        </motion.span>
                    ))}
                </div>
            </div>
        </main>
    );
}