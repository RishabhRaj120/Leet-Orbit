import { Card, CardContent } from "@/components/ui/card";
import { ProblemForm } from "@/components/problems/problem-form";

export default function AddProblemPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Add Problem</h1>
      </div>
      <Card>
        <CardContent className="pt-6">
          <ProblemForm />
        </CardContent>
      </Card>
    </div>
  );
}
