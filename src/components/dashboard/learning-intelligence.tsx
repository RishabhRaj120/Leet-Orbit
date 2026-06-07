import { LearningIntelligenceMetrics } from "@/lib/dashboard-queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export function LearningIntelligence({ metrics }: { metrics: LearningIntelligenceMetrics }) {
  const masteryPercentage = metrics.totalProblems > 0 
    ? Math.round((metrics.masteryCount / metrics.totalProblems) * 100) 
    : 0;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold tracking-tight">Learning Intelligence</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {/* Card 1: Mastery Progress */}
        <Link href="/problems?status=MASTERED" className="block h-full">
          <Card className="hover:border-foreground/20 hover:shadow-sm transition-all cursor-pointer h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Mastery Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {metrics.masteryCount} <span className="text-xl text-muted-foreground font-normal">/ {metrics.totalProblems}</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {masteryPercentage}% mastered
              </p>
            </CardContent>
          </Card>
        </Link>

        {/* Card 2: Weakest Topics */}
        <Card className="h-full flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Weakest Topics</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center">
            {metrics.weakestTopics.length > 0 ? (
              <div className="flex flex-col space-y-2">
                {metrics.weakestTopics.map((topic, i) => (
                  <Link 
                    key={i} 
                    href={`/problems?topic=${encodeURIComponent(topic)}`}
                    className="text-lg font-semibold hover:text-primary transition-colors inline-block"
                  >
                    #{topic}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No topic data available. Add tags to your problems.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Card 3: Attention Required */}
        <Link href="/problems?stagnant=true" className="block h-full">
          <Card className="hover:border-foreground/20 hover:shadow-sm transition-all cursor-pointer h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Attention Required</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {metrics.stagnantCount}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Problems stuck in early stages
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
