// src/app/video-animasi/page.tsx
// VIDEO ANIMASI - Pembelajaran Sinematik Seperti Film Kartun
"use client";

import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Play, Pause, Volume2, ChevronRight, ChevronLeft, Home, Star } from "lucide-react";
import Navigation from "@/components/Navigation";
import { useGameStore } from "@/store/useGameStore";
import { useGameAudio } from "@/hooks/useAudio";
import confetti from "canvas-confetti";

// ============ TIPE DATA ============
interface CharacterState {
    id: string;
    emoji: string;
    x: number;
    y: number;
    scale: number;
    flipX: boolean;
    animation: CharacterAnimation;
    enterDelay: number;
    zIndex: number;
}

type CharacterAnimation =
    | "idle"
    | "walk-right"
    | "walk-left"
    | "swim-right"
    | "swim-left"
    | "fly"
    | "bounce"
    | "float"
    | "eat"
    | "sleep"
    | "jump"
    | "emerge"
    | "dive"
    | "breach"
    | "waddle"
    | "swing"
    | "peek"
    | "shake";

interface ParticleConfig {
    type: "leaf" | "bubble" | "dust" | "sparkle" | "snow" | "firefly" | "petal" | "splash" | "sand";
    count: number;
    color?: string;
}

interface SceneLayer {
    id: string;
    content: React.ReactNode;
    y: number;
    parallaxSpeed: number;
    zIndex: number;
}

interface CameraMotion {
    panX?: [number, number];
    panY?: [number, number];
    zoom?: [number, number];
    duration: number;
}

interface Scene {
    id: number;
    skyGradient: string;
    groundColor: string;
    groundPattern?: string;
    layers: {
        sky: string[];
        midground: string[];
        foreground: string[];
    };
    characters: CharacterState[];
    particles?: ParticleConfig;
    camera?: CameraMotion;
    narration: string;
    subtitle: string;
    funFact?: string;
    duration: number;
    transition?: "fade" | "wipe-left" | "wipe-right" | "zoom-in" | "zoom-out" | "dissolve";
    ambientSound?: string;
}

interface Lesson {
    id: string;
    title: string;
    thumbnail: string;
    duration: string;
    bgGradient: string;
    scenes: Scene[];
    rewards: { stars: number; sticker: string };
}

