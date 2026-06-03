import { ProblemTable } from "@/components/problems/problem-table";
import { prisma } from "@/lib/prisma";
import { Input } from "@/components/ui/input";

export const dynamic = "force-dynamic";

export default async function ProblemsPage() {
  const problems = await prisma.problem.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Problems</h1>
      </div>
      <div className="w-full max-w-sm">
        <Input type="text" placeholder="Search problems..." />
      </div>
      <ProblemTable problems={problems} />
    </div>
  );
}
