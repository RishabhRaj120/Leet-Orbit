import { ProblemTable } from "@/components/problems/problem-table";
import { prisma } from "@/lib/prisma";
import { Input } from "@/components/ui/input";

export const dynamic = "force-dynamic";

export default async function ProblemsPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ [key: string]: string | string[] | undefined }> 
}) {
  const resolvedParams = await searchParams;
  const stageParam = typeof resolvedParams.stage === "string" ? resolvedParams.stage : undefined;
  const stageFilter = stageParam ? parseInt(stageParam, 10) : undefined;
  
  const whereClause = stageFilter !== undefined && !isNaN(stageFilter) 
    ? { currentStage: stageFilter } 
    : {};

  const problems = await prisma.problem.findMany({
    where: whereClause,
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Problems {stageFilter !== undefined && !isNaN(stageFilter) ? `(Stage ${stageFilter})` : ""}</h1>
      </div>
      <div className="w-full max-w-sm">
        <Input type="text" placeholder="Search problems..." />
      </div>
      <ProblemTable problems={problems} />
    </div>
  );
}
