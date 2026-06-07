import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  getCommandCenterMetrics, 
  getReviewAccuracyMetrics, 
  getStageBreakdownMetrics,
  getLearningIntelligenceMetrics 
} from "@/lib/dashboard-queries";
import { ReviewAccuracyBar } from "@/components/dashboard/review-accuracy-bar";
import { StageBreakdown } from "@/components/dashboard/stage-breakdown";
import { LearningIntelligence } from "@/components/dashboard/learning-intelligence";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [metrics, accuracyMetrics, stageMetrics, learningMetrics] = await Promise.all([
    getCommandCenterMetrics(),
    getReviewAccuracyMetrics(),
    getStageBreakdownMetrics(),
    getLearningIntelligenceMetrics()
  ]);

  return (
    <div className="flex flex-col gap-8 w-full max-w-6xl mx-auto">
      {/* PRESERVED LEGACY DASHBOARD ROW */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Problems</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Due Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mastered</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recent Reviews</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
          </CardContent>
        </Card>
      </div>

      <hr className="border-muted" />

      {/* PHASE L1 NEW DASHBOARD ROW */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">Learning Overview</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Reviews</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.totalReviews}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Due Tomorrow</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.dueTomorrow}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Recall Accuracy</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.recallAccuracy}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Reviews/Problem</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.reviewsPerProblem}</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* PHASE L2 REVIEW ACCURACY */}
      <ReviewAccuracyBar metrics={accuracyMetrics} />

      {/* PHASE L3 STAGE BREAKDOWN */}
      <StageBreakdown metrics={stageMetrics} />

      {/* PHASE L4.1 LEARNING INTELLIGENCE */}
      <LearningIntelligence metrics={learningMetrics} />
    </div>
  );
}