// ============ DATA PELAJARAN ============
const ANIMATED_LESSONS: Lesson[] = [
    {
        id: "hewan-savana",
        title: "Petualangan di Savana",
        thumbnail: "🦁",
        duration: "3 menit",
        bgGradient: "from-amber-300 via-yellow-200 to-orange-300",
        scenes: [
            {
                id: 1,
                skyGradient: "from-orange-400 via-amber-300 to-yellow-200",
                groundColor: "#D4A574",
                layers: {
                    sky: ["☁️", "☁️"],
                    midground: ["🌳", "🌴"],
                    foreground: ["🌾", "🌿", "🌾"],
                },
                characters: [
                    { id: "sun", emoji: "☀️", x: 15, y: 12, scale: 2.5, flipX: false, animation: "float", enterDelay: 0, zIndex: 1 },
                ],
                particles: { type: "dust", count: 15, color: "#FFD700" },
                camera: { panX: [0, 3], panY: [2, 0], zoom: [1.1, 1], duration: 5 },
                narration: "Pagi hari yang indah di Padang Savana Afrika. Matahari terbit dengan hangatnya.",
                subtitle: "Selamat pagi, Savana! 🌅",
                duration: 5500,
                transition: "fade",
            },
            {
                id: 2,
                skyGradient: "from-sky-400 via-sky-300 to-amber-100",
                groundColor: "#C4943C",
                layers: {
                    sky: ["☁️", "☁️", "🦅"],
                    midground: ["🌳", "🌴", "🌳"],
                    foreground: ["🌾", "🌿", "🌾", "🌿", "🌾"],
                },
                characters: [
                    { id: "lion", emoji: "🦁", x: -10, y: 62, scale: 2.2, flipX: false, animation: "walk-right", enterDelay: 0.5, zIndex: 10 },
                    { id: "cub1", emoji: "🦁", x: -18, y: 66, scale: 1.4, flipX: false, animation: "walk-right", enterDelay: 1, zIndex: 9 },
                    { id: "cub2", emoji: "🦁", x: -24, y: 64, scale: 1.3, flipX: false, animation: "walk-right", enterDelay: 1.3, zIndex: 9 },
                ],
                particles: { type: "dust", count: 10 },
                camera: { panX: [-5, 5], zoom: [1, 1.05], duration: 6 },
                narration: "Lihat! Keluarga Singa sedang berjalan dengan gagahnya. Singa adalah Raja Hutan!",
                subtitle: "🦁 SINGA — Raja Hutan!",
                funFact: "Auman singa terdengar sampai 8 kilometer jauhnya!",
                duration: 6500,
                transition: "wipe-left",
            },
            {
                id: 3,
                skyGradient: "from-sky-300 via-sky-200 to-emerald-100",
                groundColor: "#8B9E5E",
                layers: {
                    sky: ["☁️", "🦅", "☁️"],
                    midground: ["🌳", "🌿", "🌳", "🌴"],
                    foreground: ["🌱", "🌿", "💧", "🌿", "🌱"],
                },
                characters: [
                    { id: "elephant-mom", emoji: "🐘", x: 30, y: 52, scale: 2.8, flipX: false, animation: "walk-right", enterDelay: 0, zIndex: 10 },
                    { id: "elephant-baby", emoji: "🐘", x: 18, y: 60, scale: 1.6, flipX: false, animation: "walk-right", enterDelay: 0.4, zIndex: 9 },
                    { id: "bird1", emoji: "🐦", x: 70, y: 18, scale: 1.2, flipX: false, animation: "fly", enterDelay: 1, zIndex: 5 },
                    { id: "bird2", emoji: "🐦", x: 60, y: 22, scale: 1, flipX: true, animation: "fly", enterDelay: 1.5, zIndex: 5 },
                ],
                particles: { type: "leaf", count: 12 },
                camera: { panX: [-3, 5], panY: [0, -1], zoom: [1, 1.08], duration: 7 },
                narration: "Ibu Gajah dan bayinya berjalan menuju sungai. Gajah adalah hewan darat terbesar di dunia!",
                subtitle: "🐘 GAJAH — Raksasa yang Lembut!",
                funFact: "Gajah bisa mengingat teman-temannya bertahun-tahun lamanya!",
                duration: 7000,
                transition: "dissolve",
            },
            {
                id: 4,
                skyGradient: "from-sky-200 via-amber-100 to-yellow-200",
                groundColor: "#D4B85C",
                layers: {
                    sky: ["☁️"],
                    midground: ["🌴", "🌳", "🌴", "🌳", "🌴"],
                    foreground: ["🌾", "🌿", "🌾", "🌾", "🌿"],
                },
                characters: [
                    { id: "giraffe", emoji: "🦒", x: 40, y: 30, scale: 3.2, flipX: false, animation: "eat", enterDelay: 0, zIndex: 10 },
                    { id: "zebra1", emoji: "🦓", x: 65, y: 60, scale: 1.8, flipX: true, animation: "walk-left", enterDelay: 0.8, zIndex: 8 },
                    { id: "zebra2", emoji: "🦓", x: 78, y: 62, scale: 1.6, flipX: true, animation: "walk-left", enterDelay: 1.2, zIndex: 7 },
                    { id: "butterfly", emoji: "🦋", x: 50, y: 35, scale: 1, flipX: false, animation: "fly", enterDelay: 2, zIndex: 15 },
                ],
                particles: { type: "petal", count: 8 },
                camera: { panX: [3, -2], panY: [-1, 1], zoom: [1.05, 1], duration: 6 },
                narration: "Jerapah yang sangat tinggi sedang memakan daun di puncak pohon. Zebra-zebra berlari di padang rumput!",
                subtitle: "🦒 JERAPAH — Hewan Tertinggi!",
                funFact: "Lidah jerapah berwarna biru dan panjangnya 50 sentimeter!",
                duration: 6500,
                transition: "wipe-right",
            },
            {
                id: 5,
                skyGradient: "from-orange-500 via-pink-400 to-purple-400",
                groundColor: "#8B6914",
                layers: {
                    sky: ["🌙", "⭐", "⭐", "⭐"],
                    midground: ["🌳", "🌴", "🌳"],
                    foreground: ["🌾", "🌿"],
                },
                characters: [
                    { id: "lion-sleep", emoji: "🦁", x: 25, y: 65, scale: 2, flipX: false, animation: "sleep", enterDelay: 0, zIndex: 10 },
                    { id: "elephant-sleep", emoji: "🐘", x: 55, y: 58, scale: 2.2, flipX: true, animation: "sleep", enterDelay: 0.5, zIndex: 10 },
                    { id: "giraffe-sleep", emoji: "🦒", x: 80, y: 45, scale: 2.5, flipX: true, animation: "sleep", enterDelay: 1, zIndex: 10 },
                ],
                particles: { type: "firefly", count: 20 },
                camera: { panX: [0, 0], panY: [0, -2], zoom: [1, 1.1], duration: 6 },
                narration: "Matahari terbenam dengan indahnya. Semua hewan beristirahat. Selamat tidur, teman-teman!",
                subtitle: "Selamat tidur, Savana... 🌙",
                duration: 6000,
                transition: "fade",
            },
            {
                id: 6,
                skyGradient: "from-amber-400 via-yellow-300 to-orange-400",
                groundColor: "transparent",
                layers: { sky: [], midground: [], foreground: [] },
                characters: [
                    { id: "trophy", emoji: "🏆", x: 50, y: 40, scale: 3, flipX: false, animation: "bounce", enterDelay: 0, zIndex: 10 },
                    { id: "star1", emoji: "⭐", x: 30, y: 30, scale: 1.5, flipX: false, animation: "float", enterDelay: 0.3, zIndex: 5 },
                    { id: "star2", emoji: "⭐", x: 70, y: 30, scale: 1.5, flipX: false, animation: "float", enterDelay: 0.5, zIndex: 5 },
                    { id: "star3", emoji: "⭐", x: 50, y: 20, scale: 1.8, flipX: false, animation: "float", enterDelay: 0.7, zIndex: 5 },
                ],
                particles: { type: "sparkle", count: 30 },
                narration: "Kamu sudah belajar tentang hewan savana! Pintar sekali, teman!",
                subtitle: "🎉 SELESAI! Kamu Hebat!",
                duration: 5000,
                transition: "zoom-in",
            },
        ],
        rewards: { stars: 5, sticker: "🦁" },
    },
    {
        id: "bawah-laut",
        title: "Misteri Bawah Laut",
        thumbnail: "🐬",
        duration: "3 menit",
        bgGradient: "from-blue-400 via-cyan-300 to-teal-300",
        scenes: [
            {
                id: 1,
                skyGradient: "from-sky-400 via-blue-400 to-blue-600",
                groundColor: "#1E3A5F",
                layers: {
                    sky: ["☁️", "⛵"],
                    midground: ["🌊", "🌊"],
                    foreground: [],
                },
                characters: [
                    { id: "sun", emoji: "☀️", x: 80, y: 10, scale: 2, flipX: false, animation: "float", enterDelay: 0, zIndex: 1 },
                    { id: "seagull", emoji: "🐦", x: 20, y: 15, scale: 1.2, flipX: false, animation: "fly", enterDelay: 0.5, zIndex: 3 },
                ],
                particles: { type: "splash", count: 10 },
                camera: { panY: [0, 5], zoom: [1, 1.15], duration: 5 },
                narration: "Laut yang luas dan biru! Ayo kita menyelam ke dalamnya dan bertemu hewan-hewan laut!",
                subtitle: "Ayo menyelam ke laut! 🌊",
                duration: 5500,
                transition: "fade",
            },
            {
                id: 2,
                skyGradient: "from-blue-500 via-blue-600 to-blue-800",
                groundColor: "#0F2647",
                groundPattern: "coral",
                layers: {
                    sky: [],
                    midground: ["🪸", "🌿"],
                    foreground: ["🪸", "🐚", "🪸"],
                },
                characters: [
                    { id: "dolphin1", emoji: "🐬", x: -15, y: 35, scale: 2.2, flipX: false, animation: "swim-right", enterDelay: 0, zIndex: 10 },
                    { id: "dolphin2", emoji: "🐬", x: -25, y: 42, scale: 1.8, flipX: false, animation: "swim-right", enterDelay: 0.6, zIndex: 9 },
                    { id: "fish1", emoji: "🐠", x: 80, y: 50, scale: 1.2, flipX: true, animation: "swim-left", enterDelay: 1, zIndex: 7 },
                    { id: "fish2", emoji: "🐟", x: 75, y: 55, scale: 1, flipX: true, animation: "swim-left", enterDelay: 1.3, zIndex: 7 },
                    { id: "fish3", emoji: "🐡", x: 85, y: 48, scale: 1.1, flipX: true, animation: "swim-left", enterDelay: 1.5, zIndex: 6 },
                ],
                particles: { type: "bubble", count: 25 },
                camera: { panX: [-3, 5], zoom: [1, 1.05], duration: 7 },
                narration: "Lumba-lumba berenang dengan gembira! Mereka sangat cerdas dan suka bermain bersama!",
                subtitle: "🐬 LUMBA-LUMBA — Si Pintar!",
                funFact: "Lumba-lumba tidur dengan satu mata terbuka lho!",
                duration: 7000,
                transition: "dissolve",
            },
            {
                id: 3,
                skyGradient: "from-blue-700 via-blue-800 to-indigo-900",
                groundColor: "#0A1628",
                groundPattern: "deep-coral",
                layers: {
                    sky: [],
                    midground: ["🪸", "🌊"],
                    foreground: ["🪸", "🐚", "🪨", "🪸"],
                },
                characters: [
                    { id: "octopus", emoji: "🐙", x: 45, y: 45, scale: 2.5, flipX: false, animation: "float", enterDelay: 0, zIndex: 10 },
                    { id: "crab", emoji: "🦀", x: 70, y: 78, scale: 1.4, flipX: true, animation: "waddle", enterDelay: 1, zIndex: 8 },
                    { id: "shrimp", emoji: "🦐", x: 25, y: 70, scale: 1.2, flipX: false, animation: "swim-right", enterDelay: 1.5, zIndex: 7 },
                ],
                particles: { type: "bubble", count: 18, color: "#88CCFF" },
                camera: { panX: [2, -2], panY: [-1, 1], zoom: [1.05, 1], duration: 6 },
                narration: "Di laut dalam, ada Gurita dengan 8 lengannya yang luar biasa! Gurita sangat pintar!",
                subtitle: "🐙 GURITA — 8 Lengan Ajaib!",
                funFact: "Gurita punya 3 jantung dan darahnya berwarna biru!",
                duration: 6500,
                transition: "wipe-left",
            },
            {
                id: 4,
                skyGradient: "from-blue-500 via-cyan-500 to-teal-500",
                groundColor: "#1A4A3A",
                groundPattern: "seagrass",
                layers: {
                    sky: [],
                    midground: ["🌿", "🌊"],
                    foreground: ["🪷", "🌿", "🪷"],
                },
                characters: [
                    { id: "turtle", emoji: "🐢", x: 20, y: 48, scale: 2, flipX: false, animation: "swim-right", enterDelay: 0, zIndex: 10 },
                    { id: "jellyfish1", emoji: "🪼", x: 65, y: 30, scale: 1.8, flipX: false, animation: "float", enterDelay: 0.5, zIndex: 7 },
                    { id: "jellyfish2", emoji: "🪼", x: 78, y: 40, scale: 1.4, flipX: false, animation: "float", enterDelay: 1, zIndex: 6 },
                    { id: "seahorse", emoji: "🐴", x: 50, y: 65, scale: 1.2, flipX: false, animation: "float", enterDelay: 1.5, zIndex: 8 },
                ],
                particles: { type: "bubble", count: 15 },
                camera: { panX: [-2, 4], zoom: [1, 1.06], duration: 6 },
                narration: "Penyu berenang dengan tenang. Penyu sudah ada sejak zaman dinosaurus! Mereka bisa hidup sangat lama!",
                subtitle: "🐢 PENYU — Si Penjelajah Laut!",
                funFact: "Penyu bisa hidup lebih dari 100 tahun!",
                duration: 6500,
                transition: "dissolve",
            },
            {
                id: 5,
                skyGradient: "from-orange-300 via-pink-400 to-blue-500",
                groundColor: "#1E3A5F",
                layers: {
                    sky: ["☁️", "☁️"],
                    midground: ["🌊"],
                    foreground: [],
                },
                characters: [
                    { id: "whale", emoji: "🐋", x: 30, y: 55, scale: 3.5, flipX: false, animation: "breach", enterDelay: 0, zIndex: 10 },
                ],
                particles: { type: "splash", count: 20 },
                camera: { panY: [3, -3], zoom: [1, 1.2], duration: 6 },
                narration: "WOW! Paus Biru melompat keluar dari air! Dia adalah hewan terbesar yang pernah ada di bumi!",
                subtitle: "🐋 PAUS BIRU — Yang Terbesar!",
                funFact: "Jantung paus biru sebesar sebuah mobil kecil!",
                duration: 6000,
                transition: "zoom-in",
            },
            {
                id: 6,
                skyGradient: "from-blue-400 via-cyan-400 to-teal-400",
                groundColor: "transparent",
                layers: { sky: [], midground: [], foreground: [] },
                characters: [
                    { id: "trophy", emoji: "🏆", x: 50, y: 40, scale: 3, flipX: false, animation: "bounce", enterDelay: 0, zIndex: 10 },
                    { id: "star1", emoji: "⭐", x: 30, y: 30, scale: 1.5, flipX: false, animation: "float", enterDelay: 0.3, zIndex: 5 },
                    { id: "star2", emoji: "⭐", x: 70, y: 30, scale: 1.5, flipX: false, animation: "float", enterDelay: 0.5, zIndex: 5 },
                ],
                particles: { type: "sparkle", count: 30 },
                narration: "Hebat sekali! Kamu sudah mengenal hewan-hewan laut! Selamat!",
                subtitle: "🎉 SELESAI! Kamu Hebat!",
                duration: 5000,
                transition: "zoom-in",
            },
        ],
        rewards: { stars: 5, sticker: "🐬" },
    },
];

