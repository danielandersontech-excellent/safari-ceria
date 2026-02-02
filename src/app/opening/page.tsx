// src/app/opening/page.tsx
// OPENING PAGE - Safari Ceria TK
// Splash Screen → Credits → Input Nama → Jenis Kelamin & Umur → Main Menu
"use client";

import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Volume2, VolumeX, Sparkles } from "lucide-react";

// ============ SOUND EFFECTS SYSTEM (Web Audio API) ============
class SoundEngine {
    private ctx: AudioContext | null = null;
    private bgmOsc: OscillatorNode | null = null;
    private bgmGain: GainNode | null = null;
    private bgmPlaying = false;
    public muted = false;

    private getCtx(): AudioContext {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        if (this.ctx.state === "suspended") {
            this.ctx.resume();
        }
        return this.ctx;
    }

    // Pop sound - for button clicks
    playPop() {
        if (this.muted) return;
        try {
            const ctx = this.getCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = "sine";
            osc.frequency.setValueAtTime(800, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.05);
            osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.15);
            gain.gain.setValueAtTime(0.3, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.2);
        } catch (e) { }
    }

    // Whoosh sound - for transitions
    playWhoosh() {
        if (this.muted) return;
        try {
            const ctx = this.getCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const filter = ctx.createBiquadFilter();
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            osc.type = "sawtooth";
            filter.type = "lowpass";
            filter.frequency.setValueAtTime(200, ctx.currentTime);
            filter.frequency.exponentialRampToValueAtTime(3000, ctx.currentTime + 0.15);
            filter.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.4);
            osc.frequency.setValueAtTime(100, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.2);
            gain.gain.setValueAtTime(0.15, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.5);
        } catch (e) { }
    }

    // Chime/sparkle sound - for success/celebration
    playChime() {
        if (this.muted) return;
        try {
            const ctx = this.getCtx();
            const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
            notes.forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = "sine";
                osc.frequency.value = freq;
                const startTime = ctx.currentTime + i * 0.12;
                gain.gain.setValueAtTime(0, startTime);
                gain.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.6);
                osc.start(startTime);
                osc.stop(startTime + 0.6);
            });
        } catch (e) { }
    }

    // Typing sound
    playType() {
        if (this.muted) return;
        try {
            const ctx = this.getCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = "square";
            osc.frequency.value = 600 + Math.random() * 400;
            gain.gain.setValueAtTime(0.08, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.06);
        } catch (e) { }
    }

    // Celebration fanfare
    playFanfare() {
        if (this.muted) return;
        try {
            const ctx = this.getCtx();
            const melody = [
                { freq: 523, time: 0, dur: 0.15 },
                { freq: 659, time: 0.15, dur: 0.15 },
                { freq: 784, time: 0.3, dur: 0.15 },
                { freq: 1047, time: 0.45, dur: 0.4 },
                { freq: 784, time: 0.65, dur: 0.15 },
                { freq: 1047, time: 0.8, dur: 0.6 },
            ];
            melody.forEach(({ freq, time, dur }) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = "triangle";
                osc.frequency.value = freq;
                const start = ctx.currentTime + time;
                gain.gain.setValueAtTime(0, start);
                gain.gain.linearRampToValueAtTime(0.25, start + 0.02);
                gain.gain.setValueAtTime(0.25, start + dur - 0.05);
                gain.gain.exponentialRampToValueAtTime(0.01, start + dur);
                osc.start(start);
                osc.stop(start + dur);
            });
        } catch (e) { }
    }

    // Simple BGM - looping melody
    startBGM() {
        if (this.muted || this.bgmPlaying) return;
        try {
            const ctx = this.getCtx();
            this.bgmGain = ctx.createGain();
            this.bgmGain.gain.value = 0;
            this.bgmGain.connect(ctx.destination);

            // Create a simple cheerful loop with multiple oscillators
            const playNote = (freq: number, startTime: number, duration: number) => {
                const osc = ctx.createOscillator();
                const noteGain = ctx.createGain();
                osc.connect(noteGain);
                noteGain.connect(this.bgmGain!);
                osc.type = "sine";
                osc.frequency.value = freq;
                noteGain.gain.setValueAtTime(0, startTime);
                noteGain.gain.linearRampToValueAtTime(0.12, startTime + 0.02);
                noteGain.gain.setValueAtTime(0.12, startTime + duration - 0.05);
                noteGain.gain.linearRampToValueAtTime(0, startTime + duration);
                osc.start(startTime);
                osc.stop(startTime + duration);
            };

            const loopBGM = () => {
                if (!this.bgmPlaying) return;
                const now = ctx.currentTime;
                const melody = [
                    262, 330, 392, 330, 349, 392, 440, 392,
                    349, 330, 294, 330, 262, 294, 330, 262,
                    392, 440, 523, 440, 392, 349, 330, 349,
                    392, 330, 294, 262, 330, 294, 262, 247,
                ];
                const beatDur = 0.25;
                melody.forEach((freq, i) => {
                    playNote(freq, now + i * beatDur, beatDur * 0.9);
                });
                // Also a bass line
                const bass = [131, 131, 175, 175, 147, 147, 131, 131, 165, 165, 175, 175, 131, 131, 147, 147];
                bass.forEach((freq, i) => {
                    playNote(freq * 0.5, now + i * beatDur * 2, beatDur * 1.8);
                });

                setTimeout(loopBGM, melody.length * beatDur * 1000);
            };

            this.bgmPlaying = true;
            this.bgmGain.gain.linearRampToValueAtTime(0.6, this.getCtx().currentTime + 1);
            loopBGM();
        } catch (e) { }
    }

    stopBGM() {
        this.bgmPlaying = false;
        if (this.bgmGain) {
            try {
                this.bgmGain.gain.linearRampToValueAtTime(0, this.getCtx().currentTime + 0.5);
            } catch (e) { }
        }
    }

    // Text-to-speech narration
    speak(text: string) {
        if (this.muted) return;
        try {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(text);
            utter.lang = "id-ID";
            utter.rate = 0.85;
            utter.pitch = 1.2;
            window.speechSynthesis.speak(utter);
        } catch (e) { }
    }

    toggleMute() {
        this.muted = !this.muted;
        if (this.muted) {
            this.stopBGM();
            window.speechSynthesis?.cancel();
        } else {
            this.startBGM();
        }
        return this.muted;
    }
}

