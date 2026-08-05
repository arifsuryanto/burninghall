import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLibraryStore } from '../store/useLibraryStore';
import { BookOpen, X, MapPin, Tag, ArrowRight } from 'lucide-react';

export const ShelfModal: React.FC = () => {
    const { activeShelf, setActiveShelf, setActiveBook } = useLibraryStore();

    if (!activeShelf) return null;

    const handleSelectBook = (book: any) => {
        setActiveBook(book);
        setActiveShelf(null); // Close the shelf selector modal when opening the book modal
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-xl font-sans">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 15 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 15 }}
                    className="relative max-w-2xl w-full bg-[#0a0502] border border-[#d4af37]/45 rounded-2xl shadow-[0_0_50px_rgba(255,78,0,0.25)] overflow-hidden flex flex-col max-h-[80vh]"
                >
                    {/* Header Banner */}
                    <div className="p-6 border-b border-white/10 bg-gradient-to-r from-amber-950/20 to-black/60 flex items-start justify-between">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] uppercase font-mono tracking-wider font-bold px-2 py-0.5 rounded bg-amber-500/20 text-[#d4af37] border border-[#d4af37]/40 flex items-center gap-1">
                                    <Tag className="w-3 h-3" />
                                    {activeShelf.category} Collection
                                </span>
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/60 text-slate-400 border border-white/10 flex items-center gap-1">
                                    <MapPin className="w-3 h-3 text-[#ff4e00]" />
                                    Floor 0{activeShelf.floor} • {activeShelf.wing}
                                </span>
                            </div>
                            <h2 className="text-xl font-serif font-bold text-amber-100 leading-tight mt-1.5">
                                {activeShelf.title}
                            </h2>
                            <p className="text-xs text-slate-400 font-mono">
                                {activeShelf.books.length} records archived on this stack
                            </p>
                        </div>

                        <button
                            onClick={() => setActiveShelf(null)}
                            className="p-2 rounded-xl bg-black/60 hover:bg-black/90 text-slate-300 hover:text-amber-200 border border-white/10 transition-colors cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Book Catalog List */}
                    <div className="p-6 overflow-y-auto space-y-4 bg-black/40 flex-1">
                        {activeShelf.books.length === 0 ? (
                            <div className="text-center py-12 text-slate-500">
                                <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30 text-[#d4af37]" />
                                <p className="text-sm">No codex files cataloged on this shelf yet.</p>
                                <p className="text-xs text-slate-600 mt-1">Use the Learn Portal to synthesize history and write it here!</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-3">
                                {activeShelf.books.map((book) => (
                                    <div
                                        key={book.id}
                                        onClick={() => handleSelectBook(book)}
                                        className="p-4 rounded-xl border border-white/5 bg-[#0f0a07] hover:bg-[#1a110a] hover:border-[#d4af37]/30 transition-all flex items-start gap-4 cursor-pointer group"
                                    >
                                        {/* Visual Book Cover Column */}
                                        <div
                                            className="w-11 h-15 rounded shadow-md border border-[#d4af37]/30 shrink-0 flex items-center justify-center text-amber-100 font-serif font-bold text-base transition-transform group-hover:scale-105"
                                            style={{ backgroundColor: book.coverColor }}
                                        >
                                            {book.title.charAt(0)}
                                        </div>

                                        {/* Book Metadata & Summary */}
                                        <div className="space-y-1 flex-1 min-w-0">
                                            <div className="flex justify-between items-start gap-2">
                                                <h3 className="text-sm font-serif font-bold text-amber-100/90 group-hover:text-white truncate">
                                                    {book.title}
                                                </h3>
                                                <span className="text-[9px] font-mono text-slate-500 shrink-0 mt-0.5">
                                                    By {book.author}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-400 line-clamp-2 italic leading-relaxed">
                                                {book.summary}
                                            </p>
                                        </div>

                                        {/* Action Arrow */}
                                        <div className="self-center p-1.5 rounded-lg border border-white/5 bg-black/40 text-slate-400 group-hover:text-[#d4af37] group-hover:border-[#d4af37]/20 transition-all shrink-0">
                                            <ArrowRight className="w-3.5 h-3.5" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer controls */}
                    <div className="p-4 border-t border-white/10 bg-[#0a0502] flex justify-end">
                        <button
                            onClick={() => setActiveShelf(null)}
                            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-900/60 to-black text-[#d4af37] border border-[#d4af37]/30 font-bold transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                        >
                            Resume Walking
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};