// ============ SISTEM PARTIKEL ============
function ParticleSystem({ config, isActive }: { config: ParticleConfig; isActive: boolean }) {
    const particles = useMemo(() => {
        return Array.from({ length: config.count }, (_, i) => ({
            id: i,
            x: Math.random() * 100,
            y: Math.random() * 100,
            size: 0.5 + Math.random() * 1,
            speed: 0.5 + Math.random() * 1.5,
            delay: Math.random() * 3,
            wobble: Math.random() * 20 - 10,
        }));
    }, [config.count]);

    if (!isActive) return null;

    const getParticleStyle = (p: (typeof particles)[0]) => {
        switch (config.type) {
            case "leaf":
                return {
                    emoji: ["🍃", "🍂", "🌿"][p.id % 3],
                    animateProps: {
                        x: [0, p.wobble, -p.wobble, 0],
                        y: [-20, 120],
                        rotate: [0, 360 * (p.id % 2 === 0 ? 1 : -1)],
                        opacity: [0, 1, 1, 0],
                    },
                    duration: 4 + p.speed * 2,
                };
            case "bubble":
                return {
                    emoji: "🫧",
                    animateProps: {
                        x: [0, p.wobble * 0.5, -p.wobble * 0.5, 0],
                        y: [20, -120],
                        scale: [0.3, 0.8 + p.size * 0.3, 0],
                        opacity: [0, 0.7, 0.7, 0],
                    },
                    duration: 3 + p.speed * 2,
                };
            case "dust":
                return {
                    emoji: "·",
                    animateProps: {
                        x: [0, 30 + p.wobble],
                        y: [0, p.wobble * 0.3],
                        opacity: [0, 0.5, 0],
                    },
                    duration: 2 + p.speed,
                };
            case "sparkle":
                return {
                    emoji: ["✨", "⭐", "🌟", "💫"][p.id % 4],
                    animateProps: {
                        scale: [0, 1.2, 0],
                        rotate: [0, 180],
                        opacity: [0, 1, 0],
                    },
                    duration: 1.5 + p.speed,
                };
            case "firefly":
                return {
                    emoji: "·",
                    animateProps: {
                        x: [0, p.wobble, -p.wobble, 0],
                        y: [0, -p.wobble * 0.5, p.wobble * 0.3, 0],
                        opacity: [0, 1, 0.3, 1, 0],
                        scale: [0.5, 1.5, 0.5, 1.5, 0.5],
                    },
                    duration: 3 + p.speed * 2,
                };
            case "petal":
                return {
                    emoji: ["🌸", "🌺", "💮"][p.id % 3],
                    animateProps: {
                        x: [-10, p.wobble * 2, p.wobble * 3],
                        y: [-20, 60, 120],
                        rotate: [0, 180, 360],
                        opacity: [0, 1, 0],
                    },
                    duration: 5 + p.speed * 2,
                };
            case "splash":
                return {
                    emoji: ["💧", "💦"][p.id % 2],
                    animateProps: {
                        y: [0, -30 - p.speed * 20, 10],
                        x: [0, p.wobble],
                        opacity: [0, 1, 0],
                        scale: [0.3, 1, 0.2],
                    },
                    duration: 1.5 + p.speed,
                };
            default:
                return {
                    emoji: "·",
                    animateProps: { opacity: [0, 1, 0] },
                    duration: 2,
                };
        }
    };

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 20 }}>
            {particles.map((p) => {
                const style = getParticleStyle(p);
                return (
                    <motion.span
                        key={p.id}
                        className="absolute"
                        style={{
                            left: `${p.x}%`,
                            top: `${p.y}%`,
                            fontSize: config.type === "dust" || config.type === "firefly"
                                ? `${8 + p.size * 8}px`
                                : `${12 + p.size * 10}px`,
                            color: config.color || (config.type === "firefly" ? "#FFFF88" : undefined),
                            textShadow: config.type === "firefly" ? "0 0 8px #FFFF44, 0 0 16px #FFFF00" : undefined,
                        }}
                        animate={style.animateProps}
                        transition={{
                            duration: style.duration,
                            repeat: Infinity,
                            delay: p.delay,
                            ease: "easeInOut",
                        }}
                    >
                        {style.emoji}
                    </motion.span>
                );
            })}
        </div>
    );
}

