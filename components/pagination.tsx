import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Pagination({
  currentPage,
  totalPages,
  makeHref,
}: {
  currentPage: number;
  totalPages: number;
  makeHref: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between gap-4">
      <Link href={makeHref(Math.max(currentPage - 1, 1))}>
        <Button variant="secondary" disabled={currentPage <= 1}>
          Previous
        </Button>
      </Link>
      <p className="text-sm text-slate-500">
        Page {currentPage} of {totalPages}
      </p>
      <Link href={makeHref(Math.min(currentPage + 1, totalPages))}>
        <Button variant="secondary" disabled={currentPage >= totalPages}>
          Next
        </Button>
      </Link>
    </div>
  );
}

