"use client";

export function DeleteButton({ from }: { from: string }) {
  return (
    <button
      type="submit"
      className="link-danger"
      aria-label={`Delete the redirect from ${from}`}
      onClick={(e) => {
        if (!window.confirm(`Delete the redirect from ${from}?`)) e.preventDefault();
      }}
    >
      Delete
    </button>
  );
}
