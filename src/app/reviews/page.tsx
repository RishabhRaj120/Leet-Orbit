import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { ReviewCard } from "@/components/reviews/review-card";

export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  const dueProblems = await prisma.problem.findMany({
    where: {
      status: "ACTIVE",
      nextReviewDate: {
        lte: new Date(),
      },
    },
    orderBy: {
      nextReviewDate: "asc",
    },
  });

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Today&apos;s Reviews</h1>
      </div>

      {dueProblems.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-64 text-center pt-6">
            <div className="text-4xl mb-4">🎉</div>
            <h3 className="text-xl font-semibold mb-2">No reviews due today.</h3>
            <p className="text-muted-foreground">You&apos;re all caught up.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {dueProblems.map((problem) => (
            <ReviewCard key={problem.id} problem={problem} />
          ))}
        </div>
      )}
    </div>
  );
}