// ============ KARAKTER ANIMASI ============
function AnimatedCharacter({ char, isActive }: { char: CharacterState; isActive: boolean }) {
    const controls = useAnimation();

    const getAnimation = useCallback(() => {
        // ✅ PERBAIKAN: Tambahkan "as const" pada type: "spring"
        // Ini membuat TypeScript mengenali nilainya sebagai tipe literal "spring"
        // bukan tipe string biasa, sehingga cocok dengan tipe yang diharapkan Framer Motion
        const base = {
            initial: { opacity: 0, scale: 0 },
            enter: {
                opacity: 1,
                scale: char.scale,
                transition: {
                    delay: char.enterDelay,
                    type: "spring" as const,
                    stiffness: 200,
                    damping: 15,
                },
            },
        };

        switch (char.animation) {
            case "walk-right":
                return {
                    ...base,
                    animate: {
                        x: [0, 250, 500],
                        y: [0, -8, 0, -8, 0, -8, 0, -8, 0],
                        rotate: [0, -3, 3, -3, 3, -3, 3, -3, 0],
                    },
                    transition: { x: { duration: 12, ease: "linear" }, y: { duration: 0.6, repeat: Infinity }, rotate: { duration: 0.6, repeat: Infinity } },
                };
            case "walk-left":
                return {
                    ...base,
                    animate: {
                        x: [0, -250, -500],
                        y: [0, -8, 0, -8, 0],
                        rotate: [0, 3, -3, 3, 0],
                    },
                    transition: { x: { duration: 12, ease: "linear" }, y: { duration: 0.6, repeat: Infinity }, rotate: { duration: 0.6, repeat: Infinity } },
                };
            case "swim-right":
                return {
                    ...base,
                    animate: {
                        x: [0, 180, 400],
                        y: [0, -15, 0, 15, 0, -15, 0],
                        rotate: [0, -5, 0, 5, 0],
                    },
                    transition: { x: { duration: 10, ease: "linear" }, y: { duration: 2, repeat: Infinity, ease: "easeInOut" }, rotate: { duration: 2, repeat: Infinity, ease: "easeInOut" } },
                };
            case "swim-left":
                return {
                    ...base,
                    animate: {
                        x: [0, -150, -350],
                        y: [0, -12, 0, 12, 0],
                        rotate: [0, 5, 0, -5, 0],
                    },
                    transition: { x: { duration: 10, ease: "linear" }, y: { duration: 2, repeat: Infinity, ease: "easeInOut" }, rotate: { duration: 2, repeat: Infinity, ease: "easeInOut" } },
                };
            case "fly":
                return {
                    ...base,
                    animate: {
                        x: [0, 80, 200, 300, 400],
                        y: [0, -30, -10, -40, -20],
                        rotate: [0, -10, 5, -10, 0],
                        scale: [char.scale, char.scale * 1.05, char.scale, char.scale * 0.95, char.scale],
                    },
                    transition: { duration: 8, repeat: Infinity, ease: "easeInOut" },
                };
            case "bounce":
                return {
                    ...base,
                    animate: {
                        y: [0, -30, 0],
                        scale: [char.scale, char.scale * 1.15, char.scale],
                        rotate: [0, -8, 8, 0],
                    },
                    transition: { duration: 1.2, repeat: Infinity, ease: "easeInOut" },
                };
            case "float":
                return {
                    ...base,
                    animate: {
                        y: [0, -12, 0],
                        rotate: [0, 3, -3, 0],
                    },
                    transition: { duration: 3 + Math.random() * 2, repeat: Infinity, ease: "easeInOut" },
                };
            case "eat":
                return {
                    ...base,
                    animate: {
                        y: [0, 10, 0],
                        rotate: [-8, 0, -8],
                        scale: [char.scale, char.scale * 0.95, char.scale],
                    },
                    transition: { duration: 1.5, repeat: Infinity, ease: "easeInOut" },
                };
            case "sleep":
                return {
                    ...base,
                    animate: {
                        y: [0, -3, 0],
                        scale: [char.scale, char.scale * 1.02, char.scale],
                    },
                    transition: { duration: 2.5, repeat: Infinity, ease: "easeInOut" },
                };
            case "breach":
                return {
                    ...base,
                    animate: {
                        y: [80, -60, -80, -60, 80],
                        rotate: [10, -20, -30, -20, 10],
                        scale: [char.scale * 0.8, char.scale, char.scale * 1.1, char.scale, char.scale * 0.8],
                    },
                    transition: { duration: 5, repeat: Infinity, ease: "easeInOut" },
                };
            case "waddle":
                return {
                    ...base,
                    animate: {
                        x: [0, -40, -80],
                        rotate: [-10, 10, -10, 10, -10],
                    },
                    transition: { x: { duration: 8, ease: "linear" }, rotate: { duration: 0.5, repeat: Infinity } },
                };
            case "emerge":
                return {
                    ...base,
                    animate: {
                        y: [40, 0],
                        opacity: [0, 1],
                        scale: [char.scale * 0.5, char.scale],
                    },
                    transition: { duration: 1.5, ease: "easeOut" },
                };
            default:
                return {
                    ...base,
                    animate: { y: [0, -5, 0] },
                    transition: { duration: 2, repeat: Infinity },
                };
        }
    }, [char]);

    const anim = getAnimation();

    useEffect(() => {
        if (isActive) {
            controls.start(anim.animate);
        } else {
            controls.stop();
        }
    }, [isActive, controls]);

    if (!isActive) return null;

    return (
        <motion.div
            className="absolute"
            style={{
                left: `${char.x}%`,
                top: `${char.y}%`,
                zIndex: char.zIndex,
                transform: `scaleX(${char.flipX ? -1 : 1})`,
            }}
            initial={anim.initial}
            animate={anim.enter}
        >
            <motion.div
                animate={controls}
                transition={anim.transition as any}
            >
                <span
                    className="drop-shadow-xl select-none"
                    style={{
                        fontSize: `${char.scale * 28}px`,
                        filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.2))",
                    }}
                >
                    {char.emoji}
                </span>
            </motion.div>

            {/* Zzz untuk karakter tidur */}
            {char.animation === "sleep" && (
                <motion.span
                    className="absolute -top-4 -right-2 text-lg font-black text-blue-300"
                    animate={{
                        y: [0, -15, -30],
                        x: [0, 5, 10],
                        opacity: [0, 1, 0],
                        scale: [0.5, 1, 1.5],
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                >
                    💤
                </motion.span>
            )}
        </motion.div>
    );
}

