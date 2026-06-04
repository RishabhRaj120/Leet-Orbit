"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { ReviewResult } from "@prisma/client";
import { reviewProblem } from "@/actions/review-actions";

export function ReviewActions({ problemId }: { problemId: string }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleReview = (result: ReviewResult) => {
    startTransition(async () => {
      setError(null);
      const res = await reviewProblem(problemId, result);
      if (!res.success && res.message) {
        setError(res.message);
      }
    });
  };

  return (
    <div className="flex flex-col gap-2">
      {error && <p className="text-sm text-red-500">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="destructive"
          disabled={isPending}
          onClick={() => handleReview("FORGOT")}
        >
          Forgot
        </Button>
        <Button
          variant="secondary"
          disabled={isPending}
          onClick={() => handleReview("HARD")}
        >
          Hard
        </Button>
        <Button
          variant="outline"
          disabled={isPending}
          onClick={() => handleReview("EASY")}
        >
          Easy
        </Button>
        <Button
          variant="default"
          className="bg-green-600 hover:bg-green-700 text-white"
          disabled={isPending}
          onClick={() => handleReview("MASTERED")}
        >
          Mastered
        </Button>
      </div>
    </div>
  );
}
