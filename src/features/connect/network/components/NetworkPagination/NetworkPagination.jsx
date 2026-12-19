import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const NetworkPagination = ({
  pagination,
  onPageChange,
  isFetching = false,
}) => {
  if (!pagination || pagination.total === 0) {
    return null;
  }

  const { page, totalPages, hasPreviousPage, hasNextPage } = pagination;

  return (
    <div className="flex items-center justify-center gap-4">
      <Button
        variant="outline"
        disabled={!hasPreviousPage || isFetching}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft className="h-4 w-4" />
        Previous
      </Button>

      <span className="text-sm text-muted-foreground">
        Page {page} of {totalPages}
      </span>

      <Button
        variant="outline"
        disabled={!hasNextPage || isFetching}
        onClick={() => onPageChange(page + 1)}
      >
        Next
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
};

export default NetworkPagination;
