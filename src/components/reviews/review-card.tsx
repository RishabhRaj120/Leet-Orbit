import { Problem } from "@prisma/client";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ReviewActions } from "./review-actions";
import Link from "next/link";
import { ExternalLink } from "lucide-react";

export function ReviewCard({ problem }: { problem: Problem }) {
  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex justify-between items-start gap-4">
          <div>
            <CardTitle className="text-xl flex items-center gap-2">
              {problem.name}
              <Link href={problem.url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                <ExternalLink className="h-4 w-4" />
              </Link>
            </CardTitle>
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge variant="outline">{problem.platform}</Badge>
              <Badge variant={
                problem.difficulty === "EASY" ? "secondary" : 
                problem.difficulty === "MEDIUM" ? "default" : "destructive"
              }>
                {problem.difficulty}
              </Badge>
              <Badge variant="outline">Stage {problem.currentStage}</Badge>
            </div>
          </div>
          <div className="text-sm text-muted-foreground text-right shrink-0">
            <div>Due: {new Date(problem.nextReviewDate).toLocaleDateString()}</div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {problem.topics.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold mb-1">Topics</h4>
            <div className="flex flex-wrap gap-1">
              {problem.topics.map((t) => (
                <Badge key={t} variant="secondary" className="text-xs font-normal">
                  {t}
                </Badge>
              ))}
            </div>
          </div>
        )}
        
        {problem.notes && (
          <div>
            <h4 className="text-sm font-semibold mb-1">Notes</h4>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{problem.notes}</p>
          </div>
        )}

        {(problem.keyObservation || problem.pattern) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {problem.keyObservation && (
              <div>
                <h4 className="text-sm font-semibold mb-1">Key Observation</h4>
                <p className="text-sm text-muted-foreground">{problem.keyObservation}</p>
              </div>
            )}
            {problem.pattern && (
              <div>
                <h4 className="text-sm font-semibold mb-1">Pattern</h4>
                <p className="text-sm text-muted-foreground">{problem.pattern}</p>
              </div>
            )}
          </div>
        )}
      </CardContent>
      <CardFooter className="bg-muted/20 border-t pt-4">
        <div className="w-full">
          <h4 className="text-sm font-semibold mb-3">How did you do?</h4>
          <ReviewActions problemId={problem.id} />
        </div>
      </CardFooter>
    </Card>
  );
}