// Singleton sound engine
let soundEngine: SoundEngine | null = null;
function getSound(): SoundEngine {
    if (!soundEngine) soundEngine = new SoundEngine();
    return soundEngine;
}

// ============ FLOATING PARTICLES ============
function FloatingParticles({ count = 20, emojis = ["⭐", "🌟", "✨", "💫"] }: { count?: number; emojis?: string[] }) {
    const particles = Array.from({ length: count }, (_, i) => ({
        id: i,
        emoji: emojis[i % emojis.length],
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: 14 + Math.random() * 20,
        duration: 4 + Math.random() * 6,
        delay: Math.random() * 5,
    }));

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 1 }}>
            {particles.map((p) => (
                <motion.span
                    key={p.id}
                    className="absolute select-none"
                    style={{
                        left: `${p.x}%`,
                        top: `${p.y}%`,
                        fontSize: `${p.size}px`,
                        opacity: 0.4,
                    }}
                    animate={{
                        y: [0, -30, 0, 20, 0],
                        x: [0, 15, -10, 5, 0],
                        rotate: [0, 15, -15, 10, 0],
                        opacity: [0.2, 0.6, 0.3, 0.5, 0.2],
                        scale: [0.8, 1.1, 0.9, 1.05, 0.8],
                    }}
                    transition={{
                        duration: p.duration,
                        repeat: Infinity,
                        delay: p.delay,
                        ease: "easeInOut",
                    }}
                >
                    {p.emoji}
                </motion.span>
            ))}
        </div>
    );
}

