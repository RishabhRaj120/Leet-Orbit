import { StageBreakdownMetrics } from "@/lib/dashboard-queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export function StageBreakdown({ metrics }: { metrics: StageBreakdownMetrics[] }) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold tracking-tight">Stage Breakdown</h2>
      {metrics.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-6 text-muted-foreground">
              No stages available. Complete a review to assign stages to your problems.
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 grid-cols-2 md:grid-cols-4 lg:grid-cols-6">
          {metrics.map(({ stage, count }) => (
            <Link key={stage} href={`/problems?stage=${stage}`}>
              <Card className="hover:bg-muted/50 hover:border-foreground/20 hover:shadow-sm transition-all cursor-pointer h-full">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Stage {stage}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{count}</div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
