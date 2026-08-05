import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLibraryStore } from '../store/useLibraryStore';
import { BookOpen, X, MapPin, Tag, Bookmark, Share2 } from 'lucide-react';
import { toast } from 'sonner';

export const BookModal: React.FC = () => {
  const { activeBook, setActiveBook } = useLibraryStore();

  if (!activeBook) return null;

  const handleBookmark = () => {
    toast.success(`Bookmarked "${activeBook.title}"`, {
      description: 'Saved to your library reading session log.',
    });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-xl font-sans">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative max-w-2xl w-full bg-[#0a0502] border border-[#d4af37]/40 rounded-2xl shadow-[0_0_50px_rgba(255,78,0,0.2)] overflow-hidden flex flex-col max-h-[85vh]"
        >
          {/* Header Banner */}
          <div
            className="p-6 border-b border-white/10 relative flex items-start justify-between"
            style={{
              background: `linear-gradient(135deg, ${activeBook.coverColor}40 0%, #0a0502 100%)`,
            }}
          >
            <div className="flex items-start gap-4">
              <div
                className="w-12 h-16 rounded-md shadow-lg border border-[#d4af37]/50 shrink-0 flex items-center justify-center text-amber-100 font-serif font-bold text-lg"
                style={{ backgroundColor: activeBook.coverColor }}
              >
                {activeBook.title.charAt(0)}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] uppercase font-mono tracking-wider font-bold px-2 py-0.5 rounded bg-[#ff4e00]/20 text-[#ff4e00] border border-[#ff4e00]/40 flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    {activeBook.category}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/60 text-[#d4af37] border border-[#d4af37]/30 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#ff4e00]" />
                    Floor 0{activeBook.floor} • {activeBook.wing}
                  </span>
                </div>

                <h2 className="text-xl font-serif font-bold text-amber-100 leading-tight">
                  {activeBook.title}
                </h2>
                <p className="text-xs text-[#d4af37]/80 font-mono">By {activeBook.author}</p>
              </div>
            </div>

            <button
              onClick={() => setActiveBook(null)}
              className="p-2 rounded-xl bg-black/60 hover:bg-black/90 text-slate-300 hover:text-amber-200 border border-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Book Summary Card */}
          <div className="p-4 bg-gradient-to-r from-[#3a1510]/60 to-black/60 border-b border-white/10 text-xs text-amber-100/90 leading-relaxed italic flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-[#ff4e00] shrink-0" />
            <p>"{activeBook.summary}"</p>
          </div>

          {/* Chapter Content Body */}
          <div className="p-6 overflow-y-auto space-y-4 text-amber-100/90 text-sm leading-relaxed font-serif bg-black/60 select-text">
            {activeBook.content.split('\n\n').map((paragraph, index) => (
              <p key={index} className="text-justify text-amber-100/90">
                {paragraph}
              </p>
            ))}
          </div>

          {/* Footer Controls */}
          <div className="p-4 border-t border-white/10 bg-[#0a0502] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <button
                onClick={handleBookmark}
                className="px-3.5 py-2 rounded-xl bg-black/60 hover:bg-black/90 border border-[#d4af37]/40 text-[#d4af37] font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Bookmark className="w-4 h-4 text-[#ff4e00]" />
                Bookmark
              </button>

              <button
                onClick={() => {
                  toast.success('Link copied to clipboard!');
                }}
                className="px-3.5 py-2 rounded-xl bg-black/60 hover:bg-black/90 text-white/80 border border-white/10 font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                Share
              </button>
            </div>

            <button
              onClick={() => setActiveBook(null)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#ff4e00] text-black font-bold shadow-[0_0_15px_rgba(255,78,0,0.3)] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            >
              Close & Walk (E)
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