// ============ ANIMATED BACKGROUND ============
function AnimatedBG({ variant = "splash" }: { variant?: "splash" | "name" | "profile" | "welcome" }) {
    const gradients: Record<string, string> = {
        splash: "from-indigo-500 via-purple-500 to-pink-500",
        name: "from-emerald-400 via-teal-400 to-cyan-500",
        profile: "from-orange-400 via-pink-400 to-rose-500",
        welcome: "from-amber-400 via-yellow-400 to-orange-400",
    };

    return (
        <div className={`absolute inset-0 bg-gradient-to-br ${gradients[variant]} transition-all duration-1000`}>
            {/* Animated gradient overlay */}
            <motion.div
                className="absolute inset-0"
                animate={{
                    background: [
                        "radial-gradient(circle at 20% 30%, rgba(255,255,255,0.15) 0%, transparent 50%)",
                        "radial-gradient(circle at 80% 70%, rgba(255,255,255,0.15) 0%, transparent 50%)",
                        "radial-gradient(circle at 50% 20%, rgba(255,255,255,0.15) 0%, transparent 50%)",
                        "radial-gradient(circle at 20% 30%, rgba(255,255,255,0.15) 0%, transparent 50%)",
                    ],
                }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            />
            {/* Soft wave at bottom */}
            <svg className="absolute bottom-0 left-0 right-0 w-full" viewBox="0 0 1440 120" fill="none" style={{ zIndex: 0 }}>
                <motion.path
                    d="M0,80 C360,120 720,40 1080,80 C1260,100 1380,60 1440,80 L1440,120 L0,120 Z"
                    fill="rgba(255,255,255,0.1)"
                    animate={{
                        d: [
                            "M0,80 C360,120 720,40 1080,80 C1260,100 1380,60 1440,80 L1440,120 L0,120 Z",
                            "M0,60 C360,40 720,100 1080,60 C1260,40 1380,90 1440,70 L1440,120 L0,120 Z",
                            "M0,80 C360,120 720,40 1080,80 C1260,100 1380,60 1440,80 L1440,120 L0,120 Z",
                        ],
                    }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                />
            </svg>
        </div>
    );
}

// ============ STEP 1: SPLASH SCREEN ============
function SplashScreen({ onNext }: { onNext: () => void }) {
    const [phase, setPhase] = useState(0); // 0=logo, 1=title, 2=creators, 3=ready

    useEffect(() => {
        const sound = getSound();
        sound.startBGM();

        const timers = [
            setTimeout(() => { setPhase(1); sound.playChime(); }, 1500),
            setTimeout(() => { setPhase(2); sound.playWhoosh(); }, 3500),
            setTimeout(() => {
                setPhase(3);
                sound.playChime();
                sound.speak("Selamat datang di Safari Ceria! Aplikasi belajar yang menyenangkan untuk anak-anak!");
            }, 5500),
        ];
        return () => timers.forEach(clearTimeout);
    }, []);

    return (
        <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center p-6"
            style={{ zIndex: 10 }}
        >
            <FloatingParticles count={25} emojis={["🦁", "🐘", "🦒", "🐬", "🦋", "🌟", "⭐", "🌈"]} />

            {/* Main Logo */}
            <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 150, damping: 12, duration: 1 }}
                className="relative mb-6"
            >
                {/* Glow ring */}
                <motion.div
                    className="absolute -inset-6 rounded-full"
                    animate={{
                        boxShadow: [
                            "0 0 30px rgba(255,215,0,0.3), 0 0 60px rgba(255,215,0,0.1)",
                            "0 0 50px rgba(255,215,0,0.5), 0 0 100px rgba(255,215,0,0.2)",
                            "0 0 30px rgba(255,215,0,0.3), 0 0 60px rgba(255,215,0,0.1)",
                        ],
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                />
                <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    className="text-[100px] md:text-[140px] leading-none drop-shadow-2xl"
                >
                    🎓
                </motion.div>
            </motion.div>

            {/* Title */}
            <AnimatePresence>
                {phase >= 1 && (
                    <motion.div
                        initial={{ opacity: 0, y: 40, scale: 0.5 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ type: "spring", stiffness: 200, damping: 15 }}
                        className="text-center mb-8"
                    >
                        <h1
                            className="text-5xl md:text-7xl font-black text-white mb-2 tracking-tight"
                            style={{
                                textShadow: "0 4px 20px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.2)",
                                fontFamily: "'Fredoka One', 'Nunito', 'Comic Sans MS', cursive",
                            }}
                        >
                            <motion.span
                                animate={{ color: ["#FFD700", "#FF6B6B", "#4ECDC4", "#FFD700"] }}
                                transition={{ duration: 4, repeat: Infinity }}
                            >
                                Safari
                            </motion.span>{" "}
                            <motion.span
                                animate={{ color: ["#FF6B6B", "#4ECDC4", "#FFD700", "#FF6B6B"] }}
                                transition={{ duration: 4, repeat: Infinity }}
                            >
                                Ceria
                            </motion.span>
                        </h1>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5 }}
                            className="text-white/90 text-lg md:text-xl font-bold"
                            style={{ textShadow: "0 2px 8px rgba(0,0,0,0.3)" }}
                        >
                            ✨ Belajar Sambil Bermain ✨
                        </motion.p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Creators */}
            <AnimatePresence>
                {phase >= 2 && (
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 150, damping: 18 }}
                        className="bg-white/15 backdrop-blur-lg rounded-3xl p-6 md:p-8 mb-8 border border-white/20 shadow-2xl max-w-md w-full"
                    >
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-white/70 text-sm font-bold text-center mb-4 uppercase tracking-widest"
                        >
                            📚 Dibuat oleh 📚
                        </motion.p>
                        <div className="space-y-3">
                            {[
                                "Ruth Nova Siska Napitupulu, S.Pd",
                                "Rina Hotminar Simatupang, S.Pd",
                            ].map((name, i) => (
                                <motion.div
                                    key={name}
                                    initial={{ opacity: 0, x: i === 0 ? -30 : 30 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.3 + i * 0.3, type: "spring" }}
                                    className="flex items-center gap-3 bg-white/10 rounded-2xl px-4 py-3"
                                >
                                    <motion.span
                                        animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
                                        transition={{ repeat: Infinity, duration: 2, delay: i * 0.5 }}
                                        className="text-2xl"
                                    >
                                        {i === 0 ? "👩‍🏫" : "👩‍🏫"}
                                    </motion.span>
                                    <p className="text-white font-bold text-base md:text-lg flex-1">{name}</p>
                                    <motion.span
                                        animate={{ scale: [1, 1.3, 1] }}
                                        transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.3 }}
                                    >
                                        ⭐
                                    </motion.span>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Start button */}
            <AnimatePresence>
                {phase >= 3 && (
                    <motion.button
                        initial={{ opacity: 0, y: 30, scale: 0.5 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ type: "spring", stiffness: 250, damping: 15 }}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                            getSound().playPop();
                            getSound().playWhoosh();
                            onNext();
                        }}
                        className="relative group"
                    >
                        <motion.div
                            className="absolute -inset-2 rounded-full bg-yellow-300/40 blur-lg"
                            animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                        />
                        <div className="relative bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 text-gray-900 px-10 py-4 rounded-full font-black text-xl md:text-2xl shadow-2xl flex items-center gap-3 border-4 border-white/50">
                            <motion.span
                                animate={{ rotate: [0, 15, -15, 0] }}
                                transition={{ repeat: Infinity, duration: 1 }}
                            >
                                🚀
                            </motion.span>
                            Mulai Petualangan!
                            <motion.span
                                animate={{ x: [0, 8, 0] }}
                                transition={{ repeat: Infinity, duration: 0.8 }}
                            >
                                <ChevronRight className="w-7 h-7" />
                            </motion.span>
                        </div>
                    </motion.button>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

// ============ STEP 2: NAME INPUT ============
function NameInputScreen({ onNext }: { onNext: (name: string) => void }) {
    const [name, setName] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        getSound().speak("Halo teman! Siapa namamu? Ketik namamu ya!");
        setTimeout(() => inputRef.current?.focus(), 500);
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.replace(/[^a-zA-Z\s]/g, "");
        if (val.length <= 20) {
            setName(val);
            if (val.length > name.length) getSound().playType();
        }
    };

    const handleSubmit = () => {
        if (name.trim().length >= 2) {
            getSound().playChime();
            getSound().playWhoosh();
            onNext(name.trim());
        }
    };

    // Character mascots that react to typing
    const mascots = ["🦁", "🐘", "🦒", "🐬", "🐢"];

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, x: -100 }}
            className="absolute inset-0 flex flex-col items-center justify-center p-6"
            style={{ zIndex: 10 }}
        >
            <FloatingParticles count={15} emojis={["🌿", "🌸", "🍀", "🌺", "🦋"]} />

            {/* Mascots */}
            <div className="flex items-end gap-2 mb-4">
                {mascots.map((m, i) => (
                    <motion.span
                        key={i}
                        className="text-4xl md:text-5xl"
                        animate={{
                            y: name.length > 0 ? [0, -15, 0] : [0, -5, 0],
                            rotate: name.length > 0 ? [0, -8, 8, 0] : 0,
                        }}
                        transition={{
                            duration: name.length > 0 ? 0.6 : 2,
                            repeat: Infinity,
                            delay: i * 0.15,
                            ease: "easeInOut",
                        }}
                    >
                        {m}
                    </motion.span>
                ))}
            </div>

            {/* Title */}
            <motion.div
                initial={{ y: -30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
                className="text-center mb-6"
            >
                <h2
                    className="text-3xl md:text-5xl font-black text-white mb-2"
                    style={{
                        textShadow: "0 4px 15px rgba(0,0,0,0.3)",
                        fontFamily: "'Fredoka One', 'Nunito', 'Comic Sans MS', cursive",
                    }}
                >
                    Siapa Namamu? 🤗
                </h2>
                <p className="text-white/80 text-lg font-bold">
                    Ketik nama kamu di bawah ini ya!
                </p>
            </motion.div>

            {/* Input card */}
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", delay: 0.4 }}
                className="bg-white/20 backdrop-blur-xl rounded-3xl p-6 md:p-8 max-w-md w-full border border-white/30 shadow-2xl"
            >
                <div className="relative mb-5">
                    <motion.div
                        className="absolute -left-2 -top-2 text-3xl"
                        animate={{ rotate: [0, 15, -15, 0] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                    >
                        ✏️
                    </motion.div>
                    <input
                        ref={inputRef}
                        type="text"
                        value={name}
                        onChange={handleChange}
                        onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                        placeholder="Ketik namamu..."
                        className="w-full bg-white/90 text-gray-800 text-2xl md:text-3xl font-black text-center py-4 px-6 rounded-2xl border-4 border-white/50 focus:border-yellow-400 focus:outline-none focus:ring-4 focus:ring-yellow-400/30 placeholder:text-gray-300 placeholder:text-xl shadow-inner transition-all"
                        style={{ fontFamily: "'Fredoka One', 'Nunito', 'Comic Sans MS', cursive" }}
                    />
                </div>

                {/* Animated name preview */}
                {name && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center mb-5"
                    >
                        <p className="text-white/70 text-sm font-bold mb-1">Nama kamu:</p>
                        <motion.p
                            className="text-3xl md:text-4xl font-black text-yellow-300"
                            animate={{ scale: [1, 1.03, 1] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                            style={{
                                textShadow: "0 2px 10px rgba(0,0,0,0.3)",
                                fontFamily: "'Fredoka One', 'Nunito', 'Comic Sans MS', cursive",
                            }}
                        >
                            {name} ✨
                        </motion.p>
                    </motion.div>
                )}

                {/* Submit button */}
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSubmit}
                    disabled={name.trim().length < 2}
                    className={`w-full py-4 rounded-2xl font-black text-xl flex items-center justify-center gap-3 transition-all border-4 ${name.trim().length >= 2
                            ? "bg-gradient-to-r from-yellow-400 to-orange-400 text-gray-900 border-yellow-300/50 shadow-xl cursor-pointer"
                            : "bg-white/10 text-white/30 border-white/10 cursor-not-allowed"
                        }`}
                >
                    {name.trim().length >= 2 ? (
                        <>
                            <span>Lanjut</span>
                            <motion.span
                                animate={{ x: [0, 8, 0] }}
                                transition={{ repeat: Infinity, duration: 0.8 }}
                            >
                                👉
                            </motion.span>
                        </>
                    ) : (
                        <span>Tulis namamu dulu ya... ✍️</span>
                    )}
                </motion.button>
            </motion.div>
        </motion.div>
    );
}

// ============ STEP 3: GENDER & AGE ============
function ProfileScreen({ playerName, onNext }: { playerName: string; onNext: (gender: string, age: number) => void }) {
    const [gender, setGender] = useState<string | null>(null);
    const [age, setAge] = useState<number | null>(null);

    useEffect(() => {
        getSound().speak(`Wah, hai ${playerName}! Sekarang pilih gambar yang mirip kamu ya! Lalu pilih umur kamu!`);
    }, [playerName]);

    const genderOptions = [
        { id: "boy", emoji: "👦", label: "Laki-Laki", color: "from-blue-400 to-cyan-400", borderColor: "border-blue-300", bgActive: "bg-blue-500/30" },
        { id: "girl", emoji: "👧", label: "Perempuan", color: "from-pink-400 to-rose-400", borderColor: "border-pink-300", bgActive: "bg-pink-500/30" },
    ];

    const ageOptions = [3, 4, 5, 6, 7];

    const handleSubmit = () => {
        if (gender && age) {
            getSound().playFanfare();
            onNext(gender, age);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, x: -100 }}
            className="absolute inset-0 flex flex-col items-center justify-center p-4 md:p-6 overflow-auto"
            style={{ zIndex: 10 }}
        >
            <FloatingParticles count={12} emojis={["🎀", "🧢", "🌈", "🎈", "🎉"]} />

            {/* Header */}
            <motion.div
                initial={{ y: -30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-center mb-5"
            >
                <motion.span
                    className="text-5xl md:text-6xl inline-block mb-2"
                    animate={{ y: [0, -10, 0], rotate: [0, -5, 5, 0] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                >
                    {gender === "boy" ? "👦" : gender === "girl" ? "👧" : "🤗"}
                </motion.span>
                <h2
                    className="text-3xl md:text-4xl font-black text-white"
                    style={{
                        textShadow: "0 4px 15px rgba(0,0,0,0.3)",
                        fontFamily: "'Fredoka One', 'Nunito', 'Comic Sans MS', cursive",
                    }}
                >
                    Ceritakan Tentangmu!
                </h2>
                <p className="text-white/80 text-base font-bold mt-1">
                    Hai <span className="text-yellow-300">{playerName}</span>! 🌟
                </p>
            </motion.div>

            {/* Card */}
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3, type: "spring" }}
                className="bg-white/15 backdrop-blur-xl rounded-3xl p-5 md:p-7 max-w-lg w-full border border-white/20 shadow-2xl"
            >
                {/* Gender Selection */}
                <div className="mb-6">
                    <p className="text-white/80 font-bold text-center mb-3 text-sm uppercase tracking-wider">
                        ✨ Kamu Anak...
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                        {genderOptions.map((opt) => (
                            <motion.button
                                key={opt.id}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                    setGender(opt.id);
                                    getSound().playPop();
                                }}
                                className={`relative rounded-2xl p-4 border-4 transition-all ${gender === opt.id
                                        ? `${opt.bgActive} ${opt.borderColor} shadow-xl`
                                        : "bg-white/10 border-white/20 hover:bg-white/20"
                                    }`}
                            >
                                {gender === opt.id && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="absolute -top-2 -right-2 bg-green-400 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-black shadow-lg"
                                    >
                                        ✓
                                    </motion.div>
                                )}
                                <motion.span
                                    className="text-5xl md:text-6xl block mb-2"
                                    animate={gender === opt.id ? { scale: [1, 1.15, 1], rotate: [0, -5, 5, 0] } : {}}
                                    transition={{ repeat: Infinity, duration: 1.5 }}
                                >
                                    {opt.emoji}
                                </motion.span>
                                <p className="text-white font-black text-base">{opt.label}</p>
                            </motion.button>
                        ))}
                    </div>
                </div>

                {/* Age Selection */}
                <div className="mb-6">
                    <p className="text-white/80 font-bold text-center mb-3 text-sm uppercase tracking-wider">
                        🎂 Umur Kamu...
                    </p>
                    <div className="flex items-center justify-center gap-2 flex-wrap">
                        {ageOptions.map((a) => (
                            <motion.button
                                key={a}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => {
                                    setAge(a);
                                    getSound().playPop();
                                }}
                                className={`relative w-16 h-16 md:w-20 md:h-20 rounded-2xl border-4 font-black text-2xl md:text-3xl flex items-center justify-center transition-all ${age === a
                                        ? "bg-yellow-400 text-gray-900 border-yellow-300 shadow-xl"
                                        : "bg-white/10 text-white border-white/20 hover:bg-white/20"
                                    }`}
                            >
                                {a}
                                {age === a && (
                                    <motion.span
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="absolute -top-2 -right-2 text-lg"
                                    >
                                        ⭐
                                    </motion.span>
                                )}
                            </motion.button>
                        ))}
                    </div>
                    <p className="text-center text-white/60 text-sm mt-2 font-medium">tahun</p>
                </div>

                {/* Submit */}
                <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={handleSubmit}
                    disabled={!gender || !age}
                    className={`w-full py-4 rounded-2xl font-black text-xl flex items-center justify-center gap-3 transition-all border-4 ${gender && age
                            ? "bg-gradient-to-r from-yellow-400 to-orange-400 text-gray-900 border-yellow-300/50 shadow-xl cursor-pointer"
                            : "bg-white/10 text-white/30 border-white/10 cursor-not-allowed"
                        }`}
                >
                    {gender && age ? (
                        <>
                            <span>Ayo Mulai Belajar!</span>
                            <motion.span
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ repeat: Infinity, duration: 0.8 }}
                            >
                                🎉
                            </motion.span>
                        </>
                    ) : (
                        <span>Pilih semua dulu ya... 👆</span>
                    )}
                </motion.button>
            </motion.div>
        </motion.div>
    );
}

