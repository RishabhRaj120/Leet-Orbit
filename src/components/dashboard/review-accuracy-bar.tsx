import { ReviewAccuracyMetrics } from "@/lib/dashboard-queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReviewResult } from "@prisma/client";
import { Fragment } from "react";

const OUTCOME_LABELS: Record<ReviewResult, string> = {
  FORGOT: "Forgot",
  HARD: "Hard",
  EASY: "Easy",
  MASTERED: "Mastered",
};

const OUTCOME_COLORS: Record<ReviewResult, string> = {
  FORGOT: "bg-red-500",
  HARD: "bg-amber-500",
  EASY: "bg-blue-500",
  MASTERED: "bg-green-500",
};

const ORDER: ReviewResult[] = ["FORGOT", "HARD", "EASY", "MASTERED"];

export function ReviewAccuracyBar({ metrics }: { metrics: ReviewAccuracyMetrics }) {
  const { total, distribution } = metrics;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold tracking-tight">Review Accuracy</h2>
      <Card>
        <CardContent className="pt-6">
          {total === 0 ? (
            <div className="text-center py-6 text-muted-foreground">
              No review history available. Complete a review to see your accuracy distribution.
            </div>
          ) : (
            <div className="space-y-6">
              {/* Stacked Horizontal Bar */}
              <div className="flex h-4 w-full rounded-full overflow-hidden">
                {ORDER.map((res) => {
                  const { percentage } = distribution[res];
                  if (percentage === 0) return null;
                  return (
                    <div
                      key={res}
                      className={OUTCOME_COLORS[res]}
                      style={{ width: `${percentage}%` }}
                      title={`${OUTCOME_LABELS[res]}: ${percentage}%`}
                    />
                  );
                })}
              </div>

              {/* Compact Legend List (CSS Grid) */}
              <div className="grid grid-cols-[1fr_auto_auto] gap-x-6 gap-y-3 pt-2 max-w-sm items-center">
                {ORDER.map((res) => {
                  const { count, percentage } = distribution[res];
                  return (
                    <Fragment key={res}>
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${OUTCOME_COLORS[res]}`} />
                        <span className="text-base font-medium">{OUTCOME_LABELS[res]}</span>
                      </div>
                      <div className="text-base font-bold tabular-nums text-right">
                        {percentage}%
                      </div>
                      <div className="text-sm text-muted-foreground tabular-nums text-right min-w-[70px]">
                        {count} {count === 1 ? "review" : "reviews"}
                      </div>
                    </Fragment>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
