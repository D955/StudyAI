import { useState } from "react";
import { useBooks } from "@/hooks/use-books";
import { useUserBooks, useAddUserBook } from "@/hooks/use-user-books";
import { Navigation } from "@/components/Navigation";
import { BookCard } from "@/components/BookCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Library() {
  const [grade, setGrade] = useState<string>("all");
  const [subject, setSubject] = useState<string>("all");
  const [search, setSearch] = useState("");

  const filters = {
    grade: grade !== "all" ? grade : undefined,
    subject: subject !== "all" ? subject : undefined,
  };

  const { data: allBooks, isLoading: booksLoading } = useBooks(filters);
  const { data: userBooks, isLoading: userBooksLoading } = useUserBooks();
  const addBookMutation = useAddUserBook();

  // Basic client-side search filtering combined with server-side filters
  const filteredBooks = allBooks?.filter(book => 
    book.title.toLowerCase().includes(search.toLowerCase()) || 
    book.subject.toLowerCase().includes(search.toLowerCase())
  );

  const isBookAdded = (id: number) => userBooks?.some(ub => ub.id === id);

  return (
    <div className="min-h-screen bg-background lg:pl-72">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-10">
          <h1 className="text-3xl font-serif font-bold text-foreground mb-2">Bibliotheek</h1>
          <p className="text-muted-foreground">Ontdek studieboeken voor VWO 4, 5 en 6.</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8 bg-card p-4 rounded-2xl border border-border shadow-sm">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Zoek op titel of vak..." 
              className="pl-10 bg-background" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-4">
            <Select value={grade} onValueChange={setGrade}>
              <SelectTrigger className="w-[140px] bg-background">
                <SelectValue placeholder="Leerjaar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle jaren</SelectItem>
                <SelectItem value="VWO 4">VWO 4</SelectItem>
                <SelectItem value="VWO 5">VWO 5</SelectItem>
                <SelectItem value="VWO 6">VWO 6</SelectItem>
              </SelectContent>
            </Select>

            <Select value={subject} onValueChange={setSubject}>
              <SelectTrigger className="w-[180px] bg-background">
                <SelectValue placeholder="Vakgebied" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle vakken</SelectItem>
                <SelectItem value="Wiskunde B">Wiskunde B</SelectItem>
                <SelectItem value="Wiskunde A">Wiskunde A</SelectItem>
                <SelectItem value="Economie">Economie</SelectItem>
                <SelectItem value="Bedrijfseconomie">Bedrijfseconomie</SelectItem>
                <SelectItem value="Maatschappijwetenschap">Maatschappijwetenschap</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results */}
        {booksLoading || userBooksLoading ? (
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
             {[1,2,3,4,5,6].map(i => (
               <div key={i} className="h-80 bg-card rounded-2xl border border-border p-6 space-y-4">
                 <Skeleton className="h-40 w-full rounded-xl" />
                 <Skeleton className="h-6 w-3/4" />
                 <Skeleton className="h-4 w-1/2" />
               </div>
             ))}
           </div>
        ) : filteredBooks && filteredBooks.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBooks.map((book) => (
              <div key={book.id} className="h-full">
                <BookCard 
                  book={book} 
                  isAdded={isBookAdded(book.id)}
                  onAdd={() => addBookMutation.mutate(book.id)}
                  actionLoading={addBookMutation.isPending && addBookMutation.variables === book.id}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            Geen boeken gevonden. Probeer een andere zoekopdracht.
          </div>
        )}
      </main>
    </div>
  );
}