// ============ LAYER LATAR BELAKANG ============
function EnvironmentLayer({
    items,
    y,
    parallaxOffset,
    scale,
    opacity,
    type,
}: {
    items: string[];
    y: number;
    parallaxOffset: number;
    scale: number;
    opacity: number;
    type: "sky" | "midground" | "foreground";
}) {
    if (items.length === 0) return null;

    const spacing = 100 / (items.length + 1);

    return (
        <motion.div
            className="absolute w-full"
            style={{
                top: `${y}%`,
                zIndex: type === "sky" ? 1 : type === "midground" ? 3 : 5,
                opacity,
            }}
            animate={{
                x: parallaxOffset,
            }}
            transition={{ duration: 0.1 }}
        >
            {items.map((item, i) => {
                const xPos = spacing * (i + 1);
                const sizeMultiplier = type === "sky" ? 1.5 : type === "midground" ? 2 : 1.8;
                const bobAmount = type === "sky" ? 8 : type === "midground" ? 4 : 2;

                return (
                    <motion.span
                        key={`${type}-${i}`}
                        className="absolute select-none"
                        style={{
                            left: `${xPos}%`,
                            fontSize: `${scale * sizeMultiplier * 20}px`,
                            filter: type === "sky"
                                ? "brightness(0.9) blur(0.5px)"
                                : type === "midground"
                                    ? "brightness(0.95)"
                                    : "none",
                        }}
                        animate={{
                            y: [0, -bobAmount, 0],
                            rotate: type === "foreground" ? [-2, 2, -2] : [0, 0, 0],
                        }}
                        transition={{
                            duration: 3 + i * 0.5,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: i * 0.3,
                        }}
                    >
                        {item}
                    </motion.span>
                );
            })}
        </motion.div>
    );
}

// ============ TRANSISI ANTAR SCENE ============
function SceneTransition({ type, isActive }: { type: string; isActive: boolean }) {
    if (!isActive) return null;

    return (
        <motion.div
            className="absolute inset-0 bg-black z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.2, times: [0, 0.3, 0.7, 1] }}
        />
    );
}

