import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EditProblemForm } from "@/components/problems/edit-problem-form";

export const dynamic = "force-dynamic";

export default async function EditProblemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const problem = await prisma.problem.findUnique({
    where: { id },
  });

  if (!problem) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Edit Problem</h1>
        <p className="text-muted-foreground">Update the problem metadata.</p>
      </div>
      <EditProblemForm problem={problem} />
    </div>
  );
}
