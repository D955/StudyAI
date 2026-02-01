import { useRoute, Link } from "wouter";
import { useState } from "react";
import { useStudyMaterials, useGenerateMaterial } from "@/hooks/use-study";
import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { Navigation } from "@/components/Navigation";
import { FlashcardViewer } from "@/components/FlashcardViewer";
import { QuizViewer } from "@/components/QuizViewer";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronLeft, Sparkles, BookText, BrainCircuit, HelpCircle, FileText } from "lucide-react";
import { motion } from "framer-motion";

export default function ChapterStudy() {
  const [match, params] = useRoute("/study/:chapterId");
  const chapterId = parseInt(params?.chapterId || "0");
  
  // Fetch chapter details for title
  const { data: chapter } = useQuery({
    queryKey: ['chapter', chapterId],
    queryFn: async () => {
       // Ideally we have a dedicated endpoint, but let's assume we can fetch materials and infer context
       // Or the materials endpoint includes chapter metadata?
       // The API manifest doesn't have a single chapter endpoint, only book chapters. 
       // For now, we'll skip the title or try to fetch it if needed. 
       // Actually, let's just display "Hoofdstuk {id}" if we can't get it easily without adding routes.
       // Wait, the user specifically asked for "thoughtful" app.
       // Let's rely on the study material query or just show generic header.
       return null; 
    }
  });

  const { data: materials, isLoading } = useStudyMaterials(chapterId);
  const generateMutation = useGenerateMaterial();
  const [activeTab, setActiveTab] = useState("summary");

  const getMaterialByType = (type: string) => materials?.find(m => m.type === type);

  const handleGenerate = (type: 'summary' | 'flashcards' | 'quiz' | 'explanation') => {
    generateMutation.mutate({ chapterId, type });
  };

  const EmptyState = ({ type, label, icon: Icon }: any) => (
    <div className="flex flex-col items-center justify-center py-20 text-center space-y-6 bg-secondary/20 rounded-3xl border border-dashed border-border mt-8">
      <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm text-primary">
        <Icon className="w-10 h-10" />
      </div>
      <div className="max-w-md mx-auto space-y-2">
        <h3 className="text-xl font-bold">Geen {label.toLowerCase()} beschikbaar</h3>
        <p className="text-muted-foreground">
          Laat onze AI de inhoud van dit hoofdstuk analyseren en automatisch {label.toLowerCase()} voor je genereren.
        </p>
      </div>
      <Button 
        size="lg" 
        onClick={() => handleGenerate(type)} 
        disabled={generateMutation.isPending}
        className="shadow-lg shadow-primary/20"
      >
        {generateMutation.isPending ? (
          <>
            <Sparkles className="w-5 h-5 mr-2 animate-spin" />
            Aan het genereren...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5 mr-2" />
            Genereer {label}
          </>
        )}
      </Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-background lg:pl-72">
      <Navigation />
      
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Button variant="ghost" onClick={() => history.back()} className="mb-6 -ml-4 text-muted-foreground">
          <ChevronLeft className="w-4 h-4 mr-2" />
          Terug naar hoofdstukken
        </Button>

        <div className="mb-10">
          <span className="text-sm font-bold text-primary uppercase tracking-wider">Studiemodus</span>
          <h1 className="text-3xl font-serif font-bold mt-2">Studeer Hoofdstuk</h1>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="bg-secondary/50 p-1 rounded-xl w-full md:w-auto flex overflow-x-auto">
            <TabTrigger value="summary" icon={<FileText className="w-4 h-4" />} label="Samenvatting" />
            <TabTrigger value="explanation" icon={<BookText className="w-4 h-4" />} label="Uitleg" />
            <TabTrigger value="flashcards" icon={<BrainCircuit className="w-4 h-4" />} label="Flitskaarten" />
            <TabTrigger value="quiz" icon={<HelpCircle className="w-4 h-4" />} label="Quiz" />
          </TabsList>

          <div className="min-h-[400px]">
            <TabsContent value="summary" className="focus:outline-none">
              {isLoading ? <LoadingState /> : getMaterialByType('summary') ? (
                <div className="prose prose-lg prose-slate max-w-none bg-white p-8 rounded-2xl border border-border shadow-sm">
                   {/* In a real app, parse markdown here. Assuming simple text for now */}
                   <div className="whitespace-pre-wrap leading-relaxed">
                     {(getMaterialByType('summary')!.content as any).text || "Error loading content"}
                   </div>
                </div>
              ) : (
                <EmptyState type="summary" label="Samenvatting" icon={FileText} />
              )}
            </TabsContent>

            <TabsContent value="explanation" className="focus:outline-none">
              {isLoading ? <LoadingState /> : getMaterialByType('explanation') ? (
                <div className="prose prose-lg prose-slate max-w-none bg-white p-8 rounded-2xl border border-border shadow-sm">
                   <div className="whitespace-pre-wrap leading-relaxed">
                     {(getMaterialByType('explanation')!.content as any).text}
                   </div>
                </div>
              ) : (
                <EmptyState type="explanation" label="Uitleg" icon={BookText} />
              )}
            </TabsContent>

            <TabsContent value="flashcards" className="focus:outline-none">
              {isLoading ? <LoadingState /> : getMaterialByType('flashcards') ? (
                <FlashcardViewer cards={(getMaterialByType('flashcards')!.content as any).cards} />
              ) : (
                <EmptyState type="flashcards" label="Flitskaarten" icon={BrainCircuit} />
              )}
            </TabsContent>

            <TabsContent value="quiz" className="focus:outline-none">
              {isLoading ? <LoadingState /> : getMaterialByType('quiz') ? (
                <QuizViewer questions={(getMaterialByType('quiz')!.content as any).questions} />
              ) : (
                <EmptyState type="quiz" label="Quiz" icon={HelpCircle} />
              )}
            </TabsContent>
          </div>
        </Tabs>
      </main>
    </div>
  );
}

function TabTrigger({ value, icon, label }: { value: string, icon: any, label: string }) {
  return (
    <TabsTrigger 
      value={value}
      className="flex-1 data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-md rounded-lg px-4 py-3 transition-all duration-200"
    >
      <div className="flex items-center gap-2">
        {icon}
        <span>{label}</span>
      </div>
    </TabsTrigger>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 space-y-4">
      <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      <p className="text-muted-foreground animate-pulse">Materiaal laden...</p>
    </div>
  );
}