// ============ SUBTITLE BAR ============
function SubtitleBar({
    subtitle,
    funFact,
    isActive,
}: {
    subtitle: string;
    funFact?: string;
    isActive: boolean;
}) {
    const [showFact, setShowFact] = useState(false);

    useEffect(() => {
        if (isActive && funFact) {
            const timer = setTimeout(() => setShowFact(true), 2500);
            return () => clearTimeout(timer);
        }
        setShowFact(false);
    }, [isActive, funFact]);

    return (
        <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring" as const, stiffness: 200, damping: 20, delay: 0.3 }}
            className="absolute bottom-0 left-0 right-0 z-30"
        >
            {/* Gradient overlay */}
            <div className="bg-gradient-to-t from-black/80 via-black/50 to-transparent pt-16 pb-6 px-4">
                <div className="max-w-3xl mx-auto text-center">
                    {/* Main subtitle */}
                    <motion.p
                        key={subtitle}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="text-2xl md:text-4xl font-black text-white mb-3 drop-shadow-lg"
                        style={{ textShadow: "0 2px 10px rgba(0,0,0,0.5)" }}
                    >
                        {subtitle}
                    </motion.p>

                    {/* Fun fact */}
                    <AnimatePresence>
                        {showFact && funFact && (
                            <motion.div
                                initial={{ opacity: 0, y: 15, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="inline-flex items-center gap-2 bg-yellow-400/90 backdrop-blur-sm text-gray-900 px-5 py-2.5 rounded-full shadow-xl"
                            >
                                <motion.span
                                    animate={{ rotate: [0, 15, -15, 0] }}
                                    transition={{ repeat: Infinity, duration: 1 }}
                                >
                                    💡
                                </motion.span>
                                <span className="font-bold text-sm md:text-base">{funFact}</span>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </motion.div>
    );
}

// ============ SCENE RENDERER ============
function CinematicScene({
    scene,
    isActive,
    onComplete,
}: {
    scene: Scene;
    isActive: boolean;
    onComplete: () => void;
}) {
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakText } = useGameAudio();
    const [cameraX, setCameraX] = useState(0);
    const [cameraY, setCameraY] = useState(0);
    const [cameraZoom, setCameraZoom] = useState(1);
    const [transitioning, setTransitioning] = useState(false);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const animFrameRef = useRef<number>(0);

    // Camera animation
    useEffect(() => {
        if (!isActive || !scene.camera) return;

        const startTime = Date.now();
        const cam = scene.camera;

        const animate = () => {
            const elapsed = (Date.now() - startTime) / 1000;
            const progress = Math.min(elapsed / cam.duration, 1);
            const eased = 0.5 - Math.cos(progress * Math.PI) / 2; // easeInOut

            if (cam.panX) {
                setCameraX(cam.panX[0] + (cam.panX[1] - cam.panX[0]) * eased);
            }
            if (cam.panY) {
                setCameraY(cam.panY[0] + (cam.panY[1] - cam.panY[0]) * eased);
            }
            if (cam.zoom) {
                setCameraZoom(cam.zoom[0] + (cam.zoom[1] - cam.zoom[0]) * eased);
            }

            if (progress < 1) {
                animFrameRef.current = requestAnimationFrame(animate);
            }
        };

        animFrameRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(animFrameRef.current);
    }, [isActive, scene.camera]);

    // Narration & timer
    useEffect(() => {
        if (!isActive) return;

        if (soundEnabled) {
            speakText(scene.narration);
        }

        timerRef.current = setTimeout(() => {
            setTransitioning(true);
            setTimeout(() => {
                setTransitioning(false);
                onComplete();
            }, 1000);
        }, scene.duration);

        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [isActive]);

    // Reset camera on scene change
    useEffect(() => {
        setCameraX(scene.camera?.panX?.[0] || 0);
        setCameraY(scene.camera?.panY?.[0] || 0);
        setCameraZoom(scene.camera?.zoom?.[0] || 1);
    }, [scene.id]);

    return (
        <motion.div
            className="absolute inset-0 overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: isActive ? 1 : 0 }}
            transition={{ duration: 0.6 }}
        >
            {/* Camera wrapper */}
            <motion.div
                className="absolute inset-0"
                style={{
                    transform: `translate(${cameraX}%, ${cameraY}%) scale(${cameraZoom})`,
                    transformOrigin: "center center",
                }}
            >
                {/* Sky gradient */}
                <div
                    className={`absolute inset-0 bg-gradient-to-b ${scene.skyGradient}`}
                    style={{ zIndex: 0 }}
                />

                {/* Environment layers */}
                <EnvironmentLayer
                    items={scene.layers.sky}
                    y={8}
                    parallaxOffset={cameraX * -0.2}
                    scale={0.8}
                    opacity={0.7}
                    type="sky"
                />
                <EnvironmentLayer
                    items={scene.layers.midground}
                    y={45}
                    parallaxOffset={cameraX * -0.5}
                    scale={1.2}
                    opacity={0.9}
                    type="midground"
                />
                <EnvironmentLayer
                    items={scene.layers.foreground}
                    y={75}
                    parallaxOffset={cameraX * -0.8}
                    scale={1}
                    opacity={1}
                    type="foreground"
                />

                {/* Ground */}
                {scene.groundColor !== "transparent" && (
                    <div
                        className="absolute bottom-0 left-0 right-0"
                        style={{
                            height: "20%",
                            background: `linear-gradient(to top, ${scene.groundColor}, ${scene.groundColor}88, transparent)`,
                            zIndex: 4,
                        }}
                    />
                )}

                {/* Characters */}
                {scene.characters.map((char) => (
                    <AnimatedCharacter
                        key={char.id}
                        char={char}
                        isActive={isActive}
                    />
                ))}

                {/* Particles */}
                {scene.particles && (
                    <ParticleSystem config={scene.particles} isActive={isActive} />
                )}
            </motion.div>

            {/* Subtitle */}
            {isActive && (
                <SubtitleBar
                    subtitle={scene.subtitle}
                    funFact={scene.funFact}
                    isActive={isActive}
                />
            )}

            {/* Scene transition overlay */}
            <AnimatePresence>
                {transitioning && (
                    <SceneTransition type={scene.transition || "fade"} isActive={transitioning} />
                )}
            </AnimatePresence>
        </motion.div>
    );
}

// ============ KONTROL VIDEO ============
function VideoControls({
    isPlaying,
    onTogglePlay,
    onPrev,
    onNext,
    onBack,
    currentScene,
    totalScenes,
    title,
}: {
    isPlaying: boolean;
    onTogglePlay: () => void;
    onPrev: () => void;
    onNext: () => void;
    onBack: () => void;
    currentScene: number;
    totalScenes: number;
    title: string;
    soundEnabled: boolean;
}) {
    const [showControls, setShowControls] = useState(true);
    const hideTimer = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (isPlaying) {
            hideTimer.current = setTimeout(() => setShowControls(false), 4000);
        } else {
            setShowControls(true);
        }
        return () => {
            if (hideTimer.current) clearTimeout(hideTimer.current);
        };
    }, [isPlaying, currentScene]);

    const handleInteraction = () => {
        setShowControls(true);
        if (hideTimer.current) clearTimeout(hideTimer.current);
        if (isPlaying) {
            hideTimer.current = setTimeout(() => setShowControls(false), 4000);
        }
    };

    return (
        <div
            className="absolute inset-0 z-40"
            onClick={handleInteraction}
            onMouseMove={handleInteraction}
        >
            {/* Top bar */}
            <motion.div
                animate={{ opacity: showControls ? 1 : 0, y: showControls ? 0 : -60 }}
                transition={{ duration: 0.3 }}
                className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent pointer-events-auto"
            >
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => { e.stopPropagation(); onBack(); }}
                    className="bg-white/20 backdrop-blur-md p-3 rounded-full text-white hover:bg-white/30 transition-colors"
                >
                    <Home className="w-5 h-5" />
                </motion.button>

                <h1 className="text-lg md:text-xl font-black text-white drop-shadow-lg">{title}</h1>

                <div className="bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full">
                    <span className="text-white font-bold text-sm">
                        {currentScene + 1} / {totalScenes}
                    </span>
                </div>
            </motion.div>

            {/* Bottom controls */}
            <motion.div
                animate={{ opacity: showControls ? 1 : 0, y: showControls ? 0 : 80 }}
                transition={{ duration: 0.3 }}
                className="absolute bottom-28 left-0 right-0 px-4 pointer-events-auto"
            >
                {/* Progress bar */}
                <div className="max-w-2xl mx-auto mb-4">
                    <div className="flex items-center gap-1.5">
                        {Array.from({ length: totalScenes }).map((_, i) => (
                            <div key={i} className="flex-1 h-1.5 rounded-full overflow-hidden bg-white/20">
                                <motion.div
                                    className="h-full rounded-full"
                                    style={{
                                        background: i < currentScene
                                            ? "#FFFFFF"
                                            : i === currentScene
                                                ? "linear-gradient(90deg, #FFFFFF, #FFFFFF88)"
                                                : "transparent",
                                    }}
                                    animate={i === currentScene ? { width: ["0%", "100%"] } : {}}
                                    transition={i === currentScene ? { duration: 6, ease: "linear" } : {}}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Play controls */}
                <div className="flex items-center justify-center gap-5">
                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => { e.stopPropagation(); onPrev(); }}
                        disabled={currentScene === 0}
                        className="bg-white/20 backdrop-blur-md p-3 rounded-full text-white disabled:opacity-30 hover:bg-white/30 transition-all"
                    >
                        <ChevronLeft className="w-7 h-7" />
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => { e.stopPropagation(); onTogglePlay(); }}
                        className="bg-white/90 backdrop-blur-md p-5 rounded-full text-gray-800 shadow-2xl hover:bg-white transition-colors"
                    >
                        {isPlaying ? (
                            <Pause className="w-8 h-8" />
                        ) : (
                            <Play className="w-8 h-8 ml-1" />
                        )}
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => { e.stopPropagation(); onNext(); }}
                        disabled={currentScene === totalScenes - 1}
                        className="bg-white/20 backdrop-blur-md p-3 rounded-full text-white disabled:opacity-30 hover:bg-white/30 transition-all"
                    >
                        <ChevronRight className="w-7 h-7" />
                    </motion.button>
                </div>
            </motion.div>
        </div>
    );
}

