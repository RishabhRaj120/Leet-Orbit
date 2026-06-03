import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function ProblemsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Problems</h1>
      </div>
      <div className="w-full max-w-sm">
        <Input type="text" placeholder="Search problems..." />
      </div>
      <Card>
        <CardContent className="flex flex-col items-center justify-center h-64 text-muted-foreground pt-6">
          <p>No problems added yet.</p>
        </CardContent>
      </Card>
    </div>
  );
}
