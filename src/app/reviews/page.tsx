import { Card, CardContent } from "@/components/ui/card";

export default function ReviewsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Today&apos;s Reviews</h1>
      </div>
      <Card>
        <CardContent className="flex flex-col items-center justify-center h-64 text-muted-foreground pt-6">
          <p>No reviews due today.</p>
        </CardContent>
      </Card>
    </div>
  );
}
