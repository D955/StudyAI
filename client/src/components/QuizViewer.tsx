import { useState } from "react";
import { CheckCircle2, XCircle, AlertCircle, ArrowRight, RefreshCcw } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface Question {
  question: string;
  options: string[];
  correctIndex: number;
}

interface QuizViewerProps {
  questions: Question[];
}

export function QuizViewer({ questions }: QuizViewerProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const handleOptionClick = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);
    if (index === questions[currentQuestion].correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setCompleted(true);
    }
  };

  const handleReset = () => {
    setCurrentQuestion(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setCompleted(false);
  };

  if (!questions.length) return <div className="p-8 text-center text-muted-foreground">Geen vragen beschikbaar.</div>;

  if (completed) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center space-y-6 max-w-lg mx-auto bg-white rounded-3xl border border-border shadow-xl p-8">
        <div className="w-24 h-24 rounded-full bg-secondary flex items-center justify-center mb-4">
           {percentage >= 70 ? (
             <CheckCircle2 className="w-12 h-12 text-green-600" />
           ) : (
             <AlertCircle className="w-12 h-12 text-accent" />
           )}
        </div>
        <div>
          <h3 className="text-3xl font-serif font-bold text-foreground mb-2">Quiz Voltooid!</h3>
          <p className="text-muted-foreground">Je hebt <span className="font-bold text-foreground">{score}</span> van de <span className="font-bold text-foreground">{questions.length}</span> vragen goed beantwoord.</p>
        </div>
        
        <div className="w-full bg-secondary h-4 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={cn("h-full", percentage >= 70 ? "bg-green-500" : "bg-accent")}
          />
        </div>
        <p className="text-lg font-bold">{percentage}% Score</p>
        
        <Button onClick={handleReset} size="lg" className="mt-8">
          <RefreshCcw className="w-5 h-5 mr-2" />
          Opnieuw Proberen
        </Button>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Progress Bar */}
      <div className="flex items-center gap-4">
        <span className="text-sm font-bold text-primary">Vraag {currentQuestion + 1}/{questions.length}</span>
        <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-primary"
            initial={{ width: `${((currentQuestion) / questions.length) * 100}%` }}
            animate={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-2xl p-8 border border-border shadow-sm">
        <h3 className="text-xl font-serif font-bold text-foreground mb-8">
          {question.question}
        </h3>

        <div className="space-y-3">
          {question.options.map((option, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrect = idx === question.correctIndex;
            const showCorrectness = isAnswered;

            let variantClass = "border-border hover:border-primary/50 hover:bg-secondary/50";
            if (showCorrectness) {
              if (isCorrect) variantClass = "border-green-500 bg-green-50 text-green-900";
              else if (isSelected) variantClass = "border-red-500 bg-red-50 text-red-900";
              else variantClass = "opacity-50";
            } else if (isSelected) {
              variantClass = "border-primary bg-primary/5 ring-1 ring-primary";
            }

            return (
              <button
                key={idx}
                onClick={() => handleOptionClick(idx)}
                disabled={isAnswered}
                className={cn(
                  "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center gap-4 font-medium",
                  variantClass
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full border-2 flex items-center justify-center shrink-0 text-sm font-bold",
                  showCorrectness && isCorrect ? "border-green-600 bg-green-200 text-green-800" : "border-muted-foreground/30 text-muted-foreground"
                )}>
                  {String.fromCharCode(65 + idx)}
                </div>
                {option}
                {showCorrectness && isCorrect && <CheckCircle2 className="w-5 h-5 text-green-600 ml-auto" />}
                {showCorrectness && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-600 ml-auto" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end h-12">
        {isAnswered && (
          <Button onClick={handleNext} className="animate-in fade-in slide-in-from-left-4" size="lg">
            {currentQuestion < questions.length - 1 ? "Volgende Vraag" : "Resultaten Bekijken"}
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        )}
      </div>
    </div>
  );
}
