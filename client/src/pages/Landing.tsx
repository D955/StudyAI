import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { BookOpen, CheckCircle, GraduationCap, BrainCircuit } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="border-b bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="text-xl font-serif font-bold text-foreground">VWO<span className="text-primary">Study</span></span>
          </div>
          <a href="/api/login">
            <Button>Inloggen</Button>
          </a>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Nieuw: AI-gestuurde samenvattingen
          </div>
          
          <h1 className="text-5xl md:text-7xl font-serif font-bold tracking-tight text-foreground mb-6 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
            Slimmer studeren<br/>voor je <span className="text-primary relative">
              eindexamen
              <svg className="absolute -bottom-2 left-0 w-full h-3 text-accent/30 -z-10" viewBox="0 0 100 10" preserveAspectRatio="none">
                <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" />
              </svg>
            </span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
            Alle stof voor VWO 4, 5 en 6 op één plek. Laat AI je helpen met samenvattingen, flitskaarten en quizzen gebaseerd op jouw schoolboeken.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-10 duration-700 delay-300">
            <a href="/api/login">
              <Button size="lg" className="h-14 px-8 text-lg shadow-xl shadow-primary/20">
                Direct Beginnen
              </Button>
            </a>
            <Button variant="outline" size="lg" className="h-14 px-8 text-lg">
              Bekijk Werking
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<BookOpen className="w-6 h-6" />}
              title="Jouw Boekenlijst"
              description="Toegang tot populaire methodes zoals Getal & Ruimte en Seneca Maatschappijwetenschappen."
            />
            <FeatureCard 
              icon={<BrainCircuit className="w-6 h-6" />}
              title="AI Studiehulp"
              description="Genereer automatisch samenvattingen en uitleg voor elk hoofdstuk dat je moeilijk vindt."
            />
            <FeatureCard 
              icon={<CheckCircle className="w-6 h-6" />}
              title="Interactief Oefenen"
              description="Test je kennis met automatisch gegenereerde quizzen en flitskaarten."
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-background rounded-2xl p-8 shadow-lg border border-border/50 hover:border-primary/30 transition-colors">
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-serif font-bold mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
