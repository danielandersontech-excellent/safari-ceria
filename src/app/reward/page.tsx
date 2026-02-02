// src/app/reward/page.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Star, Lock, Check, Sparkles, ShoppingBag, Gift } from "lucide-react";
import Navigation from "@/components/Navigation";
import { stickers } from "@/data/animals";
import { useGameStore } from "@/store/useGameStore";
import { useGameAudio } from "@/hooks/useAudio";
import confetti from "canvas-confetti";

export default function RewardPage() {
    const [mounted, setMounted] = useState(false);
    const [showPurchaseSuccess, setShowPurchaseSuccess] = useState<string | null>(null);

    const stars = useGameStore((state) => state.stars);
    const collectedStickers = useGameStore((state) => state.collectedStickers);
    const collectSticker = useGameStore((state) => state.collectSticker);
    const removeStar = useGameStore((state) => state.removeStar);
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    
    const { speakText, speakCelebration, playClick, playCorrect } = useGameAudio();

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (mounted && soundEnabled) {
            setTimeout(() => {
                speakText("Selamat datang di Toko Stiker! Tukar bintangmu dengan stiker lucu!");
            }, 500);
        }
    }, [mounted, soundEnabled, speakText]);

    const buySticker = (sticker: typeof stickers[0]) => {
        if (stars >= sticker.price && !collectedStickers.includes(sticker.id)) {
            if (soundEnabled) playClick();
            
            removeStar(sticker.price);
            collectSticker(sticker.id);
            setShowPurchaseSuccess(sticker.id);

            if (soundEnabled) {
                playCorrect();
                speakCelebration(`Hore! Kamu mendapat stiker ${sticker.name}!`);
            }

            confetti({
                particleCount: 80,
                spread: 60,
                origin: { y: 0.7 },
                colors: ['#FFD700', '#FF69B4', '#00CED1', '#FF6347'],
            });

            setTimeout(() => {
                setShowPurchaseSuccess(null);
            }, 2000);
        } else if (collectedStickers.includes(sticker.id)) {
            if (soundEnabled) {
                speakText("Kamu sudah punya stiker ini!");
            }
        } else {
            if (soundEnabled) {
                speakText(`Bintangmu belum cukup. Butuh ${sticker.price} bintang.`);
            }
        }
    };

    if (!mounted) {
        return (
            <main className="min-h-screen bg-gradient-to-b from-purple-100 via-pink-50 to-rose-100 flex items-center justify-center">
                <div className="text-center">
                    <span className="text-6xl animate-bounce block mb-4">🎁</span>
                    <p className="text-xl font-bold text-purple-600">Menyiapkan Toko...</p>
                </div>
            </main>
        );
    }

    return (
        <main className="h-screen bg-gradient-to-b from-purple-100 via-pink-50 to-rose-100 pt-24 pb-6 overflow-auto flex flex-col no-select">
            <Navigation title="🎁 Toko Stiker" />

            <div className="max-w-5xl mx-auto px-4 flex-1 w-full flex flex-col">
                
                {/* Star Balance Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-6"
                >
                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        className="inline-flex items-center gap-4 bg-gradient-to-r from-yellow-400 to-amber-500 
                                 px-6 py-3 rounded-full shadow-xl border-4 border-yellow-200"
                    >
                        <motion.div
                            animate={{ rotate: [0, 360], scale: [1, 1.2, 1] }}
                            transition={{ duration: 3, repeat: Infinity }}
                        >
                            <Star className="w-10 h-10 text-white fill-white" />
                        </motion.div>
                        <div className="text-left">
                            <p className="text-xs text-white/80 font-bold">Bintang Kamu</p>
                            <p className="text-3xl font-black text-white">{stars}</p>
                        </div>
                    </motion.div>
                </motion.div>

                {/* My Collection */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white/80 backdrop-blur rounded-2xl p-4 shadow-lg mb-4 border-4 border-purple-200"
                >
                    <h3 className="text-lg font-black text-gray-800 mb-3 flex items-center gap-2">
                        <ShoppingBag className="w-5 h-5 text-purple-500" />
                        Koleksi Stikermu ({collectedStickers.length}/{stickers.length})
                    </h3>

                    {collectedStickers.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            {stickers
                                .filter((s) => collectedStickers.includes(s.id))
                                .map((sticker, index) => (
                                    <motion.div
                                        key={sticker.id}
                                        initial={{ scale: 0, rotate: -180 }}
                                        animate={{ scale: 1, rotate: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        whileHover={{ scale: 1.3, rotate: [0, -10, 10, 0] }}
                                        onClick={() => {
                                            if (soundEnabled) {
                                                speakText(sticker.name);
                                            }
                                        }}
                                        className="text-3xl p-2 bg-gradient-to-br from-yellow-100 to-orange-100 
                                                 rounded-xl shadow-md cursor-pointer"
                                    >
                                        {sticker.emoji}
                                    </motion.div>
                                ))}
                        </div>
                    ) : (
                        <div className="text-center py-4">
                            <Gift className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                            <p className="text-gray-500 font-medium">
                                Belum ada stiker. Beli stiker pertamamu! 🌟
                            </p>
                        </div>
                    )}
                </motion.div>

                {/* Sticker Shop Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 flex-1">
                    {stickers.map((sticker, index) => {
                        const isOwned = collectedStickers.includes(sticker.id);
                        const canAfford = stars >= sticker.price;
                        const justPurchased = showPurchaseSuccess === sticker.id;

                        return (
                            <motion.div
                                key={sticker.id}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.03 }}
                                whileHover={!isOwned && canAfford ? { scale: 1.05, y: -5 } : {}}
                                whileTap={!isOwned && canAfford ? { scale: 0.95 } : {}}
                                onClick={() => buySticker(sticker)}
                                className={`relative bg-white rounded-2xl p-4 shadow-lg border-4 cursor-pointer transition-all
                                    ${isOwned ? "border-green-300 bg-green-50" : canAfford ? "border-purple-200 hover:border-purple-400" : "border-gray-200 opacity-60"}`}
                            >
                                {isOwned && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="absolute -top-2 -right-2 bg-green-500 p-1.5 rounded-full shadow-md"
                                    >
                                        <Check className="w-4 h-4 text-white stroke-[3px]" />
                                    </motion.div>
                                )}

                                {!isOwned && !canAfford && (
                                    <div className="absolute -top-2 -right-2 bg-gray-400 p-1.5 rounded-full shadow-md">
                                        <Lock className="w-4 h-4 text-white" />
                                    </div>
                                )}

                                <motion.div
                                    className="text-center mb-2"
                                    animate={justPurchased ? { scale: [1, 1.5, 1], rotate: [0, 360] } : {}}
                                >
                                    <span className="text-4xl md:text-5xl">{sticker.emoji}</span>
                                </motion.div>

                                <h4 className="font-black text-gray-800 text-center text-sm mb-1 truncate">
                                    {sticker.name}
                                </h4>

                                {!isOwned && (
                                    <div className="flex items-center justify-center gap-1 bg-gray-50 py-1 px-2 rounded-full">
                                        <Star className={`w-4 h-4 ${canAfford ? "text-yellow-500 fill-yellow-500" : "text-gray-400"}`} />
                                        <span className={`font-black text-sm ${canAfford ? "text-gray-800" : "text-gray-400"}`}>
                                            {sticker.price}
                                        </span>
                                    </div>
                                )}

                                {isOwned && (
                                    <p className="text-center text-green-600 font-bold text-xs">✓ Dimiliki</p>
                                )}

                                <AnimatePresence>
                                    {justPurchased && (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="absolute inset-0 bg-green-400/90 rounded-2xl flex items-center justify-center"
                                        >
                                            <div className="text-center">
                                                <Sparkles className="w-6 h-6 text-white mx-auto mb-1" />
                                                <span className="text-white font-black text-sm">Berhasil!</span>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Tips */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-center mt-4"
                >
                    <div className="inline-block bg-white/80 backdrop-blur px-4 py-2 rounded-full shadow-lg">
                        <span className="text-gray-600 font-medium text-sm">
                            💡 Kumpulkan bintang dengan bermain game!
                        </span>
                    </div>
                </motion.div>
            </div>
        </main>
    );
}
