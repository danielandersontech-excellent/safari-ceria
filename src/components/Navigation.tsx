// src/components/Navigation.tsx
"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Home, Star, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import { useGameStore } from "@/store/useGameStore";
import { useGameAudio } from "@/hooks/useAudio";

interface NavigationProps {
    title?: string;
    showBack?: boolean;
}

export default function Navigation({ title, showBack = true }: NavigationProps) {
    const [mounted, setMounted] = useState(false);
    const stars = useGameStore((state) => state.stars);
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const toggleSound = useGameStore((state) => state.toggleSound);
    const { playClick, speakText } = useGameAudio();

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleHomeClick = () => {
        if (soundEnabled) {
            playClick();
            speakText("Kembali ke peta petualangan");
        }
    };

    const handleSoundToggle = () => {
        toggleSound();
        if (!soundEnabled) {
            // Akan dinyalakan
            setTimeout(() => {
                speakText("Suara dihidupkan");
            }, 100);
        }
    };

    return (
        <motion.nav
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed top-0 left-0 right-0 z-50 p-6 pointer-events-none"
        >
            <div className="max-w-7xl mx-auto grid grid-cols-3 items-center w-full pointer-events-auto px-2">

                {/* 1. KIRI: Tombol Kembali (Home) + Sound Toggle */}
                <div className="flex justify-start gap-2">
                    {showBack && (
                        <Link href="/" onClick={handleHomeClick}>
                            <motion.button
                                whileHover={{ scale: 1.1, rotate: -5 }}
                                whileTap={{ scale: 0.9 }}
                                className="flex items-center gap-2 bg-white/90 backdrop-blur-sm px-6 py-3 rounded-full shadow-lg border-4 border-sky-200 text-sky-600 font-black text-xl"
                            >
                                <Home className="w-6 h-6 stroke-[3px]" />
                                <span className="hidden sm:inline">Peta</span>
                            </motion.button>
                        </Link>
                    )}
                    
                    {/* Sound Toggle Button */}
                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={handleSoundToggle}
                        className={`p-3 rounded-full shadow-lg border-4 border-white transition-all
                            ${soundEnabled 
                                ? 'bg-gradient-to-r from-green-400 to-emerald-500' 
                                : 'bg-gradient-to-r from-gray-400 to-gray-500'}`}
                    >
                        {soundEnabled ? (
                            <Volume2 className="w-6 h-6 text-white stroke-[3px]" />
                        ) : (
                            <VolumeX className="w-6 h-6 text-white stroke-[3px]" />
                        )}
                    </motion.button>
                </div>

                {/* 2. TENGAH: Judul Halaman */}
                <div className="flex justify-center">
                    {title && (
                        <motion.h1
                            initial={{ scale: 0 }}
                            animate={mounted ? { scale: 1 } : { scale: 1 }}
                            transition={{ delay: 0.2, type: "spring" }}
                            className="text-xl md:text-3xl font-black text-white drop-shadow-xl bg-gradient-to-r from-pink-500 via-orange-500 to-yellow-500 px-10 py-3 rounded-full border-4 border-white whitespace-nowrap"
                        >
                            {title}
                        </motion.h1>
                    )}
                </div>

                {/* 3. KANAN: Counter Bintang */}
                <div className="flex justify-end">
                    <motion.div
                        whileHover={{ scale: 1.1 }}
                        className="flex items-center gap-3 bg-gradient-to-r from-yellow-400 to-amber-500 px-6 py-3 rounded-full shadow-lg border-4 border-yellow-200"
                    >
                        <motion.div
                            animate={mounted ? { rotate: [0, 15, -15, 0] } : {}}
                            transition={{ repeat: Infinity, duration: 2 }}
                        >
                            <Star className="w-8 h-8 text-white fill-white" />
                        </motion.div>
                        <motion.span
                            key={mounted ? stars : 'loading'}
                            initial={{ scale: 1.5 }}
                            animate={{ scale: 1 }}
                            className="text-2xl font-black text-white"
                        >
                            {mounted ? stars : 0}
                        </motion.span>
                    </motion.div>
                </div>
            </div>
        </motion.nav>
    );
}
