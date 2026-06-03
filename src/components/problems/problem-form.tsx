"use client";

import { useActionState } from "react";
import { createProblem } from "@/actions/problem-actions";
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

  return (
    <form action={formAction} className="space-y-6 max-w-2xl">
      {state?.message && !state.success && (
        <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">
          {state.message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Problem Name *</Label>
          <Input id="name" name="name" required />
          {state?.errors?.name && (
            <p className="text-sm text-red-500">{state.errors.name[0]}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="url">URL *</Label>
          <Input id="url" name="url" type="url" required />
          {state?.errors?.url && (
            <p className="text-sm text-red-500">{state.errors.url[0]}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="platform">Platform *</Label>
          <Select name="platform" required>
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
          <Select name="difficulty" required>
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
        <Input id="topics" name="topics" placeholder="e.g. Array, Hash Table" />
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
