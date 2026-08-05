import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLibraryStore } from '../store/useLibraryStore';
import { X, Sparkles, BookOpen, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

interface LearnModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const LOADING_STATUSES = [
    'Querying Archivist Core...',
    'Scanning historical annals...',
    'Compiling cosmic calculations...',
    'Translating into dialectics...',
    'Structuring chapters...',
    'Engraving golden cover leaves...',
    'Cataloging to respective wing...',
];

export const LearnModal: React.FC<LearnModalProps> = ({ isOpen, onClose }) => {
    const { addBook } = useLibraryStore();
    const [topic, setTopic] = useState('');
    const [loading, setLoading] = useState(false);
    const [statusIdx, setStatusIdx] = useState(0);

    // Rotate loading text for rich feedback during AI synthesis
    useEffect(() => {
        let interval: any;
        if (loading) {
            interval = setInterval(() => {
                setStatusIdx((prev) => (prev + 1) % LOADING_STATUSES.length);
            }, 1600);
        } else {
            setStatusIdx(0);
        }
        return () => clearInterval(interval);
    }, [loading]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const cleanTopic = topic.trim();
        if (!cleanTopic) return;

        setLoading(true);
        try {
            const response = await fetch('/api/learn', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ topic: cleanTopic }),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Failed to synthesize knowledge');
            }

            // Add generated book to library store
            addBook(data);

            toast.success(`Codex Synthesized: "${data.title}"`, {
                description: `Added to ${data.category} shelf in the ${data.wing} wing (Floor ${data.floor}).`,
                duration: 5000,
                icon: '📚',
            });

            setTopic('');
            onClose();
        } catch (err: any) {
            console.error(err);
            toast.error('Synthesis Failed', {
                description: err.message || 'The Archivist could not retrieve the records. Check connection and try again.',
                duration: 6000,
                icon: <AlertTriangle className="w-4 h-4 text-red-400" />,
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-xl font-sans">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 15 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 15 }}
                    className="relative max-w-md w-full bg-[#0a0502] border border-[#d4af37]/45 rounded-2xl shadow-[0_0_50px_rgba(255,78,0,0.25)] overflow-hidden flex flex-col"
                >
                    {/* Header */}
                    <div className="p-6 border-b border-white/10 bg-gradient-to-r from-amber-950/20 to-black/60 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <Sparkles className="w-5 h-5 text-[#d4af37]" />
                            <h3 className="text-lg font-serif font-bold text-amber-100">
                                Cognitive Archive Core
                            </h3>
                        </div>

                        <button
                            onClick={onClose}
                            disabled={loading}
                            className="p-2 rounded-xl bg-black/60 hover:bg-black/90 text-slate-400 hover:text-amber-200 border border-white/10 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 space-y-5 bg-black/40">
                        {loading ? (
                            <div className="py-12 flex flex-col items-center justify-center text-center gap-4">
                                {/* Glow Spinner */}
                                <div className="relative w-16 h-16">
                                    <div className="absolute inset-0 border-4 border-amber-500/20 rounded-full" />
                                    <div className="absolute inset-0 border-4 border-t-amber-400 rounded-full animate-spin shadow-[0_0_15px_#f59e0b]" />
                                </div>

                                <div className="space-y-1">
                                    <p className="text-sm font-mono text-[#d4af37] font-semibold animate-pulse">
                                        {LOADING_STATUSES[statusIdx]}
                                    </p>
                                    <p className="text-[10px] text-slate-500 font-mono">
                                        Synthesizing codex for: "{topic}"
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label htmlFor="topic-input" className="text-xs font-mono font-bold tracking-wider text-[#d4af37] uppercase flex items-center gap-1.5">
                                        <BookOpen className="w-3.5 h-3.5" />
                                        Enter learning keyword or topic
                                    </label>

                                    <textarea
                                        id="topic-input"
                                        value={topic}
                                        onChange={(e) => setTopic(e.target.value)}
                                        placeholder="Type anything (e.g., 'Acoustic resonance in standard libraries', 'Tactical history of Rome', 'Deep neural architectures'...)"
                                        className="w-full h-32 px-4 py-3 bg-black/80 rounded-xl border border-white/10 focus:border-[#d4af37]/65 text-amber-100 text-sm font-serif placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-[#d4af37]/40 leading-relaxed resize-none shadow-inner"
                                        maxLength={150}
                                        required
                                    />
                                    <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                                        <span>Archivist translates concepts in real-time</span>
                                        <span>{topic.length}/150 max</span>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="w-1/3 py-3 bg-[#0f0a07] hover:bg-[#1a110a] text-slate-400 border border-white/10 rounded-xl font-mono text-xs font-medium cursor-pointer transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 py-3 bg-gradient-to-r from-[#d4af37] to-[#ff4e00] text-black font-bold rounded-xl text-xs shadow-[0_0_15px_rgba(255,78,0,0.25)] flex items-center justify-center gap-1.5 transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                                    >
                                        <Sparkles className="w-4 h-4 text-black fill-black" />
                                        <span>Synthesize Codex</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </form>

                    {/* Footer Info */}
                    <div className="px-6 py-3.5 border-t border-white/5 bg-[#0a0502]/80 text-[10px] font-mono text-slate-500 text-center leading-relaxed">
                        Synthesized codices are placed automatically on matching wing shelves and saved to library local storage.
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};
