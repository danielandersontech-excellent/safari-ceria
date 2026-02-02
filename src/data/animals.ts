// src/data/animals.ts

export interface Animal {
    id: string;
    name: string;
    emoji: string;
    bgColor: string;
    soundUrl: string;
    funFact: string;
}

export const animals: Animal[] = [
    {
        id: "lion",
        name: "Singa",
        emoji: "🦁",
        bgColor: "bg-amber-200",
        soundUrl: "/sounds/lion.mp3",
        funFact: "Singa adalah raja hutan dan bisa tidur hingga 20 jam sehari!"
    },
    {
        id: "elephant",
        name: "Gajah",
        emoji: "🐘",
        bgColor: "bg-slate-200",
        soundUrl: "/sounds/elephant.mp3",
        funFact: "Gajah memiliki ingatan yang sangat kuat!"
    },
    {
        id: "giraffe",
        name: "Jerapah",
        emoji: "🦒",
        bgColor: "bg-yellow-200",
        soundUrl: "/sounds/giraffe.mp3",
        funFact: "Jerapah adalah hewan tertinggi di dunia!"
    },
    {
        id: "monkey",
        name: "Monyet",
        emoji: "🐵",
        bgColor: "bg-orange-200",
        soundUrl: "/sounds/monkey.mp3",
        funFact: "Monyet sangat pintar dan bisa menggunakan alat!"
    },
    {
        id: "tiger",
        name: "Harimau",
        emoji: "🐯",
        bgColor: "bg-orange-300",
        soundUrl: "/sounds/tiger.mp3",
        funFact: "Harimau memiliki corak belang yang unik seperti sidik jari!"
    },
    {
        id: "cat",
        name: "Kucing",
        emoji: "🐱",
        bgColor: "bg-pink-200",
        soundUrl: "/sounds/cat.mp3",
        funFact: "Kucing bisa tidur 16 jam sehari!"
    },
    {
        id: "dog",
        name: "Anjing",
        emoji: "🐶",
        bgColor: "bg-amber-100",
        soundUrl: "/sounds/dog.mp3",
        funFact: "Anjing adalah sahabat terbaik manusia!"
    },
    {
        id: "rabbit",
        name: "Kelinci",
        emoji: "🐰",
        bgColor: "bg-rose-100",
        soundUrl: "/sounds/rabbit.mp3",
        funFact: "Kelinci bisa melompat sangat tinggi!"
    },
    {
        id: "panda",
        name: "Panda",
        emoji: "🐼",
        bgColor: "bg-emerald-100",
        soundUrl: "/sounds/panda.mp3",
        funFact: "Panda makan bambu hampir 12 jam sehari!"
    },
    {
        id: "koala",
        name: "Koala",
        emoji: "🐨",
        bgColor: "bg-gray-200",
        soundUrl: "/sounds/koala.mp3",
        funFact: "Koala tidur hingga 22 jam sehari!"
    },
    {
        id: "chicken",
        name: "Ayam",
        emoji: "🐔",
        bgColor: "bg-red-100",
        soundUrl: "/sounds/chicken.mp3",
        funFact: "Ayam bisa mengingat lebih dari 100 wajah!"
    },
    {
        id: "cow",
        name: "Sapi",
        emoji: "🐮",
        bgColor: "bg-green-100",
        soundUrl: "/sounds/cow.mp3",
        funFact: "Sapi punya sahabat terbaik seperti manusia!"
    },
];

// Data buah untuk modul berhitung
export interface Fruit {
    id: string;
    name: string;
    emoji: string;
    color: string;
}

export const fruits: Fruit[] = [
    { id: "apple", name: "Apel", emoji: "🍎", color: "bg-red-400" },
    { id: "orange", name: "Jeruk", emoji: "🍊", color: "bg-orange-400" },
    { id: "banana", name: "Pisang", emoji: "🍌", color: "bg-yellow-400" },
    { id: "grape", name: "Anggur", emoji: "🍇", color: "bg-purple-400" },
    { id: "strawberry", name: "Stroberi", emoji: "🍓", color: "bg-pink-400" },
    { id: "watermelon", name: "Semangka", emoji: "🍉", color: "bg-green-400" },
];

// Data stiker untuk reward shop
export interface Sticker {
    id: string;
    name: string;
    emoji: string;
    price: number;
    category: string;
}

export const stickers: Sticker[] = [
    { id: "star", name: "Bintang Emas", emoji: "⭐", price: 5, category: "basic" },
    { id: "heart", name: "Hati Merah", emoji: "❤️", price: 5, category: "basic" },
    { id: "rainbow", name: "Pelangi", emoji: "🌈", price: 10, category: "special" },
    { id: "unicorn", name: "Unicorn", emoji: "🦄", price: 15, category: "special" },
    { id: "rocket", name: "Roket", emoji: "🚀", price: 20, category: "premium" },
    { id: "crown", name: "Mahkota", emoji: "👑", price: 25, category: "premium" },
    { id: "diamond", name: "Berlian", emoji: "💎", price: 30, category: "premium" },
    { id: "trophy", name: "Piala", emoji: "🏆", price: 50, category: "legendary" },
];
