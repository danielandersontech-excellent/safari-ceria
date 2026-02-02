// src/hooks/usePlayerData.ts
// Hook untuk mengakses data pemain dari Opening Page
"use client";

import { useState, useEffect } from "react";

interface PlayerData {
    name: string;
    gender: "boy" | "girl" | "";
    age: number;
}

const DEFAULT_PLAYER: PlayerData = {
    name: "",
    gender: "",
    age: 0,
};

export function usePlayerData() {
    const [player, setPlayer] = useState<PlayerData>(DEFAULT_PLAYER);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        try {
            const stored = localStorage.getItem("safari-ceria-player");
            if (stored) {
                const parsed = JSON.parse(stored);
                setPlayer({
                    name: parsed.name || "",
                    gender: parsed.gender || "",
                    age: parsed.age || 0,
                });
            }
        } catch (e) {
            console.warn("Gagal membaca data pemain:", e);
        }
        setLoaded(true);
    }, []);

    const updatePlayer = (data: Partial<PlayerData>) => {
        const updated = { ...player, ...data };
        setPlayer(updated);
        try {
            localStorage.setItem("safari-ceria-player", JSON.stringify(updated));
        } catch (e) {}
    };

    const clearPlayer = () => {
        setPlayer(DEFAULT_PLAYER);
        try {
            localStorage.removeItem("safari-ceria-player");
        } catch (e) {}
    };

    const avatarEmoji = player.gender === "boy" ? "👦" : player.gender === "girl" ? "👧" : "🧒";

    return {
        player,
        loaded,
        avatarEmoji,
        updatePlayer,
        clearPlayer,
        hasProfile: player.name.length > 0,
    };
}
