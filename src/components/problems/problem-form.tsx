"use client";

import { useActionState, useState, useRef } from "react";
import { createProblem } from "@/actions/problem-actions";
import { fetchLeetCodeMetadata, type LeetCodeMetadata } from "@/actions/leetcode-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Platform, Difficulty } from "@prisma/client";
import { useFormStatus } from "react-dom";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Adding..." : "Add Problem"}
    </Button>
  );
}

export function ProblemForm() {
  const [state, formAction] = useActionState(createProblem, null);
  const [metadata, setMetadata] = useState<LeetCodeMetadata | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [urlStatus, setUrlStatus] = useState<"IDLE" | "NON_LEETCODE" | "SUCCESS">("IDLE");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    setFetchError(null);
    setUrlStatus("IDLE");

    if (!val.trim()) return;

    timeoutRef.current = setTimeout(async () => {
      const match = val.match(/leetcode\.com\/problems\/([^/]+)/);
      if (match && match[1]) {
        setLoading(true);
        const res = await fetchLeetCodeMetadata(match[1]);
        if (res.success) {
          setMetadata(res.data);
          setUrlStatus("SUCCESS");
        } else {
          setFetchError(res.message);
        }
        setLoading(false);
      } else if (val.length > 5) {
        setUrlStatus("NON_LEETCODE");
      }
    }, 500);
  };

  return (
    <form action={formAction} className="space-y-6 max-w-2xl">
      {state?.message && !state.success && (
        <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">
          {state.message}
        </div>
      )}
      {fetchError && (
        <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">
          {fetchError}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="url">URL *</Label>
        <Input 
          id="url" 
          name="url" 
          type="url" 
          required 
          onChange={handleUrlChange}
        />
        <div className="text-sm">
          {loading ? (
            <span className="text-muted-foreground font-medium">Fetching problem details from LeetCode...</span>
          ) : urlStatus === "SUCCESS" ? (
            <span className="text-green-600 dark:text-green-500">✓ Metadata loaded successfully</span>
          ) : urlStatus === "NON_LEETCODE" ? (
            <span className="text-muted-foreground">Autofill currently supports LeetCode problem URLs only.</span>
          ) : (
            <span className="text-muted-foreground">Paste a LeetCode problem URL to automatically fill Name, Platform, Difficulty, and Topics.</span>
          )}
        </div>
        {state?.errors?.url && (
          <p className="text-sm text-red-500">{state.errors.url[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Problem Name *</Label>
        <Input 
          key={metadata?.name ?? "name"} 
          id="name" 
          name="name" 
          defaultValue={metadata?.name} 
          required 
        />
        {state?.errors?.name && (
          <p className="text-sm text-red-500">{state.errors.name[0]}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="platform">Platform *</Label>
          <Select 
            key={metadata?.platform ?? "platform"} 
            name="platform" 
            defaultValue={metadata?.platform} 
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Select platform" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(Platform).map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {state?.errors?.platform && (
            <p className="text-sm text-red-500">{state.errors.platform[0]}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="difficulty">Difficulty *</Label>
          <Select 
            key={metadata?.difficulty ?? "difficulty"} 
            name="difficulty" 
            defaultValue={metadata?.difficulty} 
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Select difficulty" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(Difficulty).map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {state?.errors?.difficulty && (
            <p className="text-sm text-red-500">{state.errors.difficulty[0]}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="topics">Topics (comma separated)</Label>
        <Input 
          key={metadata?.topics ?? "topics"} 
          id="topics" 
          name="topics" 
          defaultValue={metadata?.topics}
          placeholder="e.g. Array, Hash Table" 
        />
        {state?.errors?.topics && (
          <p className="text-sm text-red-500">{state.errors.topics[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          name="notes"
          placeholder="General notes about the problem..."
          rows={3}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="keyObservation">Key Observation</Label>
          <Input id="keyObservation" name="keyObservation" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="pattern">Pattern</Label>
          <Input id="pattern" name="pattern" placeholder="e.g. Sliding Window" />
        </div>
      </div>

      <SubmitButton />
    </form>
  );
}
