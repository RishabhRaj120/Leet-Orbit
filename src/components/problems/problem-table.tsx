import Link from "next/link";
import { Problem } from "@prisma/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function ProblemTable({ problems }: { problems: Problem[] }) {
  if (problems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground border rounded-lg">
        <p>No problems added yet.</p>
        <p className="text-sm mt-1">
          Add your first problem to begin building your review system.
        </p>
      </div>
    );
  }

  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Platform</TableHead>
            <TableHead>Difficulty</TableHead>
            <TableHead>Current Stage</TableHead>
            <TableHead>Next Review Date</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {problems.map((problem) => (
            <TableRow key={problem.id}>
              <TableCell className="font-medium">
                <Link 
                  href={`/problems/${problem.id}`} 
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {problem.name}
                </Link>
              </TableCell>
              <TableCell>{problem.platform}</TableCell>
              <TableCell>{problem.difficulty}</TableCell>
              <TableCell>{problem.currentStage}</TableCell>
              <TableCell>
                {new Date(problem.nextReviewDate).toLocaleDateString()}
              </TableCell>
              <TableCell>{problem.status}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
