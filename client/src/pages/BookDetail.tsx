import { useRoute, Link } from "wouter";
import { useBook, useChapters } from "@/hooks/use-books";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, Lock, ArrowRight, BookOpen } from "lucide-react";

export default function BookDetail() {
  const [match, params] = useRoute("/books/:id");
  const id = parseInt(params?.id || "0");
  const { data: book, isLoading: bookLoading } = useBook(id);
  const { data: chapters, isLoading: chaptersLoading } = useChapters(id);

  if (bookLoading || chaptersLoading) return <BookDetailSkeleton />;
  if (!book) return <div>Book not found</div>;

  return (
    <div className="min-h-screen bg-background lg:pl-72">
      <Navigation />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link href="/">
          <Button variant="ghost" className="mb-6 -ml-4 text-muted-foreground hover:text-foreground">
            <ChevronLeft className="w-4 h-4 mr-2" />
            Terug naar dashboard
          </Button>
        </Link>

        {/* Header */}
        <div className="flex flex-col md:flex-row gap-8 mb-12 items-start">
          {/* Cover */}
          <div className="w-full md:w-48 aspect-[3/4] bg-card rounded-lg shadow-xl border border-border flex items-center justify-center relative overflow-hidden shrink-0">
             {book.coverUrl ? (
               <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
             ) : (
               <div className="bg-gradient-to-br from-primary/5 to-primary/10 w-full h-full flex items-center justify-center p-4 text-center">
                 <BookOpen className="w-12 h-12 text-primary/30" />
               </div>
             )}
          </div>

          <div className="flex-1 space-y-4">
            <div>
              <span className="text-sm font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">{book.grade}</span>
              <h1 className="text-4xl font-serif font-bold text-foreground mt-4 leading-tight">{book.title}</h1>
            </div>
            <p className="text-lg text-muted-foreground">{book.description || `Hét standaard leerboek voor ${book.subject} in de bovenbouw.`}</p>
            
            <div className="flex gap-4 pt-4 text-sm text-muted-foreground border-t border-border">
              <div>
                <span className="block font-bold text-foreground">Vak</span>
                {book.subject}
              </div>
              <div>
                <span className="block font-bold text-foreground">Auteur</span>
                {book.author || "Diverse auteurs"}
              </div>
              <div>
                <span className="block font-bold text-foreground">Hoofdstukken</span>
                {chapters?.length || 0}
              </div>
            </div>
          </div>
        </div>

        {/* Chapters List */}
        <div className="space-y-4">
          <h2 className="text-2xl font-serif font-bold mb-6">Inhoudsopgave</h2>
          
          {chapters && chapters.length > 0 ? (
            <div className="grid gap-4">
              {chapters.map((chapter) => (
                <Link key={chapter.id} href={`/study/${chapter.id}`}>
                  <div className="group bg-card hover:bg-secondary/50 p-6 rounded-xl border border-border hover:border-primary/30 transition-all duration-200 cursor-pointer flex items-center justify-between shadow-sm hover:shadow-md">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-bold text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        {chapter.sequence}
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">{chapter.title}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-1">Klik om te starten met oefenen</p>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transform group-hover:translate-x-1 transition-all" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center bg-secondary/20 rounded-xl border border-dashed">
              <p className="text-muted-foreground">Geen hoofdstukken beschikbaar voor dit boek.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function BookDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background lg:pl-72">
      <Navigation />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex gap-8 mb-12">
          <Skeleton className="w-48 h-64 rounded-lg" />
          <div className="flex-1 space-y-4">
            <Skeleton className="h-8 w-24 rounded-full" />
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
        <div className="space-y-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
        </div>
      </main>
    </div>
  );
}
