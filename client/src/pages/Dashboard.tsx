import { useUserBooks } from "@/hooks/use-user-books";
import { BookCard } from "@/components/BookCard";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Plus, BookOpen } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: books, isLoading } = useUserBooks();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="min-h-screen bg-background lg:pl-72">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <header className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground">Mijn Boekenplank</h1>
            <p className="text-muted-foreground mt-2">Ga verder waar je gebleven was.</p>
          </div>
          <Link href="/library">
            <Button className="shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" />
              Nieuw boek toevoegen
            </Button>
          </Link>
        </header>

        {books && books.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {books.map((book) => (
              <div key={book.id} className="h-full">
                <BookCard book={book} isAdded={true} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-secondary/30 rounded-3xl border border-dashed border-border">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm text-primary">
              <BookOpen className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-2">Nog geen boeken toegevoegd</h3>
            <p className="text-muted-foreground max-w-md mx-auto mb-8">
              Start met studeren door je schoolboeken toe te voegen aan je persoonlijke dashboard.
            </p>
            <Link href="/library">
              <Button size="lg">Naar de Bibliotheek</Button>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-background lg:pl-72">
      <Navigation />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="h-10 w-48 bg-muted rounded-lg mb-10 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-card rounded-2xl h-80 p-6 border border-border shadow-sm">
               <Skeleton className="h-40 w-full mb-4 rounded-xl" />
               <Skeleton className="h-6 w-3/4 mb-2" />
               <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
