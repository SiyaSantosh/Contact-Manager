import React from "react";

const Pagination = ({ page, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", margin: "18px 0" }}>
      <button
        className="btn-link"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 0}
        style={{ marginRight: 8 }}
      >
        Previous
      </button>
      <span style={{ fontWeight: 500, color: '#1565c0', margin: '0 8px' }}>
        Page {page + 1} of {totalPages}
      </span>
      <button
        className="btn-link"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages - 1}
        style={{ marginLeft: 8 }}
      >
        Next
      </button>
    </div>
  );
};

export default Pagination;
