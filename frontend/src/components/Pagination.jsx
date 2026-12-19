import { IconChevronLeft, IconChevronRight } from './Icons';

export function Pagination({ page, totalPages, onPage }) {
  if (!totalPages || totalPages <= 1) return null;
  return (
    <div className="pager">
      <button
        className="btn btn-sm"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
        aria-label="Previous page"
      >
        <IconChevronLeft size={16} /> Prev
      </button>
      <span className="page-info mono">
        {page} / {totalPages}
      </span>
      <button
        className="btn btn-sm"
        disabled={page >= totalPages}
        onClick={() => onPage(page + 1)}
        aria-label="Next page"
      >
        Next <IconChevronRight size={16} />
      </button>
    </div>
  );
}