// ============ STEP 4: WELCOME / TRANSITION ============
function WelcomeScreen({
    playerName,
    gender,
    age,
    onEnter,
}: {
    playerName: string;
    gender: string;
    age: number;
    onEnter: () => void;
}) {
    const [phase, setPhase] = useState(0);

    useEffect(() => {
        const sound = getSound();
        sound.playFanfare();
        sound.speak(`Selamat datang ${playerName}! Kamu hebat! Ayo kita mulai petualangan belajar yang seru!`);

        const timers = [
            setTimeout(() => setPhase(1), 800),
            setTimeout(() => setPhase(2), 2000),
            setTimeout(() => setPhase(3), 3500),
        ];
        return () => timers.forEach(clearTimeout);
    }, [playerName]);

    const avatarEmoji = gender === "boy" ? "👦" : "👧";

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex flex-col items-center justify-center p-6"
            style={{ zIndex: 10 }}
        >
            <FloatingParticles count={30} emojis={["🎉", "🎊", "🥳", "⭐", "🌟", "✨", "💫", "🎈", "🎁"]} />

            {/* Confetti burst emojis */}
            {Array.from({ length: 12 }).map((_, i) => (
                <motion.span
                    key={i}
                    className="absolute text-3xl"
                    style={{ left: "50%", top: "50%" }}
                    initial={{ x: 0, y: 0, scale: 0 }}
                    animate={{
                        x: Math.cos((i / 12) * Math.PI * 2) * (150 + Math.random() * 100),
                        y: Math.sin((i / 12) * Math.PI * 2) * (150 + Math.random() * 100),
                        scale: [0, 1.5, 0],
                        rotate: [0, 360],
                        opacity: [0, 1, 0],
                    }}
                    transition={{ duration: 2, delay: 0.3, ease: "easeOut" }}
                >
                    {["🎉", "⭐", "🎊", "💫", "✨", "🌟", "🎈", "🎁", "🥳", "🏆", "🌈", "❤️"][i]}
                </motion.span>
            ))}

            {/* Avatar */}
            <motion.div
                initial={{ scale: 0, rotate: -360 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 150, damping: 12 }}
                className="relative mb-6"
            >
                <motion.div
                    className="absolute -inset-4 rounded-full bg-yellow-400/30"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                />
                <div className="relative bg-white/20 backdrop-blur-lg rounded-full p-6 border-4 border-white/40 shadow-2xl">
                    <motion.span
                        className="text-7xl md:text-8xl block"
                        animate={{ y: [0, -8, 0] }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                    >
                        {avatarEmoji}
                    </motion.span>
                </div>
                {/* Crown */}
                <motion.span
                    className="absolute -top-6 left-1/2 -translate-x-1/2 text-4xl"
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.8, type: "spring" }}
                >
                    👑
                </motion.span>
            </motion.div>

            {/* Welcome Text */}
            <AnimatePresence>
                {phase >= 1 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-4"
                    >
                        <p className="text-white/80 text-lg font-bold mb-1">Selamat Datang</p>
                        <motion.h1
                            className="text-4xl md:text-6xl font-black text-yellow-300 mb-2"
                            animate={{ scale: [1, 1.02, 1] }}
                            transition={{ repeat: Infinity, duration: 2 }}
                            style={{
                                textShadow: "0 4px 20px rgba(0,0,0,0.4)",
                                fontFamily: "'Fredoka One', 'Nunito', 'Comic Sans MS', cursive",
                            }}
                        >
                            {playerName}! 🌟
                        </motion.h1>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Profile info */}
            <AnimatePresence>
                {phase >= 2 && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex items-center gap-4 bg-white/15 backdrop-blur-lg rounded-full px-6 py-3 border border-white/20 mb-8"
                    >
                        <div className="flex items-center gap-1">
                            <span className="text-2xl">{avatarEmoji}</span>
                            <span className="text-white font-bold">{gender === "boy" ? "Laki-Laki" : "Perempuan"}</span>
                        </div>
                        <div className="w-px h-6 bg-white/30" />
                        <div className="flex items-center gap-1">
                            <span className="text-2xl">🎂</span>
                            <span className="text-white font-bold">{age} Tahun</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Enter button */}
            <AnimatePresence>
                {phase >= 3 && (
                    <motion.button
                        initial={{ opacity: 0, y: 30, scale: 0.5 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ type: "spring", stiffness: 250, damping: 15 }}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                            getSound().playChime();
                            getSound().playWhoosh();
                            onEnter();
                        }}
                        className="relative group"
                    >
                        <motion.div
                            className="absolute -inset-3 rounded-full bg-white/20 blur-xl"
                            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                        />
                        <div className="relative bg-gradient-to-r from-green-400 via-emerald-400 to-teal-400 text-white px-10 py-5 rounded-full font-black text-2xl md:text-3xl shadow-2xl flex items-center gap-4 border-4 border-white/40">
                            <motion.span
                                animate={{ rotate: [0, 360] }}
                                transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                            >
                                🌟
                            </motion.span>
                            Masuk ke Safari Ceria!
                            <motion.span
                                animate={{ x: [0, 10, 0] }}
                                transition={{ repeat: Infinity, duration: 0.8 }}
                            >
                                🚀
                            </motion.span>
                        </div>
                    </motion.button>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

