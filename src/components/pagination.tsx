import { Button } from "@/components/ui/button";

export function Pagination({
  page,
  totalPages,
  onPageChange,
  alwaysVisible = false,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  alwaysVisible?: boolean;
}) {
  if (totalPages <= 1 && !alwaysVisible) return null;

  const pages = Array.from(
    { length: Math.max(totalPages, 1) },
    (_, i) => i + 1,
  );

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </Button>
      {pages.map((p) => (
        <Button
          key={p}
          variant={p === page ? "default" : "outline"}
          size="sm"
          onClick={() => onPageChange(p)}
        >
          {p}
        </Button>
      ))}
      <Button
        variant="outline"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </Button>
    </div>
  );
}
