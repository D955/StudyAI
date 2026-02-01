import { Link, useLocation } from "wouter";
import { Library, BookOpen, GraduationCap, LogOut, Menu } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function Navigation() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const NavContent = () => (
    <div className="flex flex-col h-full py-6">
      <div className="px-6 mb-8">
        <h1 className="text-2xl font-serif font-bold text-primary tracking-tight">
          VWO<span className="text-accent">Study</span>
        </h1>
        <p className="text-xs text-muted-foreground mt-1">Jouw persoonlijke studiehulp</p>
      </div>

      <div className="flex-1 px-4 space-y-2">
        <NavItem
          href="/"
          icon={<BookOpen className="w-5 h-5" />}
          label="Mijn Boeken"
          active={location === "/"}
          onClick={() => setOpen(false)}
        />
        <NavItem
          href="/library"
          icon={<Library className="w-5 h-5" />}
          label="Bibliotheek"
          active={location === "/library"}
          onClick={() => setOpen(false)}
        />
      </div>

      <div className="px-4 mt-auto border-t pt-6 border-border/50">
        <div className="flex items-center gap-3 px-4 py-3 mb-2">
          {user?.profileImageUrl ? (
            <img
              src={user.profileImageUrl}
              alt={user.firstName || "User"}
              className="w-8 h-8 rounded-full border border-border"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-bold text-sm">
              {(user?.firstName?.[0] || "U").toUpperCase()}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.firstName || "Student"}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={() => logout()}
        >
          <LogOut className="w-5 h-5 mr-3" />
          Uitloggen
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Trigger */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="shadow-md bg-background">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-80">
            <NavContent />
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sidebar */}
      <nav className="hidden lg:flex w-72 flex-col fixed inset-y-0 left-0 border-r bg-card z-40">
        <NavContent />
      </nav>
    </>
  );
}

function NavItem({
  href,
  icon,
  label,
  active,
  onClick
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <Link href={href}>
      <div
        onClick={onClick}
        className={cn(
          "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer group font-medium",
          active
            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
            : "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground"
        )}
      >
        {icon}
        <span>{label}</span>
        {active && (
          <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
        )}
      </div>
    </Link>
  );
}