// ============ COMPLETION MODAL ============
function CompletionModal({
    lesson,
    onReplay,
    onBack,
}: {
    lesson: Lesson;
    onReplay: () => void;
    onBack: () => void;
}) {
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { playCorrect, speakCelebration } = useGameAudio();

    useEffect(() => {
        if (soundEnabled) {
            playCorrect();
            setTimeout(() => {
                speakCelebration(`Hebat sekali! Kamu sudah menonton ${lesson.title}! Kamu mendapat ${lesson.rewards.stars} bintang!`);
            }, 500);
        }
        confetti({ particleCount: 150, spread: 100, origin: { y: 0.6 } });
    }, []);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        >
            <motion.div
                initial={{ scale: 0, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring" as const, stiffness: 250, damping: 18 }}
                className="bg-gradient-to-br from-yellow-400 via-amber-400 to-orange-500 rounded-[2rem] p-8 max-w-md w-full text-center border-4 border-white shadow-2xl"
            >
                <motion.div
                    animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="text-8xl mb-4"
                >
                    🎉
                </motion.div>

                <h2 className="text-3xl md:text-4xl font-black text-white mb-2 drop-shadow-lg">
                    VIDEO SELESAI!
                </h2>
                <p className="text-white/90 font-bold mb-5 text-lg">
                    Kamu sudah menonton<br />&quot;{lesson.title}&quot;!
                </p>

                <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-5 mb-6">
                    <p className="text-white/80 font-bold text-sm mb-2">Hadiah untukmu:</p>
                    <div className="flex items-center justify-center gap-6">
                        <div className="flex items-center gap-2">
                            <Star className="w-7 h-7 text-yellow-200 fill-yellow-200" />
                            <span className="text-3xl font-black text-white">+{lesson.rewards.stars}</span>
                        </div>
                        <motion.span
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ repeat: Infinity, duration: 1 }}
                            className="text-5xl"
                        >
                            {lesson.rewards.sticker}
                        </motion.span>
                    </div>
                </div>

                <div className="flex gap-3">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onReplay}
                        className="flex-1 bg-white/30 text-white py-3.5 rounded-2xl font-black text-lg hover:bg-white/40 transition-colors"
                    >
                        🔄 Tonton Lagi
                    </motion.button>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onBack}
                        className="flex-1 bg-white text-amber-600 py-3.5 rounded-2xl font-black text-lg hover:bg-gray-50 transition-colors"
                    >
                        Video Lain →
                    </motion.button>
                </div>
            </motion.div>
        </motion.div>
    );
}

