import { Button } from "@/components/ui/button";

const JobsPagination = ({ page, totalPages = 0, onPageChange }) => {
  if (totalPages <= 1 && page <= 1) return null;

  return (
    <div className="flex items-center justify-between">
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </Button>

      <span className="text-sm">
        {page} / {Math.max(1, totalPages)}
      </span>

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
};

export default JobsPagination;
