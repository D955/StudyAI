import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { Button } from "./ui/button";

interface Flashcard {
  front: string;
  back: string;
}

interface FlashcardViewerProps {
  cards: Flashcard[];
}

export function FlashcardViewer({ cards }: FlashcardViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  const handleReset = () => {
    setIsFlipped(false);
    setCurrentIndex(0);
  };

  if (!cards.length) return <div className="text-center py-10 text-muted-foreground">Geen flitskaarten beschikbaar.</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="relative h-80 perspective-1000">
        <motion.div
          className="w-full h-full relative preserve-3d cursor-pointer"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
          onClick={() => setIsFlipped(!isFlipped)}
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Front */}
          <div className="absolute inset-0 bg-white rounded-2xl shadow-xl border-2 border-primary/5 flex items-center justify-center p-8 backface-hidden">
            <div className="text-center">
              <span className="text-xs font-bold text-primary/50 uppercase tracking-widest mb-4 block">Vraag</span>
              <h3 className="text-2xl font-serif font-medium text-foreground leading-relaxed">
                {cards[currentIndex].front}
              </h3>
            </div>
          </div>

          {/* Back */}
          <div 
            className="absolute inset-0 bg-primary/5 rounded-2xl shadow-xl border-2 border-primary flex items-center justify-center p-8 backface-hidden"
            style={{ transform: "rotateY(180deg)" }}
          >
            <div className="text-center">
              <span className="text-xs font-bold text-primary uppercase tracking-widest mb-4 block">Antwoord</span>
              <p className="text-xl text-foreground/80 leading-relaxed font-medium">
                {cards[currentIndex].back}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm font-medium text-muted-foreground">
          Kaart {currentIndex + 1} van {cards.length}
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={handlePrev}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button variant="outline" size="icon" onClick={handleReset}>
             <RotateCcw className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={handleNext}>
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>
      
      <p className="text-center text-xs text-muted-foreground animate-pulse">
        Klik op de kaart om te draaien
      </p>
    </div>
  );
}