// ============ MAIN PAGE COMPONENT ============
export default function OpeningPage() {
    const [mounted, setMounted] = useState(false);
    const [step, setStep] = useState<"splash" | "name" | "profile" | "welcome">("splash");
    const [playerName, setPlayerName] = useState("");
    const [gender, setGender] = useState("");
    const [age, setAge] = useState(0);
    const [isMuted, setIsMuted] = useState(false);
    const [transitioning, setTransitioning] = useState(false);
    const router = useRouter();

    useEffect(() => {
        setMounted(true);
    }, []);

    const transitionTo = useCallback((nextStep: typeof step) => {
        setTransitioning(true);
        setTimeout(() => {
            setStep(nextStep);
            setTransitioning(false);
        }, 600);
    }, []);

    const handleToggleMute = () => {
        const muted = getSound().toggleMute();
        setIsMuted(muted);
    };

    const handleEnterMainMenu = () => {
        // Save player data to localStorage for use in main app
        try {
            const playerData = { name: playerName, gender, age };
            localStorage.setItem("safari-ceria-player", JSON.stringify(playerData));
        } catch (e) { }

        getSound().stopBGM();
        setTransitioning(true);
        setTimeout(() => {
            // Navigate to main page - adjust this path as needed
            router.push("/");
        }, 800);
    };

    if (!mounted) {
        return (
            <main className="min-h-screen bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center">
                <motion.div
                    animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-8xl"
                >
                    🎓
                </motion.div>
            </main>
        );
    }

    const bgVariant = step === "splash" ? "splash" : step === "name" ? "name" : step === "profile" ? "profile" : "welcome";

    return (
        <main className="h-screen w-screen overflow-hidden relative select-none">
            {/* Animated Background */}
            <AnimatedBG variant={bgVariant} />

            {/* Mute Button */}
            <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                onClick={handleToggleMute}
                className="fixed top-4 right-4 z-50 bg-white/20 backdrop-blur-lg p-3 rounded-full border border-white/30 text-white hover:bg-white/30 transition-colors shadow-lg"
                title={isMuted ? "Nyalakan Suara" : "Matikan Suara"}
            >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </motion.button>

            {/* Transition overlay */}
            <AnimatePresence>
                {transitioning && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="absolute inset-0 bg-black/60 z-40 flex items-center justify-center"
                    >
                        <motion.div
                            animate={{ rotate: 360, scale: [1, 1.3, 1] }}
                            transition={{ duration: 1, repeat: Infinity }}
                            className="text-6xl"
                        >
                            ✨
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Steps */}
            <AnimatePresence mode="wait">
                {step === "splash" && (
                    <SplashScreen
                        key="splash"
                        onNext={() => transitionTo("name")}
                    />
                )}
                {step === "name" && (
                    <NameInputScreen
                        key="name"
                        onNext={(name) => {
                            setPlayerName(name);
                            transitionTo("profile");
                        }}
                    />
                )}
                {step === "profile" && (
                    <ProfileScreen
                        key="profile"
                        playerName={playerName}
                        onNext={(g, a) => {
                            setGender(g);
                            setAge(a);
                            transitionTo("welcome");
                        }}
                    />
                )}
                {step === "welcome" && (
                    <WelcomeScreen
                        key="welcome"
                        playerName={playerName}
                        gender={gender}
                        age={age}
                        onEnter={handleEnterMainMenu}
                    />
                )}
            </AnimatePresence>

            {/* Step indicators */}
            <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
                {(["splash", "name", "profile", "welcome"] as const).map((s, i) => (
                    <motion.div
                        key={s}
                        className={`rounded-full transition-all duration-300 ${step === s
                                ? "w-8 h-3 bg-white shadow-lg"
                                : (["splash", "name", "profile", "welcome"].indexOf(step) > i)
                                    ? "w-3 h-3 bg-white/60"
                                    : "w-3 h-3 bg-white/20"
                            }`}
                        animate={step === s ? { scale: [1, 1.1, 1] } : {}}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                    />
                ))}
            </div>
        </main>
    );
}
