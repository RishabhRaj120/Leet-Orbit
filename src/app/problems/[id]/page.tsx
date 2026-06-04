import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProblemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const problem = await prisma.problem.findUnique({
    where: { id },
    include: {
      reviews: {
        orderBy: {
          reviewDate: "desc",
        },
      },
    },
  });

  if (!problem) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{problem.name}</h1>
            <Badge variant="outline">{problem.platform}</Badge>
            <Badge
              variant={
                problem.difficulty === "EASY"
                  ? "secondary"
                  : problem.difficulty === "MEDIUM"
                  ? "default"
                  : "destructive"
              }
            >
              {problem.difficulty}
            </Badge>
          </div>
          <a
            href={problem.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center text-sm text-blue-600 hover:underline w-fit"
          >
            View on {problem.platform}
            <ExternalLink className="w-3 h-3 ml-1" />
          </a>
        </div>
        <Link href={`/problems/${problem.id}/edit`}>
          <Button variant="outline">Edit Problem</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Metadata</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-semibold mb-1">Topics</p>
              {problem.topics.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {problem.topics.map((topic, i) => (
                    <Badge key={i} variant="secondary">
                      {topic}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">None</p>
              )}
            </div>
            <div>
              <p className="text-sm font-semibold mb-1">Pattern</p>
              <p className="text-sm text-muted-foreground">
                {problem.pattern || "None"}
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold mb-1">Key Observation</p>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {problem.keyObservation || "None"}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Spaced Repetition Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-semibold mb-1">Current Stage</p>
              <p className="text-2xl font-bold">{problem.currentStage}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-semibold mb-1">Next Review</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(problem.nextReviewDate).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold mb-1">Last Reviewed</p>
                <p className="text-sm text-muted-foreground">
                  {problem.lastReviewedAt
                    ? new Date(problem.lastReviewedAt).toLocaleDateString()
                    : "Never"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {problem.notes && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{problem.notes}</p>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">Review History</h2>
        {problem.reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No reviews yet. Complete your first review to build history.
          </p>
        ) : (
          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead>Old Stage</TableHead>
                  <TableHead>New Stage</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {problem.reviews.map((review) => (
                  <TableRow key={review.id}>
                    <TableCell>
                      {new Date(review.reviewDate).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{review.result}</Badge>
                    </TableCell>
                    <TableCell>{review.oldStage}</TableCell>
                    <TableCell>{review.newStage}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
