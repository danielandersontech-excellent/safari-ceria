"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Plus, Equal, ArrowRight } from "lucide-react";

interface Question {
    type: "count" | "add";
    items: { emoji: string; name: string; count: number }[];
    targetCount: number;
}

interface MathQuestionProps {
    question: Question;
    userAnswer: number | null;
    isCorrect: boolean | null;
    maxAnswer: number;
    onAnswer: (num: number) => void;
    onNext: () => void;
}

export default function MathQuestion({
    question,
    userAnswer,
    isCorrect,
    maxAnswer,
    onAnswer,
    onNext
}: MathQuestionProps) {
    return (
        <div className="flex flex-col h-full">
            {/* Visual Question Display */}
            <div className="flex flex-col items-center justify-center gap-4 mb-6 flex-1">
                <div className="flex flex-wrap items-center justify-center gap-4 p-4 md:p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border-4 border-dashed border-green-200 w-full min-h-[120px]">
                    {question.items.map((item, groupIdx) => (
                        <div key={groupIdx} className="flex items-center gap-3">
                            <div className="flex flex-wrap justify-center gap-1 max-w-[200px]">
                                {Array.from({ length: item.count }).map((_, i) => (
                                    <motion.span
                                        key={i}
                                        initial={{ scale: 0, rotate: -45 }}
                                        animate={{ scale: 1, rotate: 0 }}
                                        transition={{ delay: i * 0.08 }}
                                        className="text-3xl md:text-4xl"
                                    >
                                        {item.emoji}
                                    </motion.span>
                                ))}
                            </div>
                            {groupIdx < question.items.length - 1 && (
                                <Plus className="w-6 h-6 md:w-8 md:h-8 text-green-600 stroke-[3px]" />
                            )}
                        </div>
                    ))}

                    <Equal className="w-6 h-6 md:w-8 md:h-8 text-green-600 stroke-[3px]" />

                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className={`w-14 h-14 md:w-16 md:h-16 rounded-xl border-4 border-dashed flex items-center justify-center text-2xl md:text-3xl font-black
                            ${isCorrect === true ? 'bg-green-100 border-green-400 text-green-600' : ''}
                            ${isCorrect === false ? 'bg-red-100 border-red-400 text-red-600' : 'bg-gray-50 border-gray-300 text-gray-400'}`}
                    >
                        {userAnswer ?? "?"}
                    </motion.div>
                </div>

                <p className="text-base md:text-xl font-bold text-gray-700 text-center">
                    {question.type === "count"
                        ? `Berapa jumlah ${question.items[0].name} di atas?`
                        : `${question.items[0].count} ${question.items[0].name} + ${question.items[1].count} ${question.items[1].name} = ?`
                    }
                </p>
            </div>

            {/* Answer Buttons */}
            <div className="grid grid-cols-5 md:grid-cols-10 gap-2 mb-4">
                {Array.from({ length: maxAnswer }).map((_, i) => (
                    <motion.button
                        key={i + 1}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => onAnswer(i + 1)}
                        disabled={isCorrect !== null}
                        className={`
                            h-10 md:h-12 rounded-xl text-base md:text-lg font-black shadow border-4 transition-all
                            ${userAnswer === i + 1
                                ? (isCorrect ? "bg-green-500 border-green-300 text-white" : "bg-red-500 border-red-300 text-white")
                                : "bg-white border-gray-100 text-gray-700 hover:border-green-400"
                            }
                            ${isCorrect !== null && userAnswer !== i + 1 ? "opacity-50" : ""}
                            ${isCorrect !== null && i + 1 === question.targetCount && userAnswer !== i + 1 ? "opacity-100 bg-green-200 border-green-400" : ""}
                        `}
                    >
                        {i + 1}
                    </motion.button>
                ))}
            </div>

            {/* Feedback & Next Button */}
            <AnimatePresence>
                {isCorrect !== null && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center"
                    >
                        {isCorrect ? (
                            <div className="space-y-3">
                                <p className="text-xl md:text-2xl font-black text-green-600">🌟 LUAR BIASA! 🌟</p>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={onNext}
                                    className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-2 rounded-full text-lg font-bold shadow-xl flex items-center gap-2 mx-auto"
                                >
                                    Soal Lanjut <ArrowRight className="w-5 h-5" />
                                </motion.button>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <p className="text-lg font-black text-red-500">Jawaban benar: {question.targetCount} 💪</p>
                                <button
                                    onClick={onNext}
                                    className="bg-blue-500 text-white px-6 py-2 rounded-full font-bold"
                                >
                                    Soal Baru
                                </button>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
