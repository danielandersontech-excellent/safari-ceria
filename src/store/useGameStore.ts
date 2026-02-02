// src/store/useGameStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ------------------------------------------------------------------
// TIPE DATA (Types)
// Mendefinisikan bentuk data yang akan disimpan di "otak" aplikasi.
// ------------------------------------------------------------------
interface GameState {
    // 1. DATA (State)
    stars: number;                  // Jumlah bintang pemain
    unlockedLevels: string[];       // Daftar ID level yang sudah terbuka
    collectedStickers: string[];    // Daftar ID stiker yang sudah dibeli
    completedLessons: string[];     // Daftar ID video yang sudah ditonton
    soundEnabled: boolean;          // Status suara aktif/nonaktif
    musicEnabled: boolean;          // Status musik aktif/nonaktif

    // 2. AKSI (Actions)
    addStar: (amount?: number) => void;
    removeStar: (amount: number) => void;
    unlockLevel: (levelId: string) => void;
    collectSticker: (stickerId: string) => void;
    completeLesson: (lessonId: string) => void;
    toggleSound: () => void;
    toggleMusic: () => void;
    resetGame: () => void;
}

// Data awal saat game baru dimulai pertama kali
const initialState = {
    stars: 10,
    unlockedLevels: ['hewan', 'berhitung', 'puzzle', 'reward', 'video'],
    collectedStickers: [],
    completedLessons: [],
    soundEnabled: true,
    musicEnabled: true,
};

// ------------------------------------------------------------------
// STORE (Penyimpanan Utama)
// ------------------------------------------------------------------
export const useGameStore = create<GameState>()(
    persist(
        (set) => ({
            ...initialState,

            addStar: (amount = 1) =>
                set((state) => ({ stars: state.stars + amount })),

            removeStar: (amount) =>
                set((state) => ({ stars: Math.max(0, state.stars - amount) })),

            unlockLevel: (levelId) =>
                set((state) => ({
                    unlockedLevels: state.unlockedLevels.includes(levelId)
                        ? state.unlockedLevels
                        : [...state.unlockedLevels, levelId],
                })),

            collectSticker: (stickerId) =>
                set((state) => ({
                    collectedStickers: state.collectedStickers.includes(stickerId)
                        ? state.collectedStickers
                        : [...state.collectedStickers, stickerId],
                })),

            completeLesson: (lessonId) =>
                set((state) => ({
                    completedLessons: state.completedLessons.includes(lessonId)
                        ? state.completedLessons
                        : [...state.completedLessons, lessonId],
                })),

            toggleSound: () =>
                set((state) => ({ soundEnabled: !state.soundEnabled })),

            toggleMusic: () =>
                set((state) => ({ musicEnabled: !state.musicEnabled })),

            resetGame: () => set(initialState),
        }),
        {
            name: 'safari-ceria-game',
        }
    )
);
