import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-48 w-full rounded-[32px]" />
      <Skeleton className="h-36 w-full rounded-[32px]" />
      <Skeleton className="h-36 w-full rounded-[32px]" />
    </div>
  );
}

