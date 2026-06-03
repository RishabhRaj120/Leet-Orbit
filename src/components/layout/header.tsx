import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header() {
  return (
    <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:px-6">
      <Button variant="outline" size="icon" className="md:hidden">
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle menu</span>
      </Button>
      <div className="flex flex-1 items-center justify-between">
        <h2 className="text-lg font-semibold md:hidden">Leet Orbit</h2>
        <div className="ml-auto flex items-center gap-4">
          {/* Theme toggle and user profile could go here in future phases */}
        </div>
      </div>
    </header>
  );
}
