import { type Book } from "@shared/schema";
import { Book as BookIcon, ChevronRight, Plus, Check } from "lucide-react";
import { Link } from "wouter";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

interface BookCardProps {
  book: Book;
  isAdded?: boolean;
  onAdd?: () => void;
  onRemove?: () => void;
  actionLoading?: boolean;
}

export function BookCard({ book, isAdded, onAdd, onRemove, actionLoading }: BookCardProps) {
  return (
    <div className="group relative bg-card rounded-2xl border border-border shadow-sm hover:shadow-xl hover:border-primary/20 transition-all duration-300 flex flex-col h-full overflow-hidden">
      {/* Cover / Header */}
      <div className="h-40 bg-secondary/50 p-6 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-secondary to-transparent opacity-50" />
        
        {/* Placeholder decorative elements */}
        <div className="absolute -right-6 -top-6 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />
        
        {book.coverUrl ? (
          <img src={book.coverUrl} alt={book.title} className="h-32 w-24 object-cover shadow-lg rounded-md transform group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="h-32 w-24 bg-white rounded-md shadow-lg flex items-center justify-center flex-col gap-2 p-2 text-center border border-border/50 transform group-hover:-translate-y-1 transition-transform duration-300">
             <BookIcon className="w-8 h-8 text-primary/40" />
             <span className="text-[0.6rem] font-bold text-primary/60 uppercase tracking-wider leading-tight">{book.subject}</span>
          </div>
        )}

        <div className="absolute bottom-3 left-3">
          <span className="px-2 py-1 rounded-md bg-background/80 backdrop-blur-sm text-xs font-bold text-foreground border border-border/50 shadow-sm">
            {book.grade}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-serif font-bold text-lg text-foreground line-clamp-2 leading-tight group-hover:text-primary transition-colors">
          {book.title}
        </h3>
        <p className="text-sm text-muted-foreground mt-2 mb-4 line-clamp-2 flex-1">
          {book.author || "Onbekende auteur"} • {book.subject}
        </p>

        {/* Actions */}
        <div className="mt-auto pt-4 flex gap-2 border-t border-border/50">
          {onAdd && (
            <Button
              variant={isAdded ? "secondary" : "default"}
              size="sm"
              className={cn(
                "flex-1 font-semibold",
                isAdded && "bg-green-100 text-green-700 hover:bg-green-200"
              )}
              onClick={(e) => {
                e.preventDefault();
                isAdded ? onRemove?.() : onAdd();
              }}
              disabled={actionLoading}
            >
              {actionLoading ? (
                <span className="animate-pulse">Bezig...</span>
              ) : isAdded ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Toegevoegd
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" />
                  Toevoegen
                </>
              )}
            </Button>
          )}

          {isAdded && !onAdd && (
             <Link href={`/books/${book.id}`} className="w-full">
               <Button className="w-full group/btn">
                 Studeren
                 <ChevronRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
               </Button>
             </Link>
          )}
        </div>
      </div>
    </div>
  );
}
