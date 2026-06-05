"use client";

import { useState, useTransition } from "react";
import { ReviewResult } from "@prisma/client";
import { reviewProblem } from "@/actions/review-actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HelpCircle } from "lucide-react";

const OUTCOME_COLORS: Record<ReviewResult, string> = {
  FORGOT: "text-red-600 dark:text-red-500",
  HARD: "text-amber-600 dark:text-amber-500",
  EASY: "text-blue-600 dark:text-blue-500",
  MASTERED: "text-green-600 dark:text-green-500",
};

const OUTCOME_BG_COLORS: Record<ReviewResult, string> = {
  FORGOT: "bg-red-100 dark:bg-red-900/40 hover:bg-red-200 dark:hover:bg-red-800/50 border-red-300 dark:border-red-800",
  HARD: "bg-amber-100 dark:bg-amber-900/40 hover:bg-amber-200 dark:hover:bg-amber-800/50 border-amber-300 dark:border-amber-800",
  EASY: "bg-blue-100 dark:bg-blue-900/40 hover:bg-blue-200 dark:hover:bg-blue-800/50 border-blue-300 dark:border-blue-800",
  MASTERED: "bg-green-100 dark:bg-green-900/40 hover:bg-green-200 dark:hover:bg-green-800/50 border-green-300 dark:border-green-800",
};

const OUTCOME_LABELS: Record<ReviewResult, string> = {
  FORGOT: "Forgot",
  HARD: "Hard",
  EASY: "Easy",
  MASTERED: "Mastered",
};

const OUTCOME_DESCRIPTIONS: Record<ReviewResult, string> = {
  FORGOT: "Could not solve. Forgot the approach.",
  HARD: "Solved it eventually. Struggled significantly.",
  EASY: "Solved comfortably.",
  MASTERED: "Instant recall. No hesitation.",
};

const OUTCOME_HOVER_TEXT: Record<ReviewResult, string> = {
  FORGOT: "Couldn't solve",
  HARD: "Solved with struggle",
  EASY: "Solved comfortably",
  MASTERED: "Instant solve",
};

export function ReviewActions({ problemId }: { problemId: string }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [selectedOutcome, setSelectedOutcome] = useState<ReviewResult | null>(null);

  const handleReview = (result: ReviewResult) => {
    startTransition(async () => {
      setError(null);
      const res = await reviewProblem(problemId, result);
      if (!res.success && res.message) {
        setError(res.message);
      }
    });
  };

  const confirmReview = () => {
    if (selectedOutcome) {
      handleReview(selectedOutcome);
      setSelectedOutcome(null);
    }
  };

  return (
    <div className="flex flex-col gap-3 w-full">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold">How did you do?</h4>
        <Popover>
          <PopoverTrigger className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-8 px-2 text-xs text-muted-foreground hover:text-foreground">
            <HelpCircle className="w-3.5 h-3.5 mr-1.5" />
            Rating Guide
          </PopoverTrigger>
          <PopoverContent className="w-80 p-4" align="end">
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Review Ratings</h4>
              <div className="grid gap-2">
                {(Object.keys(OUTCOME_LABELS) as ReviewResult[]).map((res) => (
                  <div key={res} className="text-sm">
                    <span className={`font-semibold ${OUTCOME_COLORS[res]}`}>
                      {OUTCOME_LABELS[res]}
                    </span>
                    <span className="text-muted-foreground ml-2">
                      {OUTCOME_DESCRIPTIONS[res]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}
      
      <TooltipProvider delay={300}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(Object.keys(OUTCOME_LABELS) as ReviewResult[]).map((res) => (
            <Tooltip key={res}>
              <TooltipTrigger
                className={`inline-flex h-9 px-4 py-2 items-center justify-center whitespace-nowrap rounded-md text-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 w-full font-medium border ${OUTCOME_BG_COLORS[res]} ${OUTCOME_COLORS[res]}`}
                disabled={isPending}
                onClick={() => setSelectedOutcome(res)}
              >
                {OUTCOME_LABELS[res]}
              </TooltipTrigger>
              <TooltipContent>
                <p>{OUTCOME_HOVER_TEXT[res]}</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </TooltipProvider>

      <AlertDialog open={!!selectedOutcome} onOpenChange={(open) => !open && setSelectedOutcome(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Review</AlertDialogTitle>
            <AlertDialogDescription className="space-y-3 pt-2">
              <p>You selected:</p>
              {selectedOutcome && (
                <div className={`p-3 rounded-md border ${OUTCOME_BG_COLORS[selectedOutcome]} ${OUTCOME_COLORS[selectedOutcome]}`}>
                  <span className="font-bold">{OUTCOME_LABELS[selectedOutcome]}</span>
                  <span className="block text-sm mt-1 text-foreground">
                    {OUTCOME_DESCRIPTIONS[selectedOutcome]}
                  </span>
                </div>
              )}
              <p className="pt-2">This review will be recorded and your schedule will be updated.</p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmReview} disabled={isPending}>
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