// ============ MAIN COMPONENT ============
export default function VideoAnimasiPage() {
    const [mounted, setMounted] = useState(false);
    const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
    const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isComplete, setIsComplete] = useState(false);

    const addStar = useGameStore((state) => state.addStar);
    const soundEnabled = useGameStore((state) => state.soundEnabled);
    const { speakText, playClick } = useGameAudio();

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleSceneComplete = useCallback(() => {
        if (!selectedLesson) return;

        if (currentSceneIndex < selectedLesson.scenes.length - 1) {
            setCurrentSceneIndex((prev) => prev + 1);
        } else {
            setIsPlaying(false);
            setIsComplete(true);
            addStar(selectedLesson.rewards.stars);
        }
    }, [selectedLesson, currentSceneIndex, addStar]);

    const startLesson = (lesson: Lesson) => {
        if (soundEnabled) playClick();
        setSelectedLesson(lesson);
        setCurrentSceneIndex(0);
        setIsPlaying(true);
        setIsComplete(false);
    };

    const togglePlayPause = () => {
        setIsPlaying(!isPlaying);
    };

    const goToNextScene = () => {
        if (selectedLesson && currentSceneIndex < selectedLesson.scenes.length - 1) {
            setCurrentSceneIndex((prev) => prev + 1);
        }
    };

    const goToPrevScene = () => {
        if (currentSceneIndex > 0) {
            setCurrentSceneIndex((prev) => prev - 1);
        }
    };

    const goBack = () => {
        setSelectedLesson(null);
        setCurrentSceneIndex(0);
        setIsPlaying(false);
        setIsComplete(false);
    };

    if (!mounted) {
        return (
            <main className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex items-center justify-center">
                <motion.div
                    animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-8xl"
                >
                    🎬
                </motion.div>
            </main>
        );
    }

    // ========== LESSON SELECTOR ==========
    if (!selectedLesson) {
        return (
            <main className="h-screen bg-gradient-to-br from-purple-200 via-pink-100 to-rose-200 pt-24 pb-6 overflow-auto flex flex-col no-select">
                <Navigation title="🎬 Video Animasi" />

                <div className="max-w-4xl mx-auto px-4 flex-1 flex flex-col w-full">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-8"
                    >
                        <h2 className="text-3xl md:text-5xl font-black text-purple-800 mb-3">
                            Pilih Cerita Animasi 📺
                        </h2>
                        <p className="text-lg text-purple-600 font-medium">
                            Tonton cerita seru dengan animasi seperti kartun!
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
                        {ANIMATED_LESSONS.map((lesson, index) => (
                            <motion.div
                                key={lesson.id}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.15 }}
                                whileHover={{ scale: 1.03, y: -8 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => startLesson(lesson)}
                                className={`bg-gradient-to-br ${lesson.bgGradient} rounded-3xl p-6 cursor-pointer border-4 border-white shadow-xl relative overflow-hidden group`}
                            >
                                {/* Hover play overlay */}
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                                    <motion.div
                                        initial={{ scale: 0, opacity: 0 }}
                                        whileHover={{ scale: 1, opacity: 1 }}
                                        className="bg-white/90 backdrop-blur p-5 rounded-full shadow-2xl"
                                    >
                                        <Play className="w-10 h-10 text-purple-600 fill-purple-600 ml-1" />
                                    </motion.div>
                                </div>

                                <div className="flex items-center gap-4 relative z-10">
                                    <motion.span
                                        animate={{ y: [0, -10, 0], rotate: [0, -5, 5, 0] }}
                                        transition={{ repeat: Infinity, duration: 2.5 }}
                                        className="text-7xl drop-shadow-xl"
                                    >
                                        {lesson.thumbnail}
                                    </motion.span>
                                    <div className="flex-1">
                                        <h3 className="text-2xl font-black text-white drop-shadow-lg mb-1">
                                            {lesson.title}
                                        </h3>
                                        <p className="text-white/80 font-bold">⏱️ {lesson.duration}</p>
                                        <div className="flex items-center gap-1 mt-1">
                                            <Star className="w-4 h-4 text-yellow-300 fill-yellow-300" />
                                            <span className="text-white/80 font-bold">+{lesson.rewards.stars} bintang</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Shine effect */}
                                <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 pointer-events-none" />
                            </motion.div>
                        ))}
                    </div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="mt-6 text-center"
                    >
                        <div className="inline-flex items-center gap-3 bg-white/80 backdrop-blur px-6 py-3 rounded-full shadow-lg">
                            <Volume2 className="w-5 h-5 text-pink-500" />
                            <span className="text-gray-600 font-medium">
                                Video animasi dengan <strong>narasi suara</strong>, <strong>karakter bergerak</strong>, dan <strong>efek sinematik</strong>!
                            </span>
                        </div>
                    </motion.div>
                </div>
            </main>
        );
    }

    // ========== VIDEO PLAYER ==========
    return (
        <main className="h-screen bg-black overflow-hidden no-select">
            <div className="relative w-full h-full">
                {/* Scene Renderer */}
                <AnimatePresence mode="wait">
                    <CinematicScene
                        key={`scene-${currentSceneIndex}`}
                        scene={selectedLesson.scenes[currentSceneIndex]}
                        isActive={isPlaying}
                        onComplete={handleSceneComplete}
                    />
                </AnimatePresence>

                {/* Video Controls */}
                {!isComplete && (
                    <VideoControls
                        isPlaying={isPlaying}
                        onTogglePlay={togglePlayPause}
                        onPrev={goToPrevScene}
                        onNext={goToNextScene}
                        onBack={goBack}
                        currentScene={currentSceneIndex}
                        totalScenes={selectedLesson.scenes.length}
                        title={selectedLesson.title}
                        soundEnabled={soundEnabled}
                    />
                )}

                {/* Completion */}
                <AnimatePresence>
                    {isComplete && (
                        <CompletionModal
                            lesson={selectedLesson}
                            onReplay={() => {
                                setCurrentSceneIndex(0);
                                setIsPlaying(true);
                                setIsComplete(false);
                            }}
                            onBack={goBack}
                        />
                    )}
                </AnimatePresence>
            </div>
        </main>
    );
}