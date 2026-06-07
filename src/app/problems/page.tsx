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
  
  const statusParam = typeof resolvedParams.status === "string" ? resolvedParams.status : undefined;
  const topicParam = typeof resolvedParams.topic === "string" ? resolvedParams.topic : undefined;
  const stagnantParam = resolvedParams.stagnant === "true";

  const whereClause: any = {};
  let titleSuffix = "";

  if (stageFilter !== undefined && !isNaN(stageFilter)) {
    whereClause.currentStage = stageFilter;
    titleSuffix = `(Stage ${stageFilter})`;
  } else if (statusParam === "MASTERED") {
    whereClause.status = "MASTERED";
    titleSuffix = "(Mastered)";
  } else if (topicParam) {
    whereClause.topics = { has: topicParam };
    titleSuffix = `(#${topicParam})`;
  } else if (stagnantParam) {
    whereClause.status = "ACTIVE";
    whereClause.currentStage = { lte: 1 };
    whereClause.reviewCount = { gte: 4 };
    titleSuffix = "(Attention Required)";
  }

  const problems = await prisma.problem.findMany({
    where: whereClause,
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Problems {titleSuffix && <span className="text-muted-foreground ml-2 text-2xl">{titleSuffix}</span>}</h1>
      </div>
      <div className="w-full max-w-sm">
        <Input type="text" placeholder="Search problems..." />
      </div>
      <ProblemTable problems={problems} />
    </div>
  );
}
